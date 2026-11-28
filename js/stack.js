(function(){
  const index = document.querySelector('.atelier-index');
  const rows  = Array.from(document.querySelectorAll('.atelier-row'));
  const panel = document.querySelector('.atelier-panel');
  if(!index || !rows.length) return;

  const pIndex = panel && panel.querySelector('.atelier-panel-index');
  const pTitle = panel && panel.querySelector('.atelier-panel-title');
  const pCopy  = panel && panel.querySelector('.atelier-panel-copy');
  let switchTimer = null;
  let activeRow = null;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fillPanel(row){
    if(!panel) return;
    pIndex.textContent = row.dataset.index || '';
    pTitle.textContent = row.dataset.title || '';
    pCopy.textContent  = row.dataset.copy  || '';
  }

  function activate(row, instant){
    if(row === activeRow) return;
    activeRow = row;
    rows.forEach(r => {
      const on = r === row;
      r.classList.toggle('is-active', on);
      const head = r.querySelector('.atelier-row-head');
      if(head) head.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    index.classList.add('has-active');

    if(panel){
      if(instant || prefersReducedMotion){
        clearTimeout(switchTimer);
        panel.classList.remove('is-switching');
        fillPanel(row);
      } else {
        panel.classList.add('is-switching');
        clearTimeout(switchTimer);
        switchTimer = setTimeout(() => {
          fillPanel(row);
          panel.classList.remove('is-switching');
        }, 190);
      }
    }
  }

  rows.forEach(row => {
    const head = row.querySelector('.atelier-row-head');
    if(!head) return;
    head.addEventListener('click', () => activate(row, false));
    head.addEventListener('focus', () => activate(row, false));
    if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
      head.addEventListener('pointerenter', () => activate(row, false));
    }
  });

  // First row open by default
  activate(rows[0], true);

  // Scroll reveal — JS-armed, so nothing hides if scripts fail
  const inner = document.querySelector('.stack-inner');
  if(inner && 'IntersectionObserver' in window && !document.documentElement.classList.contains('motion-static')){
    inner.classList.add('js-reveal');
    const targets = [...inner.querySelectorAll('.stack-head > *, .atelier-side, .atelier-row')];
    let seen = 0;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          const d = (seen++ % 6) * 90;
          setTimeout(() => e.target.classList.add('is-in'), d);
          io.unobserve(e.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(t => io.observe(t));
  }
})();
