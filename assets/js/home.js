/* Home interactions: then/now slider, flip cards, AIforce orbit, mission progress. */
document.addEventListener('DOMContentLoaded', () => {
  // then/now slider
  const tn = document.getElementById('tn');
  if (tn) {
    const h = tn.querySelector('.tn-handle'); let drag = false;
    const set = p => { p = Math.max(3, Math.min(97, p)); tn.style.setProperty('--pos', p + '%'); h.setAttribute('aria-valuenow', Math.round(p)); };
    const fromEv = e => { const r = tn.getBoundingClientRect(); set(((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * 100); };
    tn.addEventListener('pointerdown', e => { drag = true; fromEv(e); tn.setPointerCapture(e.pointerId); });
    tn.addEventListener('pointermove', e => drag && fromEv(e));
    tn.addEventListener('pointerup', () => drag = false);
    h.addEventListener('keydown', e => { const v = +h.getAttribute('aria-valuenow'); if (e.key === 'ArrowLeft') set(v - 5); if (e.key === 'ArrowRight') set(v + 5); });
    // gentle intro sweep
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { let t = 0; const a = setInterval(() => { t += .04; set(50 + Math.sin(t * 3) * 30 * Math.max(0, 1 - t / 2)); if (t > 2) clearInterval(a); }, 30); io.disconnect(); } }, { threshold: .5 });
    io.observe(tn);
  }
  // flip cards
  document.querySelectorAll('.flip').forEach(f => f.addEventListener('click', e => { if (e.target.closest('a')) return; f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }));
  // orbit
  const nodes = document.querySelectorAll('.orb-node');
  const show = k => { nodes.forEach(n => n.classList.toggle('on', n.dataset.k === k)); document.querySelectorAll('.orb-detail').forEach(d => d.hidden = d.dataset.k !== k); };
  nodes.forEach(n => { n.addEventListener('click', () => { show(n.dataset.k); clearInterval(auto); }); n.addEventListener('mouseenter', () => show(n.dataset.k)); });
  let i = 0; const auto = nodes.length ? setInterval(() => { i = (i + 1) % nodes.length; show(nodes[i].dataset.k); }, 4200) : null;
  if (nodes.length) show(nodes[0].dataset.k);
  // progress
  const P = window.SFProgress;
  document.querySelectorAll('.mcard').forEach(c => c.classList.toggle('done', P.done(c.dataset.id)));
  const fg = document.getElementById('ring-fg'); if (fg) setTimeout(() => fg.style.strokeDasharray = `${P.count() / 9 * 100} 100`, 400);
  // filters (missions page)
  document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.filters button').forEach(x => x.classList.toggle('on', x === b));
    const r = b.dataset.role; document.querySelectorAll('.mcard').forEach(c => c.style.display = (r === 'all' || (c.dataset.roles || '').includes(r)) ? '' : 'none');
  }));
});
