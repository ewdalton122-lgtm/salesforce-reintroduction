/* Mission 5: interactive recreation of Agentforce Voice (Field Voice) in the Salesforce mobile app.
   Two personas. Optional live speech-to-text via the browser's Web Speech API; replies are scripted. */
(function () {
  const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const OK = '<span class="ok">&#10003;</span>';

  const PERSONAS = {
    field: {
      label: 'In the field', who: 'Jordan Reyes · Client advisor', ctx: ['On the way to a 2:00 PM client meeting', 'Salesforce mobile app · Field Voice'],
      turns: [
        { say: 'Brief me on my two o\'clock with Brookhaven.',
          reply: `<b>City of Brookhaven Water Utility</b>, 2:00 PM with Dana Whitfield.<ul><li>Renewal ($186K) is <b>past its close date</b>. Bring revised pricing.</li><li><b>Two critical cases</b> open on the Airport Road site since Oct 26.</li><li>Dana requested the fee schedule this morning. It's on its way.</li></ul>Want talking points?` },
        { say: 'Meeting\'s done. Dana wants revised pricing by Friday, and she\'ll take the renewal to council on the eleventh. Log it and remind me Thursday.',
          reply: 'Got it. Here\'s what I\'ll update:',
          card: `<div><b>Opportunity:</b> Hilltop Program Renewal</div><div>Next step → Send revised pricing by Fri</div><div>Close date → Dec 11 (council vote)</div><div style="margin-top:6px"><b>Task:</b> Send revised pricing to Dana · due Thu</div><div><b>Meeting note</b> added to the account</div>`,
          confirm: true, done: `${OK} Saved: 2 field updates, 1 task, 1 note. Drive safe!` }
      ]
    },
    ops: {
      label: 'Operations', who: 'Sam Patel · Operations lead', ctx: ['Walking between offices, 8:40 AM', 'Salesforce mobile app · Field Voice'],
      turns: [
        { say: 'What needs my attention today?',
          reply: `Three things:<ul><li><b>Two critical cases</b> on Airport Road don't have an owner.</li><li><b>Six deals</b> are past their close date.</li><li>Lakeside's council meets in <b>8 days</b>, and pricing still needs approval.</li></ul>` },
        { say: 'Assign the Airport Road cases to Tom and let Dana know he\'s on it.',
          reply: 'Here\'s the plan:',
          card: `<div><b>Cases</b> 00002268, 00002269</div><div>Owner → Tom Becker</div><div style="margin-top:6px"><b>Email to Dana Whitfield</b> (draft)</div><div style="color:#5E687C">"Hi Dana, Tom Becker now owns both Airport Road cases and will be in touch today…"</div>`,
          confirm: true, done: `${OK} Cases reassigned and email sent. Tom has been notified.` }
      ]
    }
  };

  window.SFVoice = {
    mount(host, hooks) {
      let persona = 'field', turn = 0, busy = false, live = false;
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      host.innerHTML = `
        <div class="v-persona" role="tablist">${Object.entries(PERSONAS).map(([k, p]) => `<button role="tab" data-p="${k}" class="${k === persona ? 'on' : ''}">${p.label}</button>`).join('')}
          ${SR ? '<button data-live>Use my voice: off</button>' : ''}</div>
        <div class="phone"><div class="p-screen">
          <div class="p-status"><span>9:41</span><span>&#9679;&#9679;&#9679; 5G</span></div>
          <div class="p-head"><img src="assets/brand/agentforce_icon.png" alt=""><div><b>Agentforce</b><small class="who"></small></div></div>
          <div class="p-body" aria-live="polite"></div>
          <div class="p-mic"><div class="wave">${'<i></i>'.repeat(16)}</div><button type="button" aria-label="Tap to talk">${MIC}</button><small class="mic-hint">Tap to talk</small></div>
        </div></div>
        <div class="v-context"><span class="c1"></span><span class="c2"></span></div>`;
      const body = host.querySelector('.p-body'), btn = host.querySelector('.p-mic button'), hint = host.querySelector('.mic-hint'), bars = [...host.querySelectorAll('.wave i')];
      const add = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; return d; };
      let waveT = null;
      const wave = on => { clearInterval(waveT); if (!on) { bars.forEach(b => b.style.height = '6px'); return; } waveT = setInterval(() => bars.forEach(b => b.style.height = (6 + Math.random() * 20) + 'px'), 90); };

      function reset() {
        const P = PERSONAS[persona]; turn = 0; busy = false; body.innerHTML = '';
        host.querySelector('.who').textContent = P.who; host.querySelector('.c1').textContent = P.ctx[0]; host.querySelector('.c2').textContent = P.ctx[1];
        add('p-msg ai', 'Hi! Tap the mic and tell me what you need. I can brief you, log notes and update records.');
        hint.textContent = 'Tap to talk'; hooks.progress(0);
      }
      host.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { persona = b.dataset.p; host.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b)); reset(); });
      const lb = host.querySelector('[data-live]'); if (lb) lb.onclick = () => { live = !live; lb.textContent = 'Use my voice: ' + (live ? 'on' : 'off'); lb.classList.toggle('on', live); };

      function respond(T, heard) {
        add('p-msg me', `<span class="mic-tag">${live && heard ? 'You said' : 'Dictated'}</span>${heard || T.say}`);
        const typing = add('p-msg ai', '<span class="p-typing"><i></i><i></i><i></i></span>');
        setTimeout(() => {
          typing.innerHTML = T.reply;
          if (T.card) {
            const c = add('p-card', T.card + (T.confirm ? '<div class="row" style="margin-top:10px"><button class="btn btn-primary btn-sm" type="button">Confirm</button><button class="btn btn-outline btn-sm" type="button">Edit</button></div>' : ''));
            const cb = c.querySelector('.btn-primary');
            if (cb) { hint.textContent = 'Review, then confirm'; cb.onclick = () => { hooks.click(); c.querySelectorAll('button').forEach(b => b.disabled = true); add('p-msg ai', T.done); turn++; hooks.progress(1); busy = false; hint.textContent = 'All done'; hooks.done(); }; }
          } else { turn++; hooks.progress(turn / PERSONAS[persona].turns.length); busy = false; hint.textContent = 'Tap to talk'; }
        }, 1300);
      }

      btn.onclick = () => {
        const P = PERSONAS[persona]; if (busy || turn >= P.turns.length) return;
        busy = true; hooks.click(); btn.classList.add('live'); wave(true); hint.textContent = 'Listening…';
        const T = P.turns[turn];
        if (live && SR) {
          const r = new SR(); r.lang = 'en-US'; r.interimResults = true; let text = '';
          const bubble = add('p-msg me', '<span class="mic-tag">Listening…</span>');
          r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' '); bubble.innerHTML = `<span class="mic-tag">Listening…</span>${text}`; };
          r.onend = () => { btn.classList.remove('live'); wave(false); bubble.remove(); respond(T, text.trim() ? text.trim() + '<br><small style="opacity:.75">(Demo replies are scripted.)</small>' : null); };
          r.onerror = () => { };
          try { r.start(); setTimeout(() => { try { r.stop(); } catch (e) { } }, 7000); } catch (e) { r.onend(); }
        } else {
          const bubble = add('p-msg me', '<span class="mic-tag">Listening…</span>'); let k = 0;
          const iv = setInterval(() => { k += 3; bubble.innerHTML = `<span class="mic-tag">Listening…</span>${T.say.slice(0, k)}`; body.scrollTop = body.scrollHeight;
            if (k >= T.say.length) { clearInterval(iv); btn.classList.remove('live'); wave(false); bubble.remove(); respond(T); } }, 40);
        }
      };
      reset();
    }
  };
})();
