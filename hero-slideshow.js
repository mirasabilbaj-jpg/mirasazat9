/* V41: offline home hero slideshow with a decoded incoming layer. */
(() => {
  const hero = document.querySelector('.hero-slideshow');
  if (!hero) return;
  const layers = [...hero.querySelectorAll('.hero-slide')];
  const toggle = hero.querySelector('.hero-slideshow-toggle');
  if (layers.length !== 2 || !toggle) return;
  const photos = ['assets/hero.jpg', 'assets/animals/saiga.jpg', 'assets/animals/argali.jpg', 'assets/animals/wolf.jpg', 'assets/animals/flamingo.jpg', 'assets/animals/golden-eagle.jpg', 'assets/animals/caspian-seal.jpg'];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dwell = 5500, fade = 1600;
  let current = 0, index = 0, timer = null, paused = false, busy = false;
  const L = (kk, ru, en) => typeof WildlifeI18n !== 'undefined' ? WildlifeI18n.L(kk, ru, en) : kk;
  function label() {
    const text = paused ? L('Фон ауысуын жалғастыру','Продолжить смену фона','Resume background slideshow') : L('Фон ауысуын тоқтату','Приостановить смену фона','Pause background slideshow');
    toggle.setAttribute('aria-label', text);
    toggle.title = text;
    toggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  }
  function stop() { clearTimeout(timer); timer = null; }
  function allowed() { return !paused && !motion.matches && !document.hidden; }
  function schedule() { stop(); if (allowed() && !busy) timer = setTimeout(advance, dwell); }
  async function advance() {
    if (!allowed() || busy) return;
    busy = true;
    const nextIndex = (index + 1) % photos.length;
    const previous = layers[current], incoming = layers[1 - current];
    incoming.src = photos[nextIndex];
    try { await incoming.decode(); }
    catch { index = nextIndex; busy = false; schedule(); return; }
    if (!allowed()) { busy = false; schedule(); return; }
    incoming.classList.add('is-incoming');
    // Commit the transparent state before the new layer fades over the old one.
    incoming.getBoundingClientRect();
    incoming.classList.add('is-visible');
    setTimeout(() => {
      incoming.classList.remove('is-incoming', 'is-visible');
      incoming.classList.add('is-current');
      previous.classList.remove('is-current');
      current = 1 - current; index = nextIndex; busy = false;
      schedule();
    }, fade + 50);
  }
  toggle.addEventListener('click', () => { paused = !paused; label(); schedule(); });
  function motionChanged() { toggle.hidden = motion.matches; schedule(); }
  if (motion.addEventListener) motion.addEventListener('change', motionChanged);
  else motion.addListener(motionChanged);
  document.addEventListener('visibilitychange', schedule);
  label(); motionChanged();
})();
