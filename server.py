"""Local-only static website + optional OpenAI API proxy. Python 3, no dependencies."""
import os,json,urllib.request,urllib.error,re
from urllib.parse import urlsplit
import quiz_server
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
ROOT=Path(__file__).resolve().parent
KEY=os.environ.get('OPENAI_API_KEY','')
MODEL=os.environ.get('OPENAI_MODEL','gpt-4o-mini')
# Only project data, never API credentials, go into model context.
index=json.loads((ROOT/'knowledge-index.json').read_text(encoding='utf-8'))
reserve_context=(ROOT/'reserves-data.js').read_text(encoding='utf-8')
def norm(s): return re.sub(r'[^\w\s-]', ' ', s.lower().replace('ё','е'))
def get_context(messages):
    queries=[norm(m['content']) for m in messages if m['role']=='user']
    selected=[]
    for q in reversed(queries):
        hits=[]
        for a in index['animals']:
            k=index['knowledge'][a['id']]
            names=list(k['names'].values())+[a['name'],a['latin']]
            if a['id']=='saiga': names+=['ақбөкен','сайгак']
            if a['id']=='snow-leopard': names+=['ірбіс','барыс']
            if a['id']=='pallas': names+=['манул']
            match=max((len(norm(n)) for n in names if n and norm(n) in q),default=0)
            if match:hits.append((match,a))
        for _,a in sorted(hits,key=lambda h:-h[0]):
            if a not in selected:selected.append(a)
        if len(selected)>=8:break
    # Compact full-catalog index for region/list questions; expanded records for matched species only.
    compact=[{'id':a['id'],'name':a['name'],'latin':a['latin'],'regions':a['regions'],'red':a['red'],'category':a['category'],'summary':a['summary']} for a in index['animals']]
    details=[{'animal':a,'knowledge':index['knowledge'][a['id']],'conservation':index['conservation'].get(a['id'])} for a in selected[:8]]
    return json.dumps({'regions':index['regions'],'catalogue':compact,'selected':details},ensure_ascii=False)+'\n'+reserve_context

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def json_response(self,status,value):
        b=json.dumps(value,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):
        if self.path=='/api/quiz/leaderboard':
            try:return self.json_response(200,quiz_server.leaderboard())
            except Exception:return self.json_response(503,{'error':'quiz unavailable'})
        if self.path=='/api/status':return self.json_response(200,{'enabled':bool(KEY)})
        return super().do_GET()
    def do_POST(self):
        if self.path in ('/api/quiz/start','/api/quiz/submit'):
            # Same-origin requests only; cap input and avoid serving the private DB.
            origin=self.headers.get('Origin')
            if origin and urlsplit(origin).netloc != self.headers.get('Host'):
                return self.json_response(403,{'error':'origin'})
            try:
                length=int(self.headers.get('Content-Length','0'))
                if not 0<length<=20000:return self.json_response(400,{'error':'length'})
                raw=json.loads(self.rfile.read(length))
                if not isinstance(raw,dict):raise ValueError()
                result=quiz_server.start(raw) if self.path.endswith('/start') else quiz_server.submit(raw)
                return self.json_response(200,result)
            except (ValueError,KeyError,TypeError):return self.json_response(400,{'error':'invalid or expired quiz'})
            except Exception:return self.json_response(503,{'error':'quiz unavailable'})
        if self.path!='/api/chat':return self.json_response(404,{'error':'not found'})
        if not KEY:return self.json_response(503,{'error':'API key required'})
        if self.headers.get('Origin') not in (None,'http://127.0.0.1:8000','http://localhost:8000'):return self.json_response(403,{'error':'origin'})
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=100000:return self.json_response(400,{'error':'length'})
            messages=json.loads(self.rfile.read(length))['messages']
            if not isinstance(messages,list) or not 1<=len(messages)<=11:raise ValueError()
            safe=[]
            for m in messages:
                if m['role'] not in ('user','assistant') or not isinstance(m['content'],str):raise ValueError()
                safe.append({'role':m['role'],'content':m['content'][:6000]})
            prompt='Сен Qazaq Wildlife биоэнциклопедиясының ассистентісің. Сұрақтың нақты мәніне сай табиғи, әртүрлі, қазақ тілінде (немесе сұрақ тілінде) жауап бер. Қысқа сұраққа қысқа, толық сұралса егжей-тегжейлі жауап бер. Алдыңғы әңгімені ескер. Тек базаға сүйен; белгісіз деректі ойдан шығарма. Өлшемдер мен жас шамаларын жуық деп белгіле, Қазақстандағы нақты өлшеу деп көрсетпе. Базадағы checkedReferences тек ішінара қаралған, қалған сілтемелер тек іздеуге арналған. Санақ жылын көрсет; өңірлік және биологиялық деректер толық тәуелсіз тексерілмегенін қажет жерде түсіндір. Базадағы сілтемелерді тексерілген дереккөз деп атама. Салыстыруды сұралған белгілер бойынша жаса. Қауіпсіз және табиғатты қорғауға бағытталған жауап бер. Толық мағлұмат сұралса, article өрісін негізге ал, статистика сұралса statistics өрісін пайдалан. Әр санақтың жылын, аумағын және дереккөзін бірге көрсет. Қазақстан бойынша сан белгісіз болса, жергілікті санды ұлттық санға айналдырма. Кеңейтілген жазба іріктелмесе, толық дерек жетіспейтінін айт. Қарапайым мәтін пайдалан. Деректер:\n'+get_context(safe)
            payload={'model':MODEL,'messages':[{'role':'system','content':prompt}]+safe,'max_tokens':2200,'temperature':0.7}
            req=urllib.request.Request('https://api.openai.com/v1/chat/completions',data=json.dumps(payload,ensure_ascii=False).encode(),headers={'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},method='POST')
            with urllib.request.urlopen(req,timeout=45) as response: result=json.load(response)
            return self.json_response(200,{'answer':result['choices'][0]['message']['content']})
        except (ValueError,KeyError,TypeError):return self.json_response(400,{'error':'invalid request'})
        except Exception:return self.json_response(502,{'error':'AI service unavailable'})
if __name__=='__main__':
    print('Open http://127.0.0.1:8000/index.html — API:', 'enabled' if KEY else 'offline')
    ThreadingHTTPServer((os.environ.get('QW_HOST','127.0.0.1'),int(os.environ.get('QW_PORT','8000'))),Handler).serve_forever()
