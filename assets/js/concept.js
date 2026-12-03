/* Mission 7: illustrative screens for Bridget (headless systems integration agent). */
(function () {
  const side = (log, cta) => `<div class="bz-side"><div class="who"><img src="assets/brand/agentforce_icon.png" alt=""><div><b>Bridget</b><small>Headless systems integration agent</small></div></div>
    <div class="bz-log">${log.map((l, i) => `<div class="${l[2] || ''}" style="animation-delay:${.3 + i * .55}s"><b>${l[0]}</b> ${l[1]}</div>`).join('')}</div><div class="bz-cta">${cta}</div></div>`;
  const legacy = (vals, hl, moved) => `<div class="bz-legacy"><div class="bar">PracticeBill 4.2: New Client Account</div><div class="menu">File &nbsp; Edit &nbsp; Clients &nbsp; Billing &nbsp; Reports &nbsp; Help</div>
    <form onsubmit="return false">${[['Client name', vals[0]], ['Matter / engagement #', vals[1]], ['Billing contact', vals[2]], ['Contact email', vals[3]], ['Rate plan', vals[4]]].map((f, i) => `<label>${f[0]}<span class="in ${hl === i ? 'hl' : ''}">${f[1] || ''}</span></label>`).join('')}
    <div class="btns"><span class="b">Cancel</span><span class="b ${moved ? 'moved' : ''}">Validate</span><span class="b save">Save</span></div></form></div>`;
  const tag = '<div class="bz-tag">Illustrative recreation · fictional app and data</div>';
  window.SFConcept = {
    learn: () => `<div class="bz">${legacy(['', '', '', '', ''], 0)}${side([['Watching', 'a teammate complete the form once'], ['Mapped', '5 fields to Salesforce Account and Contact'], ['Learned', 'the validation step before Save'], ['Ready', 'workflow saved, ready to test']], 'Learned in about an hour')}${tag}</div>`,
    run: () => `<div class="bz">${legacy(['Northbridge Advisory LLC', 'ENG-24117', 'Priya Natarajan', 'priya@northbridge.example', 'Advisory: Standard'], 4)}${side([['Trigger', 'New client won in Salesforce'], ['Typed', 'Client name and engagement #'], ['Typed', 'Billing contact and email'], ['Selected', 'Rate plan: Advisory, Standard'], ['Saved', 'and wrote the billing ID back to Salesforce']], 'Same steps, every time')}${tag}</div>`,
    heal: () => `<div class="bz">${legacy(['Harbor & Finch CPAs', 'TAX-30882', 'Leo Marchetti', 'leo@harborfinch.example', 'Tax: Seasonal'], -1, true)}${side([['Noticed', '"Validate" moved after a vendor update', 'warn'], ['Re-located', 'the control by label and context'], ['Healed', 'the workflow; no ticket needed'], ['Saved', 'the record, and logged the change']], 'Self-healed')}${tag}</div>`
  };
})();
