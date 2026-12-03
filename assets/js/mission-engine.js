/* ==========================================================================
   Mission engine — data-driven click-through demos on real Salesforce screens.
   Each mission lives in data/missions/<id>.json (see README in /data).
   Steps: { img, title, body, narrator, hotspot:{x,y,w,h} (in % of image),
            type?:"text typed into the hotspot", auto?:ms, zoom?:{x,y,s} }
   ========================================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const TICK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const fmt = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const STATUS = { ga: 'Generally available', beta: 'Beta', preview: 'Public preview', pilot: 'Pilot', soon: 'Coming' };

  const Progress = window.SFProgress;
  const isVoiceKind = M => M.kind === 'voice';

  async function boot() {
    const root = $('#mission');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || 'setup';
    let M, index;
    try {
      [M, index] = await Promise.all([
        fetch(`data/missions/${id}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }),
        fetch('data/missions/index.json').then(r => r.json())
      ]);
    } catch (e) { root.innerHTML = '<div class="m-error wrap">We couldn\'t find that mission. <a href="missions.html">See all missions</a></div>'; return; }
    document.title = `${M.title} | It's not the Salesforce you remember`;
    render(root, M, index);
  }

  function render(root, M, index) {
    const order = index.missions.map(m => m.id);
    const nextId = order[(order.indexOf(M.id) + 1) % order.length];
    const nextMeta = index.missions.find(m => m.id === nextId);
    const total = M.steps.length;
    let step = -1, clicks = 0, t0 = 0, timer = null, elapsed = 0, typing = null;

    root.innerHTML = `
      <div class="m-top">
        <div class="wrap m-top-in">
          <a class="m-back" href="missions.html" aria-label="All missions">&larr; Missions</a>
          <div class="m-title"><span class="kicker">Mission ${M.n} of ${order.length}</span><b>${M.title}</b></div>
          <div class="m-clocks" aria-live="polite">
            <div class="clk then"><span>Then</span><b>${M.then.measure.short}</b></div>
            <div class="clk now"><span>You, now</span><b><i class="t">00:00</i><i class="c" hidden>0</i></b></div>
          </div>
        </div>
        <div class="m-bar"><i style="width:0%"></i></div>
      </div>
      <div class="m-stage-wrap">
        <div class="m-stage">
          <div class="m-browser">
            <div class="m-chrome"><span></span><span></span><span></span><em>${M.chrome || 'your-firm.my.salesforce.com'}</em></div>
            <div class="m-screen">
              <div class="m-zoom"><img class="m-img" alt=""><div class="m-html" hidden></div><div class="m-hot" role="button" tabindex="0" aria-label="Next step"><i></i></div><div class="m-typed"></div></div>
            </div>
          </div>
          <aside class="m-guide" aria-live="polite">
            <div class="m-guide-head"><img src="assets/brand/astro.png" alt="Astro" class="m-astro"><div><span class="kicker">Step <b class="sn">1</b> of ${total}</span><h3 class="m-step-title"></h3></div></div>
            <p class="m-step-body"></p>
            <div class="m-why"></div>
            <div class="m-guide-foot"><button class="btn btn-outline btn-sm m-prev" type="button">Back</button><button class="btn btn-primary btn-sm m-next" type="button">Do it for me</button></div>
          </aside>
        </div>
      </div>
      <div class="m-overlay m-intro"></div>
      <div class="m-overlay m-result" hidden></div>`;

    const img = $('.m-img', root), hot = $('.m-hot', root), typed = $('.m-typed', root), zoom = $('.m-zoom', root);
    const bar = $('.m-bar i', root);
    const htmlBox = $('.m-html', root);
    const isVoice = M.kind === 'voice';
    if (isVoice) {
      $('.m-stage', root).outerHTML = `<div class="v-wrap"><div class="v-scene" id="vscene"></div>
        <aside class="m-guide" aria-live="polite"><div class="m-guide-head"><img src="assets/brand/astro.png" alt="Astro" class="m-astro"><div><span class="kicker">Hands-free</span><h3 class="m-step-title">Tap the mic and talk</h3></div></div>
        <p class="m-step-body">Pick a persona, then tap the microphone. Use your own voice (Chrome and Edge) or let us play the scripted version.</p>
        <div class="m-why"><span class="badge preview">Why it matters</span><p>Notes get captured the moment a visit ends, not on Friday.</p></div>
        <p class="hint">Interactive recreation of Agentforce Voice: Field Voice in the Salesforce mobile app.</p></aside></div>`;
    }

    // preload images
    M.steps.forEach(s => { if (s.img) { const i = new Image(); i.src = s.img; } });

    // ---- intro (Then card)
    const intro = $('.m-intro', root);
    intro.innerHTML = `
      <div class="m-card dark">
        <div class="grid-bg"></div>
        <span class="kicker">We used to hear&hellip;</span>
        <blockquote>&ldquo;${M.then.quote}&rdquo;</blockquote>
        <div class="m-then-row">
          ${M.then.img ? `<figure class="m-then-shot"><img src="${M.then.img}" alt="${M.then.imgAlt || 'The old way'}"><figcaption>${M.then.caption || 'The old way'}</figcaption></figure>` : ''}
          <div class="m-then-measure"><div class="stat-num">${M.then.measure.big}</div><div class="muted">${M.then.measure.label}</div><p class="source">${M.then.measure.note || 'Counted by our team in a Salesforce demo org.'}</p></div>
        </div>
        <div class="m-mission"><span class="kicker">Your mission</span><p>${M.mission}</p></div>
        <div class="row"><button class="btn btn-glow m-start" type="button">Start the clock &rarr;</button><span class="small muted">${isVoiceKind(M) ? 'Interactive voice demo' : total + ' steps'} &middot; about ${M.minutes || 2} minutes</span></div>
      </div>`;
    $('.m-start', intro).onclick = () => { intro.classList.add('out'); setTimeout(() => intro.remove(), 450); start(); };

    function start() { t0 = performance.now(); timer = setInterval(tick, 250);
      if (isVoice) { window.SFVoice.mount($('#vscene', root), { click: () => { clicks++; $('.clk.now .c', root).textContent = clicks; }, progress: p => bar.style.width = (p * 100) + '%', done: () => setTimeout(finish, 1200) }); return; }
      go(0); }
    function tick() { elapsed = (performance.now() - t0) / 1000; $('.clk.now .t', root).textContent = fmt(elapsed); }

    function go(i) {
      if (typing) { clearInterval(typing); typing = null; }
      if (i >= total) return finish();
      step = Math.max(0, i);
      const s = M.steps[step];
      bar.style.width = `${(step / total) * 100}%`;
      $('.sn', root).textContent = step + 1;
      $('.m-step-title', root).innerHTML = s.title;
      $('.m-step-body', root).innerHTML = s.body || '';
      $('.m-why', root).innerHTML = s.why ? `<span class="badge preview">Why it matters</span><p>${s.why}</p>` : '';
      $('.m-prev', root).disabled = step === 0;
      $('.m-next', root).textContent = s.type ? 'Type it for me' : (step === total - 1 ? 'Finish' : 'Do it for me');
      root.classList.toggle('m-has-type', !!s.type);
      img.classList.add('swap');
      const apply = () => {
        if (s.html) { img.hidden = true; htmlBox.hidden = false; htmlBox.innerHTML = window.SFConcept[s.html](); }
        else { img.hidden = false; htmlBox.hidden = true; htmlBox.innerHTML = ''; img.src = s.img; img.alt = s.alt || s.title.replace(/<[^>]+>/g, ''); }
        img.classList.remove('swap');
        const z = s.zoom || { x: 50, y: 50, s: 1 };
        zoom.style.transformOrigin = `${z.x}% ${z.y}%`;
        zoom.style.transform = `scale(${z.s})`;
        placeHot(s);
        typed.textContent = ''; typed.hidden = true;
      };
      if (s.html || (img.complete && img.src)) setTimeout(apply, 180); else apply();
    }

    function placeHot(s) {
      const h = s.hotspot;
      if (!h) { hot.hidden = true; return; }
      hot.hidden = false;
      Object.assign(hot.style, { left: h.x + '%', top: h.y + '%', width: h.w + '%', height: h.h + '%' });
      hot.classList.remove('pulse'); void hot.offsetWidth; hot.classList.add('pulse');
      hot.setAttribute('aria-label', s.hotLabel || 'Click here to continue');
    }

    function act() {
      const s = M.steps[step];
      clicks++; $('.clk.now .c', root).textContent = clicks;
      if (s.type && typed.hidden) {
        // simulate typing into the hotspot area
        const h = s.hotspot; typed.hidden = false;
        Object.assign(typed.style, { left: (h.x + 0.6) + '%', top: (h.y + 0.6) + '%', width: (h.w - 1.2) + '%' });
        let k = 0; typed.textContent = '';
        typing = setInterval(() => {
          typed.textContent = s.type.slice(0, ++k);
          if (k >= s.type.length) { clearInterval(typing); typing = null; setTimeout(() => go(step + 1), 650); }
        }, Math.max(12, Math.min(35, 1600 / s.type.length)));
        hot.hidden = true;
        return;
      }
      go(step + 1);
    }
    hot.addEventListener('click', act);
    hot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    $('.m-next', root).onclick = act;
    $('.m-prev', root).onclick = () => go(step - 1);
    document.addEventListener('keydown', e => {
      if (!$('.m-intro', root) && $('.m-result', root).hidden) {
        if (e.key === 'ArrowRight') act(); if (e.key === 'ArrowLeft' && step > 0) go(step - 1);
      }
    });

    function finish() {
      clearInterval(timer); tick(); bar.style.width = '100%';
      Progress && Progress.complete(M.id, { seconds: Math.round(elapsed), clicks });
      const res = $('.m-result', root);
      const meaning = (M.result.meaning || []).map(m => `<li><span class="tick">${TICK}</span><span>${m}</span></li>`).join('');
      const need = (M.result.need || []).map(n => `<li><b>${n.name}</b><span class="badge ${n.status}">${STATUS[n.status] || n.status}</span></li>`).join('');
      const src = (M.result.sources || []).map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join(' &middot; ');
      res.hidden = false;
      res.innerHTML = `
        <div class="m-card dark m-res">
          <div class="grid-bg"></div><div class="burst" aria-hidden="true"></div>
          <div class="m-badge"><img src="${M.badge || 'assets/brand/agentforce_icon.png'}" alt=""><span>Badge earned</span><b>${M.badgeName || M.title}</b></div>
          <h2 class="h2">${M.result.headline}</h2>
          <div class="m-vs">
            <div><span class="kicker">Then</span><div class="stat-num dim">${M.then.measure.big}</div><div class="muted">${M.then.measure.label}</div></div>
            <div class="arrow">&rarr;</div>
            <div><span class="kicker">You, just now</span><div class="stat-num">${fmt(elapsed)}</div><div class="muted">${total ? 'One conversation &middot; ' + total + ' guided steps' : 'Hands-free &middot; ' + clicks + ' taps'}</div></div>
          </div>
          <div class="grid g2 mt24">
            <div class="glass card-pad"><span class="kicker">What it means for a firm like yours</span><ul class="m-list">${meaning}</ul></div>
            <div class="glass card-pad"><span class="kicker">What you'd need</span><ul class="m-need">${need}</ul>${M.result.note ? `<p class="small muted mt16">${M.result.note}</p>` : ''}</div>
          </div>
          <div class="row mt32 m-res-cta">
            <a class="btn btn-glow" href="mission.html?id=${nextId}">Next mission: ${nextMeta.title} &rarr;</a>
            <a class="btn btn-ghost" href="index.html#talk">Book time with us</a>
            <button class="btn btn-ghost m-replay" type="button">Replay</button>
          </div>
          ${src ? `<p class="source mt24">Sources: ${src}</p>` : ''}
          <p class="source">${M.kind ? 'Interactive recreation with fictional data; not a live product screen.' : 'Screens captured in a Salesforce demo org; data is fictional. Steps are condensed for this walkthrough.'}</p>
        </div>`;
      $('.m-replay', res).onclick = () => location.reload();
      window.SFBurst && window.SFBurst($('.burst', res));
    }
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
