/* Shared site behaviour: nav, reveals, particles, progress, burst, counters. */
(function () {
  const KEY = 'sfReintro.progress.v1';
  // ---- progress (localStorage) ----
  const Progress = {
    all() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    complete(id, data) { const a = this.all(); a[id] = Object.assign({ at: Date.now() }, data || {}); try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} },
    done(id) { return !!this.all()[id]; },
    count() { return Object.keys(this.all()).length; },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  window.SFProgress = Progress;

  // ---- agentic-star burst (max 2 colours, glossy) ----
  const STAR = c => `<svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="${c}" d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>`;
  window.SFBurst = function (host) {
    if (!host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['#7FD3FF', '#FFFFFF'];
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('i'); const sz = 8 + Math.random() * 18;
      s.innerHTML = STAR(cols[i % 2]);
      Object.assign(s.style, { left: '50%', top: '38%', width: sz + 'px', height: sz + 'px' });
      host.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 320;
      s.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)' }, { opacity: 1, offset: .2 },
        { opacity: 0, transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${Math.random() * 180}deg)` }],
        { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.8,.2,1)', delay: Math.random() * 250, fill: 'forwards' });
    }
  };

  // ---- particles ----
  function dust(el, n) {
    const d = document.createElement('div'); d.className = 'dust'; d.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'); const z = Math.random();
      Object.assign(p.style, { left: Math.random() * 100 + '%', top: Math.random() * 100 + '%', opacity: .1 + z * .55, transform: `scale(${.5 + z * 1.4})`, animationDuration: 10 + Math.random() * 14 + 's', animationDelay: -Math.random() * 14 + 's' });
      d.appendChild(p);
    }
    el.prepend(d);
  }

  // ---- count-up ----
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const t0 = performance.now(), dur = 1400;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = pre + (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('.nav');
    if (nav && !nav.classList.contains('solid')) { const f = () => nav.classList.toggle('scrolled', scrollY > 30); f(); addEventListener('scroll', f, { passive: true }); }
    const mb = document.querySelector('.menu-btn'); if (mb) mb.onclick = () => document.querySelector('.nav .links').classList.toggle('open');
    document.querySelectorAll('.dark[data-dust]').forEach(el => dust(el, +el.dataset.dust || 50));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.dataset.count) countUp(e.target); io.unobserve(e.target); } }), { threshold: .18 });
    document.querySelectorAll('.reveal,[data-count]').forEach(el => io.observe(el));
    document.querySelectorAll('[data-progress-count]').forEach(el => el.textContent = Progress.count());
    const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
  });
})();
