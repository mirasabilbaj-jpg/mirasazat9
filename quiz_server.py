"""Optional shared quiz leaderboard for Qazaq Wildlife's Python server.
No API key is required. The database is outside the public site directory.
"""
import json, os, random, re, secrets, sqlite3, time
from pathlib import Path
from collections import defaultdict

ROOT=Path(__file__).resolve().parent
BANK={q['id']:q for q in json.loads((ROOT/'quiz-bank.json').read_text(encoding='utf-8'))}
BY_ANIMAL=defaultdict(list)
for q in BANK.values(): BY_ANIMAL[q['animal']].append(q['id'])
DB=Path(os.environ.get('QW_QUIZ_DB', str(Path.home()/'.qazaq-wildlife'/'quiz.sqlite3'))).expanduser()
COUNT=20
LIMIT=600
RNG=random.SystemRandom()

def connection():
    DB.parent.mkdir(parents=True,exist_ok=True)
    c=sqlite3.connect(DB,timeout=10)
    c.execute('CREATE TABLE IF NOT EXISTS attempts (token TEXT PRIMARY KEY, nickname TEXT NOT NULL, questions TEXT NOT NULL, started REAL NOT NULL, result TEXT)')
    c.execute('CREATE TABLE IF NOT EXISTS ranking (nickname_key TEXT PRIMARY KEY, nickname TEXT NOT NULL, score INTEGER NOT NULL, seconds INTEGER NOT NULL, finished REAL NOT NULL)')
    return c

def valid_name(raw):
    if not isinstance(raw,str): raise ValueError('nickname')
    s=' '.join(raw.strip().split())
    if not (2<=len(s)<=24 and any(ch.isalpha() for ch in s) and all(ch.isalnum() or ch in ' _-' for ch in s)):
        raise ValueError('nickname')
    return s

def top(c):
    return [{'nickname':r[0],'score':r[1],'seconds':r[2]} for r in c.execute('SELECT nickname,score,seconds FROM ranking ORDER BY score DESC,seconds ASC,finished ASC LIMIT 3')]

def start(raw):
    name=valid_name(raw.get('nickname'))
    ids=[RNG.choice(BY_ANIMAL[a]) for a in RNG.sample(list(BY_ANIMAL),COUNT)]
    order=[{'id':q,'order':RNG.sample([0,1,2,3],4)} for q in ids]
    token=secrets.token_urlsafe(24); now=time.time()
    with connection() as c:
        c.execute('DELETE FROM attempts WHERE started < ?', (now-86400,))
        c.execute('INSERT INTO attempts VALUES (?,?,?,?,NULL)',(token,name,json.dumps(ids),now))
    return {'token':token,'questions':order,'duration':LIMIT}

def submit(raw):
    token=raw.get('token'); answers=raw.get('answers')
    if not isinstance(token,str) or not isinstance(answers,dict): raise ValueError('attempt')
    now=time.time()
    with connection() as c:
        c.execute('BEGIN IMMEDIATE')
        row=c.execute('SELECT nickname,questions,started,result FROM attempts WHERE token=?',(token,)).fetchone()
        if not row: raise ValueError('attempt')
        name,ids_json,started,old_result=row
        if old_result:
            return {**json.loads(old_result),'leaderboard':top(c)}
        ids=json.loads(ids_json)
        if any(k not in ids or type(v) is not int or v not in range(4) for k,v in answers.items()): raise ValueError('answers')
        elapsed=now-started
        if elapsed>LIMIT+15: raise ValueError('expired')
        score=sum(answers.get(q)==BANK[q]['answer'] for q in ids)
        seconds=min(LIMIT,max(0,int(elapsed+0.999)))
        result={'score':score,'seconds':seconds}
        c.execute('UPDATE attempts SET result=? WHERE token=?',(json.dumps(result),token))
        key=name.casefold()
        prior=c.execute('SELECT score,seconds FROM ranking WHERE nickname_key=?',(key,)).fetchone()
        if not prior or (-score,seconds)<(-prior[0],prior[1]):
            c.execute('INSERT OR REPLACE INTO ranking VALUES (?,?,?,?,?)',(key,name,score,seconds,now))
        return {**result,'leaderboard':top(c)}

def leaderboard():
    with connection() as c: return {'mode':'shared','leaderboard':top(c)}
