/* Platform layers, trust steps, CBS tabs, assessment. */
document.addEventListener('DOMContentLoaded', () => {
  // platform layers
  document.querySelectorAll('.layer').forEach(l => l.addEventListener('click', () => {
    document.querySelectorAll('.layer').forEach(x => x.classList.toggle('on', x === l));
    document.querySelectorAll('.ld').forEach(d => d.hidden = d.dataset.l !== l.dataset.l);
  }));
  const fl = document.querySelector('.layer'); if (fl) fl.classList.add('on');
  // trust steps
  document.querySelectorAll('.ts').forEach(t => t.addEventListener('click', () => document.querySelectorAll('.ts').forEach(x => x.classList.toggle('on', x === t))));
  // tabs
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.tabpanel').forEach(p => p.classList.toggle('on', p.dataset.tab === b.dataset.tab));
  }));

  // ---------------- assessment ----------------
  const quiz = document.getElementById('quiz'); if (!quiz) return;
  const steps = [...quiz.querySelectorAll('.q-step')], dots = [...quiz.querySelectorAll('.q-dots i')];
  const next = document.getElementById('q-next'), back = document.getElementById('q-back');
  let i = 0; const A = {};
  const sync = () => { steps.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k <= i)); back.style.visibility = i ? 'visible' : 'hidden'; next.disabled = !A[steps[i].dataset.q]; next.textContent = i === steps.length - 1 ? 'See my plan' : 'Next'; };
  steps.forEach(s => s.querySelectorAll('.q-opt').forEach(o => o.addEventListener('click', () => {
    s.querySelectorAll('.q-opt').forEach(x => x.classList.toggle('on', x === o)); A[s.dataset.q] = o.dataset.v; next.disabled = false;
    setTimeout(() => { if (i < steps.length - 1) { i++; sync(); } }, 380);
  })));
  back.onclick = () => { if (i) { i--; sync(); } };
  next.onclick = () => { if (i < steps.length - 1) { i++; sync(); } else plan(); };
  document.getElementById('q-restart').onclick = () => { i = 0; Object.keys(A).forEach(k => delete A[k]); quiz.querySelectorAll('.q-opt').forEach(x => x.classList.remove('on')); document.getElementById('plan').classList.remove('on'); quiz.style.display = ''; sync(); };
  sync();

  const FIRM = { legal: 'legal services', accounting: 'accounting and tax', staffing: 'staffing and recruiting', consulting: 'consulting and advisory', realestate: 'real estate services', wellness: 'wellness and personal services' };
  const ROLE = { leader: 'firm leader', admin: 'systems and operations admin', field: 'client-facing professional on the move', ops: 'operations and client service lead' };
  const BY_PAIN = { setup: ['setup', 'agent'], adoption: ['coworker', 'voice'], reporting: ['insights', 'data'], build: ['jobready', 'agent'], data: ['data', 'bridget'], trust: ['setup', 'jobready'] };
  const BY_ROLE = { leader: 'insights', admin: 'setup', field: 'voice', ops: 'jobready' };
  const BY_WHERE = { slack: 'anywhere', microsoft: 'anywhere', chatgpt: 'anywhere', phone: 'voice' };
  const MEAN = {
    setup: 'Day-2 changes (new fields, stages, rules) happen by asking, with approvals and an audit trail, so a small team can run Salesforce.',
    adoption: 'People update Salesforce by voice, in Slack or ChatGPT, or let Coworker plan their week, so adoption stops being a battle.',
    reporting: 'Leaders ask questions in plain language and get ranked, sourced answers, with Tableau Next for governed analytics.',
    build: 'Job-ready agents like Fin and Piper, plus Agent Optimizer, shrink months-long projects to weeks.',
    data: 'Data 360 unifies your systems with Zero Copy, and Bridget reaches the legacy apps that have no API.',
    trust: 'Permissions travel with every surface, answers are grounded, changes are approved and every AI action is logged.'
  };
  const WHERE = { slack: 'Slackforce brings Salesforce into the Slack channels you already live in.', microsoft: 'Copilotforce (public preview) and Sales Cloud in Teams (pilot) bring Salesforce into Microsoft 365.', chatgpt: 'ChatGPTforce brings your Salesforce data, skills and voice updates into ChatGPT, available now.', phone: 'Field Voice in the Salesforce mobile app briefs your people before visits and captures notes after.' };
  const QS = {
    setup: 'Can you show Setup with Agentforce making a change we requested last quarter, live?',
    adoption: 'What would our team do in Slack, ChatGPT or by voice instead of logging in?',
    reporting: 'Can you answer our three hardest pipeline questions in plain language, live?',
    build: 'Which job-ready agents fit our intake and service, and what\'s a realistic timeline?',
    data: 'How would Data 360 and Zero Copy connect our billing or practice-management system?',
    trust: 'How do permissions, grounding and the audit trail work for our client data?'
  };
  async function plan() {
    const idx = await fetch('data/missions/index.json').then(r => r.json());
    const ids = [...new Set([...BY_PAIN[A.pain], BY_ROLE[A.role], BY_WHERE[A.where]])].slice(0, 4);
    const ms = ids.map(id => idx.missions.find(m => m.id === id)).filter(Boolean);
    document.getElementById('plan-title').innerHTML = `For a ${ROLE[A.role]} in <span class="btext">${FIRM[A.firm]}</span>`;
    document.getElementById('plan-lead').textContent = `You told us your biggest frustration was "${quiz.querySelector('[data-q=pain] .q-opt.on b').textContent.toLowerCase()}". Here's where Salesforce is most different now, and where to look first.`;
    document.getElementById('plan-missions').innerHTML = ms.map((m, k) => `<a class="plan-mission" href="mission.html?id=${m.id}">${m.thumb ? `<img src="${m.thumb}" alt="">` : `<span class="num">Mission ${m.n}</span>`}<div><span class="kicker">${k === 0 ? 'Start here · ' : ''}Mission ${m.n} · ${m.minutes} min</span><h3 class="h3">${m.title}</h3><p class="muted small" style="margin:4px 0 0">${m.mission}</p></div></a>`).join('');
    const tick = '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    document.getElementById('plan-meaning').innerHTML = [MEAN[A.pain], WHERE[A.where], 'Every claim on this site is labelled GA, Beta, Preview, Pilot or Coming, so you know what\'s real today.'].map(x => `<li>${tick}<span>${x}</span></li>`).join('');
    document.getElementById('plan-qs').innerHTML = [QS[A.pain], A.firm === 'legal' || A.firm === 'accounting' ? 'How do other firms like ours handle client confidentiality with agents?' : 'Which customers like us have done this, and what changed for them?', 'What would a two-week proof of concept on our own data look like?'].map(q => `<li>${q}</li>`).join('');
    quiz.style.display = 'none'; const p = document.getElementById('plan'); p.classList.add('on'); p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.SFBurst && (() => { const b = document.createElement('div'); b.className = 'burst'; b.style.position = 'fixed'; b.style.inset = '0'; b.style.zIndex = '80'; document.body.appendChild(b); window.SFBurst(b); setTimeout(() => b.remove(), 3000); })();
  }
});
