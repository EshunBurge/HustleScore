(function () {
  const $ = id => document.getElementById(id);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const H = window.Hustle;
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fine = matchMedia('(hover:hover)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = v => v >= 75 ? '#3e7c58' : v >= 50 ? '#c9941f' : '#c8502a';
  const SAMPLE = `Jordan Lee | jordan@lee.dev | github.com/jlee | jordanlee.dev

Summary
Highly motivated, results-driven team player with a passion for innovation and a proven track record.

Experience
Software Engineer Intern, Acme Corp   Jun 2024 - Aug 2024
- Responsible for helping the team with various tasks
- Worked on the company website
- Built a dashboard
- Was selected by managers as the expert in React
- Participated in weekly standups

Education
State University, B.S. Computer Science, 2025

Skills
Python, Kubernetes, Rust, React, Figma, Salesforce, Docker, Java`;
  const S0 = H.score(SAMPLE, 'resume');
  const TYPES = ['resume', 'cv', 'linkedin', 'portfolio'];
  const DOCS = {
    resume: { name: 'Resume', color: 'orange', img: 'hero-resume.jpg', who: 'One or two pages, for a job or internship application.', rules: ['Every bullet is scored on its own.', 'Numbers and results count the most.', 'Skills you list have to show up in your experience.'] },
    cv: { name: 'CV', color: 'blue', img: 'writing.jpg', who: 'Longer and academic. Education, research and publications are expected.', rules: ['Structure and completeness weigh more.', 'Links to papers, ORCID or Scholar count as proof.', 'Length gets much more room.'] },
    linkedin: { name: 'LinkedIn', color: 'yellow', img: 'typing.jpg', who: 'Paste your headline, About and Experience text.', rules: ['First person is fine here.', 'Credibility counts the most, because anyone can write "expert".', 'A short summary with something specific beats a long one.'] },
    portfolio: { name: 'Portfolio', color: 'green', img: 'coffee-desk.jpg', who: 'Paste the copy from your site, along with the project links.', rules: ['Links you can click count the most.', 'Every project should say what it did and for whom.', 'Copy is checked for filler.'] }
  };
  const DIMS = ['impact', 'verbs', 'authenticity', 'scope', 'structure', 'concision', 'clarity', 'proof', 'consistency', 'variety', 'readability', 'ats', 'focus'];
  const DCOL = ['var(--peach)', 'var(--sky)', 'var(--butter)', 'var(--mint)'];
  const DRULE = {
    impact: 'Each line is checked for a number (years, dates and GPA are ignored). 60% of the category is the share of lines with any number, with 55% earning full marks. 40% is the share that show a result, like a percent, dollar figure or before and after, with 30% earning full marks.',
    verbs: 'Every line opens with a power verb (built, led, cut), an ordinary verb (managed, tested), no verb, or a vague phrase ("responsible for", "helped"). Those earn 1, 0.7, 0.25 and 0. The average is compared with a target, minus a penalty when three or more bullets start with the same verb.',
    authenticity: 'Starts at 100. Buzzwords are weighted by how empty they are. It subtracts when listed skills never appear in your experience (aliases like JS and TS count), for claims like "expert" with no number beside them, and when few lines name a tool or product.',
    scope: 'How big the work was and what you owned. Counts lines that state scale (people, requests, budget), lines that show leading or teaching, ownership phrases like "end to end", and whether your titles reach a working or lead level.',
    structure: 'Required sections for the type, a bonus for optional ones, a penalty if roles have no dates, and a note when your timeline has a gap of six months or more.',
    concision: 'Half is your word count against the expected range. Half is the share of lines between 8 and 28 words.',
    clarity: 'Starts at 100. Subtracts for passive voice, filler phrases, vague quantities like "several", "I" and "my" (resumes and CVs only), and very long lines.',
    proof: 'Points for an email, profile and work links, the number of unique links, and distinct tools named. Portfolios are held to a higher link standard.',
    consistency: 'Starts at 100. Subtracts for mixed date formats, mixed bullet characters, inconsistent end punctuation, lowercase bullet starts and mixed tenses.',
    variety: 'Share of lines that open with a different word, minus a penalty for any content word used five or more times.',
    readability: 'Estimated reading grade (Flesch-Kincaid), with a target around grade 10, plus a penalty for heavy use of very long words.',
    ats: 'Ten pass-or-fail checks for resume-reading software: email present, standard headings, parseable dates, no emoji, no table-style rows, no all-caps lines, no placeholders, and more.',
    focus: 'The top of the page: a summary or headline of the right length, something specific in it, no "seeking a position" line, a focused skills list, and your best line in the first half.'
  };

  /* ---------- helpers ---------- */
  function mark(text, flags) {
    let t = esc(text);
    const terms = [...(flags.buzz || []), ...(flags.filler || []), ...(flags.vague || []), ...(flags.weak ? [flags.weak] : [])];
    terms.forEach(w => { const rx = new RegExp('(^|[^A-Za-z0-9])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z0-9])', 'i'); t = t.replace(rx, '$1<mark class="bad">$2</mark>'); });
    t = t.replace(/((?:\$|€|£)\s?\d[\d,.]*\s?(?:k|m|b)?|\b\d[\d,.]*\s?(?:%|x|k|ms|hours?|hrs?|days?|weeks?|months?)\b|\b\d[\d,]*\b)(?![^<]*>)/g, '<mark class="ok">$1</mark>');
    return t;
  }
  function linesHTML(r) {
    return r.lines.map(l => {
      if (l.kind === 'header') return `<div class="lh">${esc(l.text)}</div>`;
      if (l.kind === 'meta') return `<div class="lm">${esc(l.text)}</div>`;
      return `<div class="ln ${l.label}" id="ln${l.i}"><span class="sc" title="Line score">${l.score}</span><div><p>${mark(l.text, l.flags)}</p>${l.tip ? `<small>${esc(l.tip)}</small>` : ''}</div></div>`;
    }).join('');
  }
  const bar = (v, c) => `<div class="bar"><i data-w="${Math.round(v)}" style="${c ? 'background:' + c : ''}"></i></div>`;

  /* ---------- fill pages ---------- */
  const FAQS = [
    ['Is my resume uploaded anywhere?', 'No. The score is calculated by code running in your browser. Your text is never sent to a server, and it is gone when you close the tab.'],
    ['Is the score generated by AI?', 'No. It is a fixed set of checks with published rules, so the same text always gets the same score. The Method page lists every one.'],
    ['Which files can I use?', 'PDF, Word (.docx), plain text, Markdown and saved HTML. You can also paste text, which is the best way to check a LinkedIn profile or a portfolio.'],
    ['Will a high score get me hired?', 'No score can promise that. HustleScore reads text. It cannot judge whether your claims are true, how your document looks, or what a specific employer wants.'],
    ['Why is my skills section flagged?', 'If a skill is in your skills list but nowhere in your experience or projects, a reader cannot verify it. Either show where you used it or cut it.'],
    ['Why did my score get capped?', 'A few problems are too big to hide behind polish elsewhere, like having no numbers at all. The report tells you which cap applied and what your score would have been without it.'],
    ['Does it work for students with little experience?', 'Yes. Projects, clubs and leadership roles count the same as jobs. Put numbers on them: members, attendees, hours, rank.'],
    ['Why did my PDF come out scrambled?', 'Two-column layouts and text inside tables can read out of order. If the Line by line tab looks wrong, paste the text instead, or save a single-column version. The Parse-friendliness category flags the same problem for resume-reading software.']
  ];
  const faqHTML = l => l.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
  $('faqHome').innerHTML = faqHTML(FAQS.slice(0, 4)); $('faqAll').innerHTML = faqHTML(FAQS);
  const SAMPLE_JD = 'Software Engineer Intern. Build web features in React and TypeScript, write APIs in Python, work with Docker and AWS, and write unit tests. Collaborate with designers and mentor other interns. Experience with Kubernetes is a plus.';
  const J0 = H.jobMatch(SAMPLE, SAMPLE_JD), CT = S0.checkTotals;
  const ord = Object.keys(S0.dims).sort((a, b) => S0.weights[b] - S0.weights[a]);
  const dimRows = (keys, cls) => keys.map(k => `<div class="${cls || 'row2'}"><span>${esc(H.DIM_LABEL[k])}</span><div class="bar"><i data-w="${Math.round(S0.dims[k])}" style="background:${col(S0.dims[k])}"></i></div><b>${Math.round(S0.dims[k])}</b></div>`).join('');
  const sl = S0.lines.filter(l => l.kind === 'statement').slice(0, 3);
  $('m1').innerHTML = `<h4>Line by line <span>${S0.statements} lines</span></h4>` + sl.map(l => `<div class="ml ${l.label}"><span class="sc">${l.score}</span><div>${mark(l.text, l.flags)}${l.tip ? `<small>${esc(l.tip.split('. ')[0].replace(/\.$/, ''))}.</small>` : ''}</div></div>`).join('');
  $('m2').innerHTML = `<h4>Report <span>${CT.passed} of ${CT.total} checks passed</span></h4>` + dimRows(ord.slice(0, 7), 'row2');
  const buzz = [...new Set(S0.lines.flatMap(l => l.flags ? l.flags.buzz : []))].slice(0, 6);
  const unbF = S0.findings.find(f => f.dim === 'authenticity' && /listed skills/.test(f.title)), unb = unbF ? unbF.examples.slice(0, 5) : [], unbM = unbF ? unbF.title.match(/(\d+) of (\d+)/) : null, unbN = unbM ? unbM[1] : 0, skN = unbM ? unbM[2] : 0;
  $('m3').innerHTML = `<h4>Buzzwords found <span>${buzz.length}</span></h4><div class="tg">${buzz.map(b => `<span>${esc(b)}</span>`).join('')}</div><h4 style="margin-top:20px">Skills never used <span>${unbN} of ${skN}</span></h4><div class="tg">${unb.map(b => `<span>${esc(b)}<em>0 uses</em></span>`).join('')}</div>`;
  $('m4').innerHTML = `<h4>Job match <span>${J0.coverage}% of key terms</span></h4><div class="ck">${J0.matched.slice(0, 3).map(x => `<div class="p"><i>✓</i>${esc(x.term)}</div>`).join('')}${J0.missing.slice(0, 4).map(x => `<div class="f"><i>✕</i>${esc(x.term)}<span style="color:var(--muted);font-size:13px">missing</span></div>`).join('')}</div>`;
  const ICON = [
    '<svg width="84" height="84" viewBox="0 0 84 84" fill="none"><rect x="20" y="10" width="44" height="60" rx="6" fill="#fff" stroke="#2a1d16" stroke-width="2.2"/><path d="M30 26h24M30 36h24M30 46h14" stroke="#c8b9a2" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="58" r="12" fill="#e8642c"/><path d="M53 58l4 4 7-8" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg width="84" height="84" viewBox="0 0 84 84" fill="none"><rect x="12" y="16" width="52" height="48" rx="6" fill="#fff" stroke="#2a1d16" stroke-width="2.2"/><path d="M22 30h30M22 40h30M22 50h18" stroke="#c8b9a2" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="54" r="12" fill="#fff" stroke="#e8642c" stroke-width="3"/><path d="M67 63l9 9" stroke="#e8642c" stroke-width="4" stroke-linecap="round"/></svg>',
    '<svg width="84" height="84" viewBox="0 0 84 84" fill="none"><path d="M12 56a30 30 0 0160 0" stroke="#ebe2d1" stroke-width="9" stroke-linecap="round"/><path d="M12 56a30 30 0 0140-28" stroke="#e8642c" stroke-width="9" stroke-linecap="round"/><path d="M42 56l16-20" stroke="#2a1d16" stroke-width="3.4" stroke-linecap="round"/><circle cx="42" cy="56" r="5" fill="#2a1d16"/></svg>'
  ];
  const S3T = [['1. Resume scan', 'First we check that your text can be read at all. There is no point scoring the rest if the structure is scrambled.'], ['2. Resume analysis', 'Next come about sixty checks across thirteen categories, with every line scored on its own.'], ['3. Resume score', 'Every category has a weight for your document type, so the final number reflects what matters most and shows where to improve.']];
  $('s3').innerHTML = S3T.map(([h, p], i) => `<div class="s3c" data-rv="up" style="--i:${i}"><div class="ico">${ICON[i]}</div><h3>${h}</h3><p>${p}</p></div>`).join('');
  $('dm1').innerHTML = `<div class="m"><div class="big-n">${S0.overall}<small>/100</small></div><div class="gbar" style="margin-bottom:10px"><i style="left:${S0.overall}%;transition:none"></i></div><div class="mrow2"><b>Fix 1</b><em>${esc(S0.priorities[0].title.slice(0, 30))}…</em></div></div>`;
  $('dm2').innerHTML = `<div class="m">${dimRows(ord.slice(0, 3), 'row2').replace(/class="row2"/g, 'class="row2" style="grid-template-columns:90px 1fr 24px"')}</div>`;
  $('dm3').innerHTML = `<div class="m"><div class="big-n">${J0.coverage}<small>%</small></div><div class="tg" style="margin-top:10px">${J0.missing.slice(0, 3).map(x => `<span>${esc(x.term)}</span>`).join('')}</div></div>`;
  $('dGrid').innerHTML = DIMS.map((k, i) => `<div class="dcard" data-rv="up" style="--i:${i % 2}"><div class="no" style="background:${DCOL[i % 4]}">${i + 1}</div><h3>${esc(H.DIM_LABEL[k])}</h3><p>${DRULE[k]}</p><div class="wts">${TYPES.map(t => `<span>${DOCS[t].name} ${H.SPEC[t].weights[k]}</span>`).join('')}</div></div>`).join('');
  $('wTab').innerHTML = `<thead><tr><th>Category</th>${TYPES.map(t => `<th>${DOCS[t].name}</th>`).join('')}</tr></thead><tbody>${DIMS.map(k => `<tr><td>${esc(H.DIM_LABEL[k])}</td>${TYPES.map(t => { const w = H.SPEC[t].weights, top = Math.max(...Object.values(w)); return `<td class="${w[k] === top ? 'h1c' : ''}">${w[k]}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
  $('nChecks').textContent = CT.total + 8;
  const mock = n => n == 1 ? `<div class="mdrop">Drop a file here</div><div class="mfile"><em>PDF</em> resume_final_v7.pdf</div>`
    : n == 2 ? `<div class="mscore"><b>${S0.overall}</b><span>grade ${S0.grade}</span></div>${['impact', 'verbs', 'authenticity', 'scope'].map(k => `<div class="mrow"><span>${esc(H.DIM_LABEL[k])}</span>${bar(S0.dims[k], col(S0.dims[k]))}<b>${Math.round(S0.dims[k])}</b></div>`).join('')}`
    : `<div class="rw"><small>Fix 1</small><p>${esc(S0.priorities[0].title)}</p></div><div class="rw"><small>Fix 2</small><p>${esc(S0.priorities[1].title)}</p></div><div class="rw"><small>Fix 3</small><p>${esc(S0.priorities[2].title)}</p></div>`;
  $$('[data-m]').forEach(el => el.innerHTML = mock(+el.dataset.m));
  $$('.mc').forEach(m => m.setAttribute('data-bars', ''));


  $('hScore').innerHTML = `<h4>Your score <span>grade ${S0.grade}</span></h4><div class="big-n">${S0.overall}<small>/100</small></div><div class="gbar"><i id="hMark"></i></div>` + ['impact', 'authenticity', 'structure'].map(k => `<div class="mrow2"><b>${esc(H.DIM_LABEL[k])}</b><em>${Math.round(S0.dims[k])}/100</em></div>`).join('');

  const P0 = S0.priorities[0];
  $('hFix').innerHTML = `<h4>Fix this first <span>+${P0.gain} pts</span></h4><p>${esc(P0.title)}</p>`;

  /* ---------- bullet lab ---------- */
  const CTX = 'Maya Chen\nmaya.chen@email.com | (305) 555-0142 | Miami, FL | linkedin.com/in/mayachen | github.com/mayachen\n\nSummary\nMarketing student who runs campaigns for campus groups and writes weekly reports.\n\nExperience\nMarketing Intern, Bright Co.   Jun 2024 - Aug 2024\n- Built a weekly email report for 6 account managers, saving about 3 hours a week.\n- Ran paid social tests across 4 audiences and raised click rate from 1.1% to 1.9%.\n- Wrote 24 product posts for the company blog, reaching 12,000 readers.\n\nEducation\nUniversity of Miami, BBA Marketing   2022 - 2026\n\nSkills\nGoogle Analytics, Canva, SQL, Excel';
  function lineScore(t) { const r = H.score(CTX + '\n- ' + t.replace(/^[-•*]\s*/, ''), 'resume'); const s = r.lines.filter(l => l.kind === 'statement'); return s[s.length - 1]; }
  const chip = (txt, c) => `<span class="lchip ${c || ''}">${esc(txt)}</span>`;
  function labCard(t) {
    const l = lineScore(t), f = l.flags || {}, tags = [];
    if (f.metric) tags.push(chip('has a number', 'g')); else tags.push(chip('no number', 'r'));
    if (f.outcome) tags.push(chip('shows a result', 'g'));
    if (f.weak) tags.push(chip('weak opener: ' + f.weak, 'r'));
    (f.buzz || []).forEach(b => tags.push(chip('buzzword: ' + b, 'r')));
    (f.filler || []).filter(x => x !== f.weak).forEach(b => tags.push(chip('filler: ' + b, 'r')));
    (f.vague || []).forEach(b => tags.push(chip('vague: ' + b, 'r')));
    const words = t.trim().split(/\s+/).length;
    tags.push(chip(words + ' words', words >= 8 && words <= 28 ? 'g' : 'r'));
    return `<div class="lscore"><div class="sc ${l.label}">${l.score}</div><div><b>${l.label === 'strong' ? 'Strong line' : l.label === 'ok' ? 'Decent line' : 'Weak line'}</b><div class="gbar sm"><i style="left:${l.score}%;transition:none"></i></div></div></div><p class="lmark">${mark(l.text, l.flags)}</p><div class="lchips">${tags.join('')}</div>${l.tip ? `<p class="ltip">${esc(l.tip)}</p>` : '<p class="ltip ok">Nothing to fix here. Check that the numbers are true.</p>'}`;
  }
  const labIn = $('labIn'), labOut = $('labOut');
  const labRun = () => { const t = labIn.value.trim(); labOut.innerHTML = t.length < 4 ? '<p class="note">Your score appears here.</p>' : labCard(t); };
  labIn.addEventListener('input', labRun); labIn.value = 'Responsible for helping the team with various tasks'; labRun();
  const PAIRS = [
    ['Worked on the company website', 'Rebuilt the checkout page for a 2,000-product store, cutting abandoned carts by 18%'],
    ['Responsible for helping the team with various tasks', 'Trained 5 new volunteers and ran the weekly schedule for a 30-person food drive'],
    ['Highly motivated team player with a proven track record', 'Led a 4-person team that shipped a scheduling app to 300 students in 6 weeks'],
    ['Helped with social media', 'Grew the club Instagram from 400 to 1,900 followers by posting three reels a week'],
    ['Managed inventory', 'Counted and reordered stock for 120 items, cutting shortages from 9 a month to 2'],
    ['Did data analysis for the research lab', 'Cleaned 40,000 survey responses in Python and found a 12% gap between two groups'],
    ['Tutored students in math', 'Tutored 14 students weekly in algebra, raising the group average from a C to a B+'],
    ['Created posters for events', 'Designed 22 posters for school events that brought in about 150 attendees each']
  ];
  $('pairs').innerHTML = PAIRS.map(([b, g], i) => { const sb = lineScore(b).score, sg = lineScore(g).score; return `<button class="pair" data-i="${i}" data-rv="up" style="--i:${i % 2}"><div class="pb"><em>${sb}</em><span>${esc(b)}</span></div><div class="pa"><em>${sg}</em><span>${esc(g)}</span></div></button>`; }).join('');
  $('pairs').addEventListener('click', e => { const p = e.target.closest('.pair'); if (!p) return; labIn.value = PAIRS[p.dataset.i][1]; labRun(); scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- guides ---------- */
  const GUIDE = {
    impact: ['Readers skim for proof. A number turns a claim into something they can picture, and a result tells them the work mattered.', ['Add a count to every line you can: people, items, hours, dollars, percent.', 'Say what changed: before and after, faster, cheaper, more, fewer.', 'No exact figure? Estimate honestly and say "about".'], 'Putting a number on a duty ("managed 5 projects") but never a result.'],
    verbs: ['The first word tells a reader your part in the work. Strong verbs show you acted. Vague openers hide it.', ['Open each line with what you did: Built, Led, Cut, Launched.', 'Swap "responsible for", "helped with" and "worked on" for the real action.', 'Do not start more than two lines with the same verb.'], 'Starting with "Responsible for", which describes a job, not your work.'],
    authenticity: ['Buzzwords anyone could write do not persuade. Skills with no evidence invite doubt.', ['Delete words like "passionate", "results-driven" and "team player".', 'For every skill you list, show one line where you used it, or remove it.', 'Replace "expert" with a number: years, projects, users.'], 'A skills list of 15 tools with only two mentioned anywhere else.'],
    scope: ['Hiring managers want to know how big the work was and what you owned.', ['State scale: users, requests, budget, team size.', 'Show where you led, taught or decided something.', 'Use "end to end" only when it is true, and say what the end was.'], 'Describing your team\'s work with "we" and never saying your own part.'],
    structure: ['Readers look for the same sections in the same places. Missing ones look like gaps.', ['Use standard headings: Experience, Education, Skills.', 'Put dates on every role.', 'Explain gaps of six months or more in a short line.'], 'Creative headings like "My Journey" that readers and software skip.'],
    concision: ['Too short feels thin and too long gets skipped. Most lines read best between 8 and 28 words.', ['Cut each line to one idea.', 'Keep a resume to one page early in your career, two later.', 'Move long stories into a portfolio or cover letter.'], 'Packing three accomplishments into a single 45-word sentence.'],
    clarity: ['Clear writing is quick to scan. Passive voice, filler and vague quantities slow readers down.', ['Switch passive to active: "Was selected" becomes "Won".', 'Replace "various", "several" and "many" with the real number.', 'Drop "I" and "my" from resume bullets.'], 'Filler like "in order to" and "responsible for ensuring that".'],
    proof: ['Links let a reader check you in ten seconds. They turn claims into evidence.', ['Add your email, LinkedIn and one work link.', 'Link to a project, repo or portfolio, not a home page.', 'Name the tools you used so readers can place your skills.'], 'A portfolio link that leads to an empty or private page.'],
    consistency: ['Small mismatches look careless, and careless looks risky.', ['Pick one date format and use it everywhere.', 'Use one bullet character and one end-of-line style.', 'Use past tense for finished work and present tense for current roles.'], 'Mixing "Jun 2024", "6/24" and "June, 2024" on one page.'],
    variety: ['Repeating the same opener or word makes the page blur together.', ['List your openers and change any that repeat.', 'Vary the sentence shape, not only the first word.', 'Watch for one word used five or more times.'], 'Five bullets in a row that begin with "Managed".'],
    readability: ['Plain words get read. Dense, formal prose gets skimmed.', ['Aim for about a grade 10 reading level.', 'Swap long words for short ones when the meaning stays the same.', 'Read a line out loud. If you run out of breath, split it.'], 'Stacking abstract nouns: "facilitation of stakeholder alignment".'],
    ats: ['Resume-reading software works best with simple, single-column text.', ['Use a clear email and standard headings.', 'Avoid tables, text boxes and emoji.', 'Do not leave placeholders like "[Your Name]".'], 'A two-column template that reads out of order when parsed.'],
    focus: ['The top third of the page decides whether the rest gets read.', ['Write a short, specific summary or headline.', 'Skip "seeking a position" lines.', 'Put your strongest line in the first half.'], 'An objective statement that says what you want but not what you offer.']
  };
  $('gNav').innerHTML = DIMS.map((k, i) => `<a href="#guides" data-g="${k}">${String(i + 1).padStart(2, '0')} ${esc(H.DIM_LABEL[k])}</a>`).join('');
  $('gBody').innerHTML = DIMS.map((k, i) => { const g = GUIDE[k]; return `<article class="gart" id="g-${k}" data-rv="up"><p class="eyebrow">Guide ${i + 1} of 13</p><h2 class="h3">${esc(H.DIM_LABEL[k])}</h2><p class="why">${g[0]}</p><h4>How it is scored</h4><p>${DRULE[k]}</p><h4>How to improve it</h4><ol>${g[1].map(x => `<li>${x}</li>`).join('')}</ol><div class="mist"><b>Common mistake</b> ${g[2]}</div><div class="wts">${TYPES.map(t => `<span>${DOCS[t].name} ${H.SPEC[t].weights[k]}</span>`).join('')}</div></article>`; }).join('');
  $('gNav').addEventListener('click', e => { const a = e.target.closest('a[data-g]'); if (!a) return; e.preventDefault(); const t = $('g-' + a.dataset.g); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); });

  /* ---------- formats ---------- */
  const FMT = {
    resume: ['A one to two page summary for a specific job.', 'Short, scannable, tied to the role you want.', ['Lead with results, not duties.', 'Tailor the top third to each posting.', 'Keep it to one page until you have about ten years of experience.']],
    cv: ['A longer record, common in academia, research and medicine.', 'Complete and organized. Length is fine when each entry earns its place.', ['List publications, grants and talks in their own sections.', 'Keep entries consistent so a committee can scan them.', 'Still lead each role with what you did and what came of it.']],
    linkedin: ['A public profile that works as a first impression and a search target.', 'First person is fine. The headline and About section carry the most weight.', ['Write a headline that says what you do, not just a title.', 'Use the About section to give context a resume cannot.', 'Add featured links and a few concrete results per role.']],
    portfolio: ['A showcase of work, usually a site or page of projects.', 'Proof matters most. Every project should link to something a reader can open.', ['Give each project a one-line goal, your role and a result.', 'Link to live work and source where you can.', 'Show fewer projects, each with more detail.']]
  };
  $('fmts').innerHTML = TYPES.map((t, i) => { const sp = H.SPEC[t], top = Object.entries(sp.weights).sort((x, y) => y[1] - x[1]).slice(0, 4), f = FMT[t]; return `<article class="fcard" data-rv="up" style="--i:${i % 2}"><h2 class="h3">${DOCS[t].name}</h2><p class="why">${f[0]}</p><p>${f[1]}</p><h4>Weighted most</h4><div class="wts">${top.map(([k, w]) => `<span>${esc(H.DIM_LABEL[k])} ${w}</span>`).join('')}</div><h4>Expected sections</h4><div class="wts">${sp.need.map(x => `<span class="req">${x}</span>`).join('')}${sp.nice.map(x => `<span>${x}</span>`).join('')}</div><p class="note" style="margin-top:12px">Target length: ${sp.words[0]} to ${sp.words[1]} words.</p><h4>Tips</h4><ul>${f[2].map(x => `<li>${x}</li>`).join('')}</ul><a class="btn sm" href="#score" data-route="score" data-type="${t}">Check a ${DOCS[t].name.toLowerCase()}</a></article>`; }).join('');
  $('fmts').addEventListener('click', e => { const a = e.target.closest('a[data-type]'); if (a) pendingType = a.dataset.type; });

  /* ---------- home upload ---------- */
  let pendingType = null, pendingFile = null;


  /* ---------- menu ---------- */
  const mBtn = $('menuBtn'), mPanel = $('menuPanel');
  function openMenu() { mPanel.classList.add('open'); mPanel.removeAttribute('inert'); mPanel.setAttribute('aria-hidden', 'false'); mBtn.setAttribute('aria-expanded', 'true'); mBtn.querySelector('.mlab').textContent = 'Close'; document.body.classList.add('noscroll'); }
  function closeMenu() { if (!mPanel.classList.contains('open')) return; mPanel.classList.remove('open'); mPanel.setAttribute('inert', ''); mPanel.setAttribute('aria-hidden', 'true'); mBtn.setAttribute('aria-expanded', 'false'); mBtn.querySelector('.mlab').textContent = 'Menu'; document.body.classList.remove('noscroll'); }
  mBtn.addEventListener('click', () => mPanel.classList.contains('open') ? closeMenu() : openMenu());
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); mBtn.focus(); } });
  mPanel.addEventListener('click', e => { if (e.target.closest('a') || e.target === mPanel) closeMenu(); });

  /* ---------- scrubbed statement ---------- */
  const scrubEl = $('scrubT'); const words = scrubEl.textContent.trim().split(/\s+/);
  scrubEl.innerHTML = words.map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  const wEls = $$('.w', scrubEl);

  /* ---------- router ---------- */
  const NAMES = ['home', 'lab', 'guides', 'formats', 'how', 'method', 'faq', 'score'];
  const TITLES = { lab: 'Bullet lab | HustleScore', guides: 'Guides | HustleScore', formats: 'Formats | HustleScore', home: 'HustleScore', how: 'How it works | HustleScore', method: 'Method | HustleScore', faq: 'FAQ | HustleScore', score: 'Resume checker | HustleScore' };
  function route() {
    const h = (location.hash || '#home').slice(1).split('/')[0], name = NAMES.includes(h) ? h : 'home';
    NAMES.forEach(n => $('view-' + n).hidden = n !== name);
    $$('.mpanel nav a').forEach(a => a.classList.toggle('on', a.dataset.route === name)); closeMenu();
    if (name === 'score') { if (pendingType) { setType(pendingType); pendingType = null; } if (pendingFile) { const f = pendingFile; pendingFile = null; handleFile(f); } }
    document.title = TITLES[name];
    scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => { watch(); onScroll(); fx(); });
  }
  addEventListener('hashchange', route);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-route]'); if (!a) return;
    if (location.hash === a.getAttribute('href')) { e.preventDefault(); route(); }
  });

  /* ---------- scroll behavior ---------- */
  const prog = $('prog'), nav = $('nav');
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    nav.classList.toggle('stuck', scrollY > 8);
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

  /* ---------- depth: parallax, scroll-linked tilt, hover tilt ---------- */
  const small = () => innerWidth < 700;
  let mx = 0, my = 0, ticking = false;
  const layers = $$('[data-depth]'), pans = () => $$('.fm,[data-sc]');
  function fx() {
    ticking = false;
    const vh = innerHeight, k = small() ? 0.5 : 1;
    layers.forEach(el => { const d = +el.dataset.depth; el.style.transform = `translate3d(${0}px,${(-scrollY * d * 0.06).toFixed(1)}px,0)`; });
    const sr = scrubEl.getBoundingClientRect(), sp = Math.max(0, Math.min(1, (vh * 0.85 - sr.top) / (vh * 0.55 + sr.height)));
    const on = Math.round(sp * wEls.length * 1.05); wEls.forEach((w, i) => w.classList.toggle('on', i < on));
    if (innerWidth > 900 && innerHeight > 640) { const fs = $$('.feats .feat'); fs.forEach((f, i) => { const n = fs[i + 1]; let q = 0; if (n) { const t = n.getBoundingClientRect().top; q = Math.max(0, Math.min(1, 1 - (t - 96) / (vh * 0.62))); } f.style.setProperty('--q', q.toFixed(3)); }); }
    pans().forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return; const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)); el.style.setProperty('--p', p.toFixed(3)); });
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(fx); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  if (!reduce) { layers.forEach(l => l.style.willChange = 'transform'); }
  fx();
  const fillBars = root => $$('.bar i[data-w]', root || document).forEach(i => i.style.width = i.dataset.w + '%');
  const countUp = el => { const to = +el.textContent; if (!to || reduce) return; const t0 = performance.now(); (function f(t) { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); el.classList.add('in');
    if (el.hasAttribute('data-bars')) fillBars(el);
    if (el.id === 'hScore' || el.contains($('hScore'))) setTimeout(() => $('hMark').style.left = S0.overall + '%', 250);
    $$('[data-count]', el).forEach(countUp); if (el.hasAttribute('data-count')) countUp(el);
  }), { threshold: 0.18 });
  function watch() {
    const v = $$('.view').find(x => !x.hidden); if (!v) return;
    $$('[data-rv],[data-bars],.stat3 > div', v).forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
    initStory(v);
  }
  setTimeout(() => { $('hMark').style.left = S0.overall + '%'; $$('[data-rv]').forEach(el => el.classList.add('in')); }, 5000);
  let sio;
  function initStory(v) {
    if (v.id !== 'view-how' || sio) return;
    sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const s = e.target.dataset.s; $('stick').dataset.s = s; $$('.step').forEach(x => x.classList.toggle('on', x === e.target)); } }), { rootMargin: '-45% 0px -45% 0px' });
    $$('.step').forEach(s => sio.observe(s));
    fillBars($('stick')); $$('.inl').forEach(fillBars);
  }

  /* ---------- scorer tool ---------- */
  let type = 'resume';
  const HINTS = { resume: 'One to two pages. Numbers, verbs and credibility count most.', cv: 'Academic or long form. Education, research and publications are expected.', linkedin: 'Paste your headline, About and Experience text. First person is fine.', portfolio: 'Paste the copy from your site, with project links. Links you can click count most.' };
  function setType(t) { type = t; $$('#types .tab').forEach(b => { const on = b.dataset.type === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); $('type-hint').textContent = HINTS[t]; }
  $('types').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) setType(b.dataset.type); });
  setType('resume');
  const say = m => { $('status').textContent = m || ''; };
  async function readPdf(buf) {
    if (!window.pdfjsLib) throw new Error('PDF reader did not load');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise; let out = '';
    for (let p = 1; p <= pdf.numPages; p++) {
      const items = (await (await pdf.getPage(p)).getTextContent()).items, rows = [];
      items.forEach(it => { const y = Math.round(it.transform[5] / 3); let r = rows.find(r => r.y === y); if (!r) rows.push(r = { y, parts: [] }); r.parts.push({ x: it.transform[4], s: it.str }); });
      rows.sort((a, b) => b.y - a.y).forEach(r => { out += r.parts.sort((a, b) => a.x - b.x).map(p => p.s).join(' ').replace(/\s+/g, ' ').trim() + '\n'; });
    }
    return out;
  }
  async function readFile(f) {
    const n = f.name.toLowerCase();
    if (n.endsWith('.pdf')) return readPdf(await f.arrayBuffer());
    if (n.endsWith('.docx')) { if (!window.mammoth) throw new Error('Word reader did not load'); return (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value; }
    const t = await f.text();
    if (/\.html?$/.test(n)) { const d = new DOMParser().parseFromString(t, 'text/html'); d.querySelectorAll('script,style,nav,footer').forEach(x => x.remove()); return (d.body.textContent || '').replace(/\n{3,}/g, '\n\n'); }
    return t;
  }
  async function handleFile(f) { if (!f) return; say('Reading ' + f.name + '…'); try { $('text').value = (await readFile(f)).trim(); say('Loaded ' + f.name + '.'); run(); } catch (err) { say('Could not read that file (' + err.message + '). Paste the text instead.'); } }
  $('file').addEventListener('change', e => handleFile(e.target.files[0]));
  const drop = $('drop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => handleFile(e.dataTransfer.files[0]));

  const headline = r => r.overall >= 90 ? 'Strong. Polish the last few lines.' : r.overall >= 75 ? 'Solid, with clear gaps to close.' : r.overall >= 60 ? 'A decent base. Several lines are not pulling their weight.' : r.overall >= 45 ? 'Reads as generic. Evidence is the main gap.' : 'Mostly claims, little proof. Start with the top three fixes.';
  let last = null, base = null;
  const countTo = (el, to, from) => { if (reduce) { el.textContent = to; return; } const t0 = performance.now(); (function f(t) { const p = Math.min(1, (t - t0) / 800); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0); };
  function render(r, fromLive) {
    if (r.tooShort) { $('report').hidden = true; $('empty').hidden = false; say('That is only ' + r.wc + ' words. Add more text to get a useful score.'); last = null; return; }
    const C = 2 * Math.PI * 62, off = C * (1 - r.overall / 100), prev = last && last.type === r.type ? last : null;
    const lc = r.proofGap >= 45 ? 'hi' : r.proofGap >= 20 ? 'mid' : 'lo', lt = r.proofGap >= 45 ? 'High' : r.proofGap >= 20 ? 'Moderate' : 'Low';
    if (base === null || !prev) base = r.overall;
    const total = r.overall - base, chip = total === 0 ? '' : `<span class="pill ${total > 0 ? 'lo' : 'hi'}">${total > 0 ? '+' : ''}${total} since first score</span>`;
    const st = r.stats, ct = r.checkTotals;
    $('rHero').innerHTML = `<div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" class="trk"/><circle id="rRing" cx="75" cy="75" r="62" class="val" style="stroke:${col(r.overall)};stroke-dashoffset:${prev ? off : C}"/></svg><div class="num"><b id="rNum">${prev ? prev.overall : 0}</b><i>${r.grade} / 100</i></div></div>
      <div class="verdict"><h3>${headline(r)}</h3><p>${r.wc} words, ${r.statements} achievement lines, read as a ${r.type === 'cv' ? 'CV' : r.type}. ${ct.passed} of ${ct.total} checks passed.</p><div class="pills"><span class="pill ${lc}">Proof gap: ${lt} (${r.proofGap})</span>${chip}</div></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const ring = $('rRing'); if (ring) ring.style.strokeDashoffset = off; countTo($('rNum'), r.overall, prev ? prev.overall : 0); }));
    const facts = [[`${st.withMetric}/${st.statements}`, 'lines with a number'], [st.power, 'strong openers'], [st.weakOpeners, 'weak openers'], [st.buzz, 'buzzwords'], [st.links, 'links found'], [`~${st.pages}`, 'pages']];
    const q = f => f.examples.map(e => `<div class="quote">${esc(e)}</div>`).join('');
    const jump = f => f.lines && f.lines.length ? `<button class="tl jmp" data-l="${f.lines[0]}">See ${f.lines.length > 1 ? 'these lines' : 'the line'} →</button>` : '';
    const fix = (f, i) => `<div class="fix"><span class="n">Fix ${i + 1}</span><span class="gain">up to +${f.gain} pts</span><h4>${esc(f.title)}</h4><p>${esc(f.detail)}</p>${q(f)}${jump(f)}</div>`;
    const rest = r.findings.filter(f => !r.priorities.includes(f));
    $('pOver').innerHTML = `${r.capped ? `<p class="capnote"><b>Capped at ${r.capped.at}.</b> ${esc(r.capped.why)}. Without the cap this would score ${r.capped.raw}.</p>` : ''}
      ${r.strengths.length ? `<div class="rs"><h3>What is working</h3><div class="chips">${r.strengths.map(k => `<span class="chip">${esc(r.dimLabels[k])} ${Math.round(r.dims[k])}</span>`).join('')}</div></div>` : ''}
      <div class="facts6">${facts.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      <div class="rs"><h3>Fix these first</h3>${r.priorities.length ? r.priorities.map(fix).join('') : '<p>No major problems found.</p>'}</div>
      <div class="rs"><h3>A bullet formula</h3><div class="tpl"><code>Strong verb + what you did + how or with what + result with a number</code><br>Example: Built a Flask API serving 12,000 daily requests that cut lookup time from 900ms to 120ms.</div></div>
      ${rest.length ? `<div class="rs"><h3>Everything else (${rest.length})</h3>${rest.map(f => `<details class="f-all"><summary><span class="sev ${f.severity}">${f.severity}</span>${esc(f.title)} <em>+${f.gain}</em></summary><p>${esc(f.detail)}</p>${q(f)}${jump(f)}</details>`).join('')}</div>` : ''}`;
    $('pLines').innerHTML = `<p class="sub2">Every achievement line scored on its own, 0 to 100. <mark class="bad">Red</mark> marks phrases that cost you. <mark class="ok">Green</mark> marks numbers that help.</p><div class="lns">${linesHTML(r)}</div>`;
    const order = Object.keys(r.dims).sort((a, b) => r.weights[b] - r.weights[a]);
    $('pDeep').innerHTML = `<p class="sub2">${ct.total} checks across ${order.length} categories. Open a category to see each check.</p>` + order.map(k => { const cs = r.checks.filter(c => c.dim === k), pp = cs.filter(c => c.ok).length; return `<details class="dd"><summary><span>${esc(r.dimLabels[k])}<br><small>weight ${r.weights[k]} · ${pp}/${cs.length} checks</small></span>${bar(r.dims[k], col(r.dims[k]))}<b>${Math.round(r.dims[k])}</b></summary><p class="hlp">${esc(r.dimHelp[k])}</p><ul>${cs.map(c => `<li class="${c.ok ? 'p' : 'f'}"><i>${c.ok ? '✓' : '✕'}</i><div>${esc(c.label)}${c.detail ? ` <span>${esc(c.detail)}</span>` : ''}</div></li>`).join('')}</ul></details>`; }).join('');
    $$('#pDeep .bar i').forEach(i => i.style.width = i.dataset.w + '%');
    if ($('jd').value.trim().length > 40) runJob();
    last = r; $('report').hidden = false; $('empty').hidden = true; say('');
    if (!fromLive && innerWidth < 900) $('out').scrollIntoView({ behavior: 'smooth' });
  }
  function showPane(id) { $$('#rTabs .rtab').forEach(b => { const on = b.dataset.p === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); $$('.rpane').forEach(p => p.hidden = p.id !== id); if (id === 'pDeep') requestAnimationFrame(() => $$('#pDeep .bar i').forEach(i => i.style.width = i.dataset.w + '%')); }
  $('rTabs').addEventListener('click', e => { const b = e.target.closest('.rtab'); if (b) showPane(b.dataset.p); });
  $('report').addEventListener('click', e => { const j = e.target.closest('.jmp'); if (!j) return; showPane('pLines'); const el = $('ln' + j.dataset.l); if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } });
  function runJob() {
    const jd = $('jd').value.trim(); if (jd.length < 40) { $('jdOut').innerHTML = ''; return; }
    const m = H.jobMatch($('text').value, jd), c = m.coverage >= 70 ? '#1f8a5b' : m.coverage >= 45 ? '#c98a0b' : '#d9482b';
    const chips = (arr, cls) => arr.length ? arr.map(x => `<span class="kw ${cls}">${esc(x.term)}</span>`).join('') : '<em class="none">None</em>';
    $('jdOut').innerHTML = `<div class="cov"><b style="color:${c}">${m.coverage}%</b><span>of the posting's key terms appear in your text</span></div><h4 class="kh">Missing</h4><div class="kws">${chips(m.missing, 'miss')}</div><h4 class="kh">Matched</h4><div class="kws">${chips(m.matched, 'hit')}</div>`;
  }
  let jt; $('jd').addEventListener('input', () => { clearTimeout(jt); jt = setTimeout(runJob, 350); });
  let lt2; $('text').addEventListener('input', () => { clearTimeout(lt2); if (!last) return; lt2 = setTimeout(() => render(H.score($('text').value, type), true), 450); });
  $('copyRep').addEventListener('click', async () => {
    if (!last) return; const r = last, t = [`HustleScore: ${r.overall}/100 (${r.grade}) as a ${r.type}`, `Proof gap: ${r.proofGap}`, `${r.checkTotals.passed} of ${r.checkTotals.total} checks passed`, '', 'Fix first:', ...r.priorities.map((f, i) => `${i + 1}. ${f.title} (up to +${f.gain} pts)\n   ${f.detail}`), '', 'Categories:', ...Object.keys(r.dims).map(k => `- ${r.dimLabels[k]}: ${Math.round(r.dims[k])}`)].join('\n');
    try { await navigator.clipboard.writeText(t); $('copyRep').textContent = 'Copied'; } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); $('copyRep').textContent = 'Copied'; } catch (_) { $('copyRep').textContent = 'Copy failed'; } ta.remove(); }
    setTimeout(() => $('copyRep').textContent = 'Copy report', 1800);
  });
  function run() { last = null; base = null; render(H.score($('text').value, type)); showPane('pOver'); }
  $('go').addEventListener('click', run);
  $('sample').addEventListener('click', () => { $('text').value = SAMPLE; setType('resume'); run(); });
  $('clear').addEventListener('click', () => { $('text').value = ''; last = null; base = null; $('report').hidden = true; $('empty').hidden = false; $('file').value = ''; say(''); });

  route();
})();
