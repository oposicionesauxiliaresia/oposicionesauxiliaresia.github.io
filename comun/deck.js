(() => {
  'use strict';
  const S = [...document.querySelectorAll('.slide')];
  const stage = document.getElementById('stage');
  let i = 0;

  /* pie con número y notas también visibles en modo lectura */
  S.forEach((s, k) => {
    const f = document.createElement('div'); f.className = 'foot'; f.textContent = `${k + 1} / ${S.length}`; s.appendChild(f);
    const n = s.querySelector('aside.notes');
    if (n) { const d = document.createElement('div'); d.className = 'nota-lectura'; d.textContent = n.textContent; s.appendChild(d); }
  });

  const lectura = () => window.innerWidth < 820 || (window.innerHeight < 430 && window.innerWidth < 1000);
  function fit() {
    document.body.classList.toggle('lectura', lectura());
    if (lectura()) return;
    const sc = Math.min(window.innerWidth / 1280, (window.innerHeight - 8) / 720);
    stage.style.transform = `translate(-50%, -50%) scale(${sc})`;
  }
  function go(n) {
    const prev = i;
    i = Math.max(0, Math.min(S.length - 1, n));
    stage.classList.toggle('atras', i < prev);
    S.forEach((s, k) => s.classList.toggle('on', k === i));
    document.getElementById('count').textContent = `${i + 1} / ${S.length}`;
    document.getElementById('prog').style.width = `${(i + 1) / S.length * 100}%`;
    const nt = S[i].querySelector('aside.notes');
    document.getElementById('notesTxt').textContent = nt ? nt.textContent : 'Sin notas en esta diapositiva.';
    if (prev !== i) document.dispatchEvent(new CustomEvent('slide:leave', {detail: {el: S[prev]}}));
    document.dispatchEvent(new CustomEvent('slide:enter', {detail: {el: S[i]}}));
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
  }
  const notas = () => document.body.classList.toggle('notas');
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };

  document.addEventListener('keydown', e => {
    if (e.target.closest('select, input, textarea') || lectura()) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(i + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(i - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(S.length - 1);
    else if (e.key.toLowerCase() === 'n') notas();
    else if (e.key.toLowerCase() === 'f') full();
  });
  let x0 = null;
  document.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
  document.addEventListener('touchend', e => {
    if (x0 === null || lectura()) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
  });
  document.getElementById('prev').onclick = () => go(i - 1);
  document.getElementById('next').onclick = () => go(i + 1);
  document.getElementById('bNotas').onclick = notas;
  document.getElementById('bFull').onclick = full;
  window.addEventListener('resize', fit);

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault();
    const k = S.findIndex(x => x.querySelector('h2')?.textContent.trim() === a.dataset.go);
    if (k < 0) return;
    if (lectura()) S[k].scrollIntoView({behavior: 'smooth'}); else go(k);
  });

  fit();
  go(Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1));
})();

/* piezas interactivas de las diapositivas */
(() => {
  'use strict';
  document.querySelectorAll('.quiz').forEach(q => {
    const b = [...q.querySelectorAll('button')];
    b.forEach((x, k) => x.onclick = () => {
      if (q.classList.contains('hecho')) return;
      q.classList.add('hecho'); b[+q.dataset.ok - 1].classList.add('si');
      if (k !== +q.dataset.ok - 1) x.classList.add('no');
    });
  });
  document.querySelectorAll('.destapa .bot').forEach(b => b.onclick = () => b.closest('.destapa').classList.add('ver'));
  const num = (x, d = 2) => x.toLocaleString('es-ES', {minimumFractionDigits: d, maximumFractionDigits: d});
  document.querySelectorAll('.calc').forEach(c => {
    const v = n => Math.max(0, parseFloat(c.querySelector(`[name=${n}]`).value.replace(',', '.')) || 0), out = (n, t) => c.querySelector(`[data-out=${n}]`).textContent = t;
    const f = {
      coste() { const e = (v('ent') * v('pe') + v('sal') * v('ps')) * 1.3 * v('veces') / 1e6; out('total', '$' + num(e, e < 1 ? 3 : 2)); },
      nota() {
        const n = v('n'), a = Math.min(v('a'), n), m = Math.min(v('m'), n - a), neta = a - m * v('p');
        out('neta', num(neta)); out('diez', num(Math.max(0, neta) / (n || 1) * 10)); out('blanco', String(n - a - m));
      }
    }[c.dataset.calc];
    const t = c.querySelector('[data-tarifas]');
    if (t) t.addEventListener('input', () => [c.querySelector('[name=pe]').value, c.querySelector('[name=ps]').value] = t.value.split('|'));
    c.addEventListener('input', f); f();
  });
})();
