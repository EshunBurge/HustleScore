/* HustleScore engine v2. Pure functions, runs in browser or node. No network, no randomness. */
(function (root) {
  // ---------- vocab ----------
  const POWER = `led lead built build launched launch shipped ship designed design developed develop created create founded found owned own scaled scale reduced reduce increased increase improved improve grew grow drove drive delivered deliver architected architect engineered engineer automated automate negotiated negotiate won win earned earn secured secure mentored mentor spearheaded spearhead directed direct initiated initiate pioneered pioneer generated generate saved save cut raised raise streamlined streamline resolved resolve introduced introduce rebuilt rebuild redesigned redesign prototyped prototype deployed deploy optimized optimize migrated migrate refactored refactor implemented implement established establish founded expanded expand boosted boost accelerated accelerate championed champion discovered discover validated validate modeled model forecasted forecast recruited recruit sold sell closed close doubled tripled halved published publish authored author invented invent programmed program wrote write taught teach awarded qualified qualify transformed transform unified unify consolidated consolidate`.split(/\s+/);
  const OKV = `managed manage coordinated coordinate organized organize conducted conduct analyzed analyze researched research evaluated evaluate tested test presented present trained train produced produce executed execute completed complete achieved achieve captured capture advised advise curated curate composed compose performed perform competed compete maintained maintain prepared prepare collaborated collaborate supported support reviewed review monitored monitor tracked track updated update ran run oversaw oversee planned plan proposed propose documented document facilitated facilitate hosted host led`.split(/\s+/);
  const POWER_SET = new Set(POWER), OK_SET = new Set(OKV);
  const IRREG = { led: 'lead', built: 'build', ran: 'run', grew: 'grow', drove: 'drive', wrote: 'write', won: 'win', taught: 'teach', sold: 'sell', cut: 'cut', oversaw: 'oversee', spent: 'spend', made: 'make', held: 'hold', began: 'begin', brought: 'bring', gave: 'give', took: 'take', chose: 'choose', put: 'put', set: 'set', met: 'meet' };
  const WEAK = ['responsible for', 'helped', 'help ', 'worked on', 'worked with', 'worked as', 'assisted', 'assist ', 'involved in', 'duties included', 'participated in', 'tasked with', 'contributed to', 'handled', 'was part of', 'in charge of', 'exposed to', 'was responsible', 'am responsible', 'attended', 'dealt with', 'helping', 'responsible'];
  const BUZZ_HI = ['team player', 'hard-working', 'hardworking', 'hard working', 'self-starter', 'self starter', 'go-getter', 'results-driven', 'results-oriented', 'detail-oriented', 'detail oriented', 'passionate', 'dynamic', 'synergy', 'guru', 'ninja', 'rockstar', 'rock star', 'wizard', 'world-class', 'visionary', 'thought leader', 'out-of-the-box', 'think outside the box', 'proven track record', 'highly motivated', 'people person', 'jack of all trades', 'best-in-class', 'game-changer', 'game changer', 'disruptive', 'cutting-edge', 'bleeding edge', 'go above and beyond', 'fast-paced environment', 'strong work ethic', 'excellent communication skills', 'excellent communicator'];
  const BUZZ_MID = ['motivated', 'innovative', 'seasoned', 'dedicated', 'leverage', 'leveraged', 'strategic thinker', 'fast learner', 'quick learner', 'extensive experience', 'expert in', 'driven', 'enthusiastic', 'creative thinker', 'problem solver', 'problem-solver', 'entrepreneurial mindset', 'skilled in', 'adept', 'proficient in'];
  const FILLER = ['in order to', 'a variety of', 'various', 'etc', 'utilized', 'utilize', 'a number of', 'on a daily basis', 'very', 'really', 'successfully', 'effectively', 'duties included', 'at the same time', 'due to the fact that', 'responsible for'];
  const VAGUE = ['several', 'many', 'numerous', 'multiple', 'some', 'things', 'stuff', 'various', 'a lot of', 'lots of', 'a few', 'different', 'general', 'miscellaneous', 'etc'];
  const SUPERL = /\b(expert|extensive|vast|world-?class|leading|top|best|exceptional|unparalleled|mastery|master of|outstanding|extraordinary|superior)\b/i;
  const TECH = /\b(python|java|javascript|typescript|react|node(?:\.js)?|sql|aws|gcp|azure|docker|kubernetes|git|github|figma|excel|tableau|swift|kotlin|c\+\+|c#|rust|golang|html|css|tensorflow|pytorch|django|flask|next\.?js|vue|angular|photoshop|illustrator|premiere|salesforce|hubspot|jira|linux|mongodb|postgres(?:ql)?|firebase|unity|arduino|matlab|scikit-learn|pandas|numpy|redis|graphql|terraform|spark|kafka|power ?bi|looker|notion|slack|canva|wordpress|shopify|stripe|twilio|openai|llm|api|rest|ci\/cd|agile|scrum|seo|crm)\b/gi;
  const ALIASES = { js: 'javascript', ts: 'typescript', reactjs: 'react', 'react.js': 'react', nodejs: 'node', 'node.js': 'node', postgres: 'postgresql', k8s: 'kubernetes', ml: 'machine learning', ai: 'artificial intelligence', golang: 'go', gh: 'github', 'c++': 'cpp', 'c#': 'csharp', powerbi: 'power bi', 'next.js': 'nextjs', nextjs: 'nextjs', tf: 'tensorflow' };
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const MON_RX = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
  const RANGE_RX = new RegExp(`(?:(${MON_RX})\\s+)?((?:19|20)\\d{2})\\s*(?:–|—|-|to|until)\\s*(present|current|now|ongoing|(?:(${MON_RX})\\s+)?(?:19|20)\\d{2})`, 'i');

  const SECTION_RX = {
    summary: /^(professional )?(summary|profile|about( me)?|objective|bio|headline)$/i,
    experience: /^(work |professional |relevant |industry |research |internship |leadership )?(experience|employment|work history|history|internships?)$/i,
    education: /^(education|academics|academic background)$/i,
    skills: /^(technical |core |key )?(skills|technologies|tech stack|competencies|tools|skills & tools|skills and tools|skills & interests|languages)$/i,
    projects: /^(selected |featured |personal |side |recent )?(projects|work|case studies|portfolio|my work)$/i,
    awards: /^(awards|honors|honours|achievements|accomplishments|recognition|honors & awards|awards and honors|certifications?)$/i,
    publications: /^(publications|papers|presentations|research|talks)$/i,
    leadership: /^(leadership|activities|extracurriculars?|volunteer(ing)?|involvement|community|clubs?)$/i,
    contact: /^(contact|get in touch|reach me|contact me|let'?s talk|connect)$/i,
  };
  const SPEC = {
    resume: { need: ['experience', 'education', 'skills'], nice: ['summary', 'projects', 'awards', 'leadership'], words: [300, 750], weights: { impact: 18, verbs: 11, authenticity: 12, structure: 8, concision: 8, clarity: 6, proof: 6, consistency: 5, scope: 8, variety: 4, readability: 3, ats: 6, focus: 5 }, verbTarget: 0.78 },
    cv: { need: ['education', 'experience', 'skills'], nice: ['publications', 'awards', 'projects', 'leadership'], words: [600, 2800], weights: { impact: 12, verbs: 7, authenticity: 12, structure: 14, concision: 7, clarity: 6, proof: 10, consistency: 8, scope: 6, variety: 3, readability: 4, ats: 6, focus: 5 }, verbTarget: 0.7 },
    linkedin: { need: ['summary', 'experience', 'skills'], nice: ['education', 'awards', 'projects'], words: [250, 1000], weights: { impact: 14, verbs: 5, authenticity: 18, structure: 9, concision: 6, clarity: 7, proof: 10, consistency: 5, scope: 8, variety: 4, readability: 5, ats: 3, focus: 6 }, verbTarget: 0.5, firstPerson: true },
    portfolio: { need: ['projects', 'summary', 'contact'], nice: ['skills', 'experience', 'awards'], words: [200, 1300], weights: { impact: 13, verbs: 4, authenticity: 13, structure: 9, concision: 6, clarity: 8, proof: 18, consistency: 4, scope: 7, variety: 4, readability: 6, ats: 3, focus: 5 }, verbTarget: 0.45, firstPerson: true },
  };
  const DIM_LABEL = { impact: 'Impact and numbers', verbs: 'Action and ownership', authenticity: 'Credibility', scope: 'Ownership and scale', variety: 'Variety', readability: 'Readability', ats: 'Parse-friendliness', focus: 'First impression', structure: 'Structure', concision: 'Length and density', clarity: 'Clarity', proof: 'Proof and links', consistency: 'Consistency' };
  const DIM_HELP = { impact: 'How many of your lines show scale or a result, in numbers.', verbs: 'Whether your lines open with what you did, and whether the openers vary.', authenticity: 'Buzzwords, claims with no evidence, and skills you never used.', scope: 'Whether lines show how big the work was, who you led, and what you owned.', variety: 'Different openers and vocabulary, with no word doing all the work.', readability: 'Reading level and jargon density, checked the way a skimmer reads.', ats: 'Whether software that reads resumes can pull out your contact details, headings and dates.', focus: 'The top of the page: summary, headline, and whether your best line comes first.', structure: 'Expected sections, dates, and gaps in your timeline.', concision: 'Document length and how long each line runs.', clarity: 'Passive voice, filler, and vague words.', proof: 'Contact details, links and named tools a reader can verify.', consistency: 'Dates, bullets, tense and punctuation used the same way throughout.' };

  const clamp = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));
  const words = s => (s.match(/[A-Za-z0-9'’+#.\-/%$]+/g) || []);
  const BULLET = /^\s*([•\-–—*·▪◦►●○■▶>]|\d+[.)])\s+/;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRx = (t, flags = 'i') => new RegExp(`(^|[^a-z0-9])${esc(t.trim())}(?![a-z0-9])`, flags);

  function stemVerb(w) { w = w.toLowerCase().replace(/[^a-z]/g, ''); return IRREG[w] || w; }
  function verbClass(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 'none';
    const cands = [w, IRREG[w], w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/ied$/, 'y'), w.replace(/(.)\1ed$/, '$1'), w.replace(/(.)\1ing$/, '$1')].filter(c => c && c.length > 2);
    for (const c of cands) if (POWER_SET.has(c)) return 'power';
    for (const c of cands) if (OK_SET.has(c)) return 'ok';
    if (/^[a-z]{3,}ed$/.test(w) && !/^(need|speed|embed|seed|feed|bleed|breed|proceed|succeed|exceed|indeed|hundred|red|bed|shed|sled|wed)$/.test(w)) return 'ok';
    return 'none';
  }
  const isPast = w => /ed$/i.test(w) || ['led', 'built', 'ran', 'grew', 'drove', 'wrote', 'won', 'taught', 'sold', 'cut', 'spent', 'made', 'oversaw', 'held', 'began', 'brought', 'gave', 'took'].includes(w.toLowerCase());

  // ---------- parsing ----------
  function monthIndex(y, m, fallback) { const mi = m ? MONTHS.indexOf(m.toLowerCase().slice(0, 3)) : -1; return +y * 12 + (mi >= 0 ? mi : fallback); }
  function parseRange(t) {
    const m = t.match(RANGE_RX); if (!m) return null;
    const start = monthIndex(m[2], m[1], 0);
    let end;
    if (/^(present|current|now|ongoing)$/i.test(m[3])) { end = null; }
    else { const y = (m[3].match(/(?:19|20)\d{2}/) || [])[0]; end = monthIndex(y, m[4], 11); }
    return { start, end, present: end === null };
  }
  function parse(text) {
    const raw = text.replace(/\r/g, '').replace(/ /g, ' ').split('\n').map(l => l.replace(/\s+$/, ''));
    const lines = []; let section = 'top', cur = null;
    const flush = () => { cur = null; };
    raw.forEach((line, i) => {
      const t = line.trim();
      if (!t) { flush(); return; }
      const head = t.replace(/[:：]\s*$/, '').replace(/^#+\s*/, '').trim();
      if (words(head).length <= 4 && !BULLET.test(line)) {
        const hit = Object.entries(SECTION_RX).find(([, rx]) => rx.test(head));
        if (hit) { section = hit[0]; flush(); lines.push({ text: t, section, kind: 'header' }); return; }
      }
      const isBullet = BULLET.test(line), clean = t.replace(BULLET, '').trim();
      const nonProse = ['skills', 'education', 'contact', 'top'].includes(section);
      if (nonProse && !isBullet) { flush(); lines.push({ text: t, section, kind: 'meta' }); return; }
      const range = parseRange(clean);
      if (!isBullet && range && words(clean).length < 16) { flush(); lines.push({ text: t, section, kind: 'meta', range }); return; }
      if (!isBullet && cur && (/^[a-z(]/.test(clean) || /([,;]|\b(and|or|with|of|to|the|a|an|in|for|by|from|on))$/i.test(cur.text))) { cur.text += ' ' + clean; return; }
      if (isBullet && cur && cur.bullet && !/[.!?]$/.test(cur.text) && /^[a-z]/.test(clean)) { cur.text += ' ' + clean; return; }
      if (!isBullet && words(clean).length < 6) { flush(); lines.push({ text: t, section, kind: 'meta' }); return; }
      if (!isBullet && /\|/.test(clean) && words(clean).length < 14) { flush(); lines.push({ text: t, section, kind: 'meta' }); return; }
      const ln = { text: clean, section, kind: 'statement', bullet: isBullet };
      lines.push(ln); cur = ln;
    });
    // expand unbulleted prose paragraphs into sentences
    const out = [];
    lines.forEach(l => {
      if (l.kind === 'statement' && !l.bullet && /[.!?]\s+[A-Z]/.test(l.text)) {
        l.text.split(/(?<=[.!?])\s+(?=[A-Z])/).forEach(s => { if (words(s).length >= 4) out.push({ ...l, text: s.trim() }); });
      } else out.push(l);
    });
    return out;
  }

  // ---------- statement analysis ----------
  const MONEY = /[$€£]\s?\d|\b\d[\d,.]*\s?(k|m|b|mm|million|billion|thousand|usd|dollars)\b/i;
  const PCT = /\d+(\.\d+)?\s?%|\bpercent\b/i;
  const MULT = /\b\d+(\.\d+)?\s?x\b|\b(double[ds]?|tripl(e|ed)|halved|quadrupled)\b/i;
  const TIME = /\b\d+(\.\d+)?\s?(ms|seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?)\b/i;
  const CHANGE = /\b(cut|reduc\w*|sav(e|ed|ing|ings)|faster|improv\w*|increas\w*|grew|grow\w*|boost\w*|lift\w*|decreas\w*|lower\w*|rais\w*|won|earn\w*|top|from .{1,30} to|ahead of|exceed\w*)\b/i;
  function stripDates(s) { return s.replace(/\b(19|20)\d{2}\b/g, ' ').replace(new RegExp(MON_RX + '\\s*\\d{0,4}', 'gi'), ' ').replace(/\b(grade|gpa)\s*[:\-]?\s*\d(\.\d+)?/gi, ' '); }
  function metricInfo(s) {
    const t = stripDates(s);
    const kinds = [];
    if (MONEY.test(t)) kinds.push('money'); if (PCT.test(t)) kinds.push('percent'); if (MULT.test(t)) kinds.push('multiple'); if (TIME.test(t)) kinds.push('time');
    const hasNum = /\d/.test(t) || /\b(dozens|hundreds|thousands|millions)\b/i.test(t);
    if (hasNum && !kinds.length) kinds.push('count');
    const outcome = kinds.some(k => ['money', 'percent', 'multiple'].includes(k)) || (hasNum && CHANGE.test(t)) || /\b(rank(ed)?|place[ds]?|finalist|winner|1st|2nd|3rd|first place|second place|third place)\b/i.test(t) && hasNum;
    return { has: hasNum, kinds, outcome };
  }
  function analyze(st, spec) {
    const text = st.text, core = text.replace(/^(I'm|I am|I've|I have|I|We)\s+(also\s+|have\s+|am\s+)?/i, ''), lower = core.toLowerCase(), first = (core.match(/[A-Za-z']+/) || [''])[0];
    const weakHit = WEAK.find(w => lower.startsWith(w) || lower.startsWith('was ' + w));
    const vc = weakHit ? 'weak' : verbClass(first);
    const m = metricInfo(text);
    const techHits = new Set((text.match(TECH) || []).map(x => x.toLowerCase()));
    const proper = (text.slice(first.length).match(/(?<![.!?]\s)\b[A-Z][a-zA-Z0-9+#]{2,}\b/g) || []).filter(w => !MONTHS.includes(w.toLowerCase().slice(0, 3)) || w.length > 4 && false);
    const specifics = techHits.size + Math.min(2, proper.length);
    const buzzHi = BUZZ_HI.filter(b => wordRx(b).test(lower)), buzzMid = BUZZ_MID.filter(b => wordRx(b).test(lower));
    const filler = FILLER.filter(f => wordRx(f).test(lower));
    const vague = VAGUE.filter(v => wordRx(v).test(lower));
    const passive = /\b(was|were|been|being)\s+(\w+ed|\w+en|built|made|given|chosen|selected|assigned|tasked)\b/i.test(text);
    const n = words(text).length;
    const hasResultClause = /\b(resulting in|result(ed)? in|which (led|reduced|increased|saved|cut|improved)|so that|leading to|enabling|allowing|to (reduce|increase|improve|cut|save|boost))\b/i.test(text);
    // statement score 0-100
    let sc = { power: 30, ok: 21, none: 8, weak: 0 }[vc];
    sc += m.outcome ? 32 : m.has ? 20 : 0;
    sc += Math.min(18, specifics * 7);
    sc += hasResultClause ? 8 : 0;
    sc += n >= 9 && n <= 28 ? 12 : n >= 6 && n <= 34 ? 6 : 0;
    sc -= buzzHi.length * 18 + buzzMid.length * 8 + filler.length * 5 + (passive ? 10 : 0) + vague.length * 4;
    sc = clamp(Math.round(sc));
    const label = sc >= 70 ? 'strong' : sc >= 45 ? 'ok' : 'weak';
    return { vc, first, metric: m, specifics, buzzHi, buzzMid, filler, vague, passive, n, hasResultClause, score: sc, label, weakPhrase: weakHit ? weakHit.trim() : null };
  }

  const NUM_PROMPTS = [
    [/\b(website|site|app|dashboard|tool|platform|product|feature|api|system|software|portal)\b/i, 'How many people used it, or how much faster or cheaper did it make things?'],
    [/\b(team|mentor|intern|train|tutor|coach|lead|club|committee|volunteer)\b/i, 'How many people did you work with, lead or teach?'],
    [/\b(sale|revenue|client|customer|donor|fundrais|budget|cost|grant)\b/i, 'How many dollars, customers or accounts?'],
    [/\b(process|report|workflow|automat|pipeline|schedul|document|manual)\b/i, 'How much time did it save, per week or per run?'],
    [/\b(event|campaign|post|social|content|newsletter|video|outreach|market)\b/i, 'How many people did it reach, sign up or engage?'],
    [/\b(research|experiment|study|analy|data|model|survey|paper|test)\b/i, 'How big was the dataset, sample or improvement in accuracy?'],
    [/\b(compet|award|hackathon|contest|conference|tournament|scholar)\b/i, 'What was your rank and how many teams or people competed?']
  ];
  const VERB_SUGGEST = { 'responsible for': 'Led, Owned, Ran', helped: 'Built, Improved, Supported (say how)', 'helping': 'Built, Enabled', 'worked on': 'Built, Designed, Shipped', 'worked with': 'Partnered with, Co-built', assisted: 'Built, Supported (say how)', 'participated in': 'Presented, Organized, Shipped', 'involved in': 'Led, Built', 'contributed to': 'Built, Shipped', handled: 'Managed, Resolved, Owned' };
  function tipFor(st, a) {
    const tips = [];
    if (a.weakPhrase) { const key = Object.keys(VERB_SUGGEST).find(k => a.weakPhrase.startsWith(k.trim())); tips.push(`Open with the verb that names your part${key ? `: try ${VERB_SUGGEST[key]}` : ''}.`); }
    else if (a.vc === 'none' && st.bullet) tips.push('Start with a verb for what you did (built, led, cut, launched).');
    if (!a.metric.has && st.section !== 'summary') { const p = NUM_PROMPTS.find(([rx]) => rx.test(st.text)); tips.push(p ? p[1] : 'Add a number: how many, how much, how fast or how often?'); }
    else if (!a.metric.outcome) tips.push('You have a number for scale. Add the result: what changed because of it?');
    if (a.buzzHi.length || a.buzzMid.length) tips.push(`Cut "${(a.buzzHi[0] || a.buzzMid[0])}" and show it with a result.`);
    if (a.passive) tips.push('Rewrite so you are the one acting.');
    if (a.n > 34) tips.push('Split this into two lines.');
    if (a.n < 6 && st.bullet) tips.push('Too short to show scope. Say what, how, and what changed.');
    return tips.slice(0, 2).join(' ');
  }

  // ---------- main score ----------
  function score(text, type) {
    type = SPEC[type] ? type : 'resume';
    const spec = SPEC[type];
    const lines = parse(text);
    const wc = words(text).length;
    const findings = [], dims = {}, checks = [];
    const chk = (dim, ok, label, detail) => checks.push({ dim, ok: !!ok, label, detail: detail || '' });
    const add = (dim, severity, title, detail, examples, lineIdx) => findings.push({ dim, severity, title, detail, examples: (examples || []).slice(0, 4), lines: lineIdx || [] });
    const short = s => s.length > 140 ? s.slice(0, 137) + '…' : s;
    if (wc < 40) return { type, tooShort: true, wc, overall: 0, grade: '-', dims: {}, findings: [], priorities: [], lines: [] };

    // analyze statements
    const S = [];
    lines.forEach((l, idx) => { if (l.kind === 'statement') { l.a = analyze(l, spec); l.tip = tipFor(l, l.a); l.idx = idx; l.score = l.a.score; l.label = l.a.label; S.push(l); } });
    const n = Math.max(1, S.length);

    // 1. impact
    const withM = S.filter(s => s.a.metric.has), withO = S.filter(s => s.a.metric.outcome);
    const shareAny = withM.length / n, shareOut = withO.length / n;
    dims.impact = S.length ? clamp((0.6 * clamp(shareAny / 0.55, 0, 1) + 0.4 * clamp(shareOut / 0.3, 0, 1)) * 100) : 25;
    if (!S.length) add('impact', 'high', 'No achievement statements found', 'HustleScore looks for bullets or sentences that describe what you did. Put each accomplishment on its own line.', []);
    else {
      if (shareAny < 0.55) { const bare = S.filter(s => !s.a.metric.has).sort((a, b) => b.a.n - a.a.n); add('impact', shareAny < 0.2 ? 'high' : 'med', `Only ${withM.length} of ${S.length} lines include a number`, 'Aim for about half. Add scale (users, dollars, hours), change (up 30%, 4 days to 1), or rank (2nd of 40 teams). If you do not have exact data, estimate honestly and say "about".', bare.map(s => short(s.text)), bare.map(s => s.idx)); }
      if (withM.length && shareOut < 0.25) { const scaleOnly = withM.filter(s => !s.a.metric.outcome); add('impact', 'med', 'Numbers show scale, but few show a result', 'A count of things tells a reader how big it was. A percent, dollar figure or before-and-after tells them it worked. Aim to have a result in at least a quarter of your lines.', scaleOnly.map(s => short(s.text)), scaleOnly.map(s => s.idx)); }
    }

    // 2. verbs
    const ptsMap = { power: 1, ok: 0.7, none: 0.25, weak: 0 };
    const vpts = S.reduce((a, s) => a + ptsMap[s.a.vc], 0) / n;
    const openers = {}; S.forEach(s => { if (s.a.vc !== 'none' && s.bullet) { const k = stemVerb(s.a.first); openers[k] = (openers[k] || 0) + 1; } });
    const repeats = Object.entries(openers).filter(([, c]) => c >= 3);
    const repPen = Math.min(20, repeats.reduce((a, [, c]) => a + (c - 2) * 6, 0));
    dims.verbs = S.length ? clamp((vpts / spec.verbTarget) * 100 - repPen) : 35;
    const weakLines = S.filter(s => s.a.vc === 'weak'), noVerb = S.filter(s => s.a.vc === 'none' && s.bullet);
    if (weakLines.length) add('verbs', weakLines.length / n > 0.2 ? 'high' : 'med', `${weakLines.length} line${weakLines.length > 1 ? 's' : ''} open with a passive or vague phrase`, 'Phrases like "responsible for" and "helped" hide what you did. Start with the verb that names your part: led, built, designed, shipped.', weakLines.map(s => short(s.text)), weakLines.map(s => s.idx));
    if (noVerb.length >= 2 && S.length >= 4) add('verbs', 'low', `${noVerb.length} bullets do not open with an action verb`, 'Use the pattern: strong verb + what + how + result. Example: "Built a recipe API in Flask that cut lookup time from 900ms to 120ms."', noVerb.map(s => short(s.text)), noVerb.map(s => s.idx));
    if (repeats.length) add('verbs', 'low', `Repeated openers: ${repeats.map(([v, c]) => `"${v}" x${c}`).join(', ')}`, 'Starting many lines with the same verb reads as copy-paste. Vary them: built, launched, cut, trained, won.', [], S.filter(s => repeats.some(([v]) => stemVerb(s.a.first) === v)).map(s => s.idx));

    // 3. authenticity
    const lower = text.toLowerCase();
    const hiCount = BUZZ_HI.reduce((c, b) => c + (lower.match(new RegExp(`(^|[^a-z0-9])${esc(b)}(?![a-z0-9])`, 'g')) || []).length, 0);
    const lowerNoHi = BUZZ_HI.reduce((t, b) => t.split(b).join(' '), lower);
    const midCount = BUZZ_MID.reduce((c, b) => c + (lowerNoHi.match(new RegExp(`(^|[^a-z0-9])${esc(b)}(?![a-z0-9])`, 'g')) || []).length, 0);
    const buzzScore = hiCount + midCount * 0.5, per100 = (buzzScore / wc) * 100;
    let auth = 100 - Math.min(50, per100 * 16);
    const buzzed = [...new Set([...BUZZ_HI, ...BUZZ_MID].filter(b => wordRx(b).test(lower)))];
    if (buzzed.length) add('authenticity', hiCount >= 3 ? 'high' : 'med', `${hiCount + midCount} buzzword${hiCount + midCount > 1 ? 's' : ''} that anyone could write`, 'Claims like these cost nothing, so readers skip them. Delete them and let a result carry the point.', buzzed.map(b => `"${b}"`), lines.map((l, i) => l.kind !== 'header' && buzzed.some(b => wordRx(b).test(l.text.toLowerCase())) ? i : -1).filter(i => i >= 0));
    // skills backed by evidence (with aliases)
    const skillLines = lines.filter(l => l.section === 'skills' && l.kind !== 'header').map(l => l.text.replace(/^[^:]{1,30}:\s*/, ''));
    const skillTokens = [...new Set(skillLines.join(',').split(/[,|•;·]+|\s{2,}|\s\/\s/).map(s => s.trim().replace(/\.$/, '')).filter(s => s.length > 1 && s.length < 28 && words(s).length <= 3))];
    const body = lines.filter(l => l.section !== 'skills' && l.kind !== 'header').map(l => l.text.toLowerCase()).join('\n');
    let skillRatio = null;
    if (skillTokens.length >= 4) {
      const present = s => { const k = s.toLowerCase(); const alts = [k, ALIASES[k], ...Object.entries(ALIASES).filter(([, v]) => v === k).map(([a]) => a)].filter(Boolean); return alts.some(a => wordRx(a).test(body)); };
      const backed = skillTokens.filter(present), unbacked = skillTokens.filter(s => !backed.includes(s));
      skillRatio = backed.length / skillTokens.length;
      auth -= (1 - Math.max(skillRatio, 0.3)) * 42;
      if (skillRatio < 0.5) add('authenticity', skillRatio < 0.3 ? 'high' : 'med', `${unbacked.length} of ${skillTokens.length} listed skills never appear in your experience`, 'A skill with no project or job attached reads as a claim with nothing behind it. Either show where you used it, or cut it from the list.', unbacked, lines.map((l, i) => l.section === 'skills' && l.kind !== 'header' ? i : -1).filter(i => i >= 0));
    }
    const superl = S.filter(s => SUPERL.test(s.text) && !s.a.metric.has);
    if (superl.length) { auth -= Math.min(15, superl.length * 5); add('authenticity', 'med', 'Big claims with no evidence next to them', 'Words like "expert" or "exceptional" need a number, award or named result in the same line.', superl.map(s => short(s.text)), superl.map(s => s.idx)); }
    const specShare = S.filter(s => s.a.specifics > 0).length / n;
    if (S.length >= 4 && specShare < 0.35) { auth -= Math.min(12, (0.35 - specShare) * 40); add('authenticity', 'low', 'Few lines name a tool, product or proper noun', 'Specifics are hard to fake. Name the stack, the tool, the client type or the program so a reader can picture the work.', [], []); }
    dims.authenticity = clamp(auth);

    // 4. structure
    const present = new Set(lines.filter(l => l.kind === 'header').map(l => l.section));
    const hasEmail = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
    if (hasEmail || /\b(contact|email)\b/i.test(text)) present.add('contact');
    const needHit = spec.need.filter(s => present.has(s)), niceHit = spec.nice.filter(s => present.has(s));
    let structure = (needHit.length / spec.need.length) * 70 + Math.min(15, niceHit.length * 7);
    const missing = spec.need.filter(s => !present.has(s));
    if (missing.length) add('structure', missing.length > 1 ? 'high' : 'med', `Missing section${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`, 'Use plain, standard headings (Experience, Education, Skills, Projects) so people and applicant-tracking software can find them. If you pasted from a PDF, check that the headings came through.', []);
    // dates and gaps
    const roles = lines.filter(l => l.range && (l.section === 'experience' || l.section === 'leadership' || l.section === 'projects' || l.section === 'top'));
    const rangeAny = lines.filter(l => l.range);
    const expRoles = lines.filter(l => l.range && l.section === 'experience').map(l => l.range).sort((a, b) => a.start - b.start);
    let gaps = [];
    if (expRoles.length >= 2) {
      let maxEnd = expRoles[0].end === null ? Infinity : expRoles[0].end;
      for (let i = 1; i < expRoles.length; i++) { const r = expRoles[i]; const gap = r.start - maxEnd - 1; if (gap >= 6 && isFinite(maxEnd)) gaps.push({ months: gap, from: Math.floor(maxEnd / 12), to: Math.floor(r.start / 12) }); maxEnd = Math.max(maxEnd, r.end === null ? Infinity : r.end); }
    }
    if (present.has('experience') && !rangeAny.length) { structure -= 12; add('structure', 'med', 'No dates found on your experience', 'Readers look for when and how long. Add a date range to each role, such as "Jun 2024 - Aug 2024".', []); }
    if (gaps.length) { structure -= Math.min(10, gaps.length * 5); add('structure', 'low', `${gaps.length} gap${gaps.length > 1 ? 's' : ''} of 6+ months in your timeline`, 'Gaps are normal, but unexplained ones invite questions. A one-line note (school, project, caregiving, travel) closes the question.', gaps.map(g => `About ${g.months} months between ${g.from} and ${g.to}`), []);}
    dims.structure = clamp(structure + 15 * (rangeAny.length || !present.has('experience') ? 1 : 0));

    // 5. concision
    const [lo, hi] = spec.words;
    const wcScore = wc >= lo && wc <= hi ? 100 : wc < lo ? (wc / lo) * 100 : clamp(100 - ((wc - hi) / hi) * 100);
    const lens = S.map(s => s.a.n);
    const okLen = lens.filter(l => l >= 8 && l <= 28).length;
    dims.concision = clamp(wcScore * 0.5 + (lens.length ? (okLen / lens.length) * 100 : 60) * 0.5);
    if (wc < lo) add('concision', 'med', `Only ${wc} words, below the usual ${lo}+ for a ${type === 'cv' ? 'CV' : type}`, 'There is not enough here to judge. Add detail to your strongest two or three projects or roles rather than padding everything.', []);
    if (wc > hi) add('concision', 'med', `${wc} words, above the usual ${hi} for a ${type === 'cv' ? 'CV' : type}`, 'Cut the oldest or least relevant material first. Recruiters give a resume under 30 seconds.', []);
    const longOnes = S.filter(s => s.a.n > 34);
    if (longOnes.length) add('concision', 'low', `${longOnes.length} line${longOnes.length > 1 ? 's are' : ' is'} over 34 words`, 'Split into two lines or cut the setup. One idea per line.', longOnes.map(s => short(s.text)), longOnes.map(s => s.idx));
    const tiny = S.filter(s => s.bullet && s.a.n < 6);
    if (tiny.length > 2) add('concision', 'low', `${tiny.length} bullets are under 6 words`, 'Too short to show scope or result. Say what, how, and what changed.', tiny.map(s => s.text), tiny.map(s => s.idx));

    // 6. clarity
    let clar = 100;
    const fp = S.filter(s => /\b(I|my|me|I'm|I've)\b/.test(s.text));
    if (!spec.firstPerson && fp.length) { clar -= Math.min(25, fp.length * 6); add('clarity', 'low', `${fp.length} line${fp.length > 1 ? 's use' : ' uses'} "I" or "my"`, 'Resumes and CVs drop first-person pronouns. Start with the verb instead.', fp.map(s => short(s.text)), fp.map(s => s.idx)); }
    const pass = S.filter(s => s.a.passive);
    if (pass.length > Math.max(1, n * 0.12)) { clar -= Math.min(25, pass.length * 6); add('clarity', 'med', `${pass.length} passive-voice lines`, 'Passive voice hides who acted. Rewrite so you are the actor.', pass.map(s => short(s.text)), pass.map(s => s.idx)); }
    const fillerHits = [...new Set(S.flatMap(s => s.a.filler))];
    if (fillerHits.length) { clar -= Math.min(22, fillerHits.length * 6); add('clarity', 'low', 'Filler words that add nothing', 'Cut these, or replace them with a specific detail.', fillerHits.map(f => `"${f}"`), S.filter(s => s.a.filler.length).map(s => s.idx)); }
    const vagueHits = [...new Set(S.flatMap(s => s.a.vague.filter(v => !['various', 'etc'].includes(v))))];
    if (vagueHits.length >= 2) { clar -= Math.min(14, vagueHits.length * 4); add('clarity', 'low', 'Vague quantities instead of numbers', 'Words like "several" and "many" are guesses. Say how many.', vagueHits.map(f => `"${f}"`), S.filter(s => s.a.vague.some(v => vagueHits.includes(v))).map(s => s.idx)); }
    const avgLen = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 15;
    if (avgLen > 28) clar -= 12;
    dims.clarity = clamp(clar);

    // 7. proof
    const urls = text.match(/https?:\/\/[^\s)]+|\b(?:www\.)?(?:github\.com|linkedin\.com\/in|gitlab\.com|behance\.net|dribbble\.com|medium\.com|kaggle\.com|scholar\.google\.com|orcid\.org|youtube\.com|devpost\.com)\/[^\s)]*|\b[a-z0-9-]+\.(?:dev|io|app|me|com|net|org|co)\/?\b(?=[\s,)|]|$)/gi) || [];
    const uniq = [...new Set(urls.map(u => u.toLowerCase().replace(/[.,;]$/, '')))].filter(u => !/@/.test(u));
    const hasPhone = /(\+?\d[\d\s().-]{8,}\d)/.test(text.replace(/\b(19|20)\d{2}\b/g, ''));
    const techCount = new Set((text.match(TECH) || []).map(t => t.toLowerCase())).size;
    let proof = 0;
    if (hasEmail) proof += 18; if (hasPhone) proof += 4;
    if (uniq.some(u => /linkedin|github|gitlab|behance|dribbble|kaggle|scholar|orcid|devpost/.test(u))) proof += 22;
    proof += Math.min(34, uniq.length * 11);
    proof += Math.min(22, techCount * 4);
    if (type === 'portfolio') proof = proof * 0.8 + (uniq.length >= 4 ? 20 : 0);
    dims.proof = clamp(proof);
    if (!hasEmail) add('proof', 'med', 'No email address found', 'Make it effortless to reach you. Put your email near the top.', []);
    if (uniq.length < (type === 'portfolio' ? 4 : 2)) add('proof', type === 'portfolio' ? 'high' : 'med', `Only ${uniq.length} link${uniq.length === 1 ? '' : 's'} found`, type === 'portfolio' ? 'Every project should link to something a reader can open: a live demo, repo, or case study.' : 'Link your strongest work: a GitHub repo, a live project, a publication, or a portfolio. Links turn claims into proof.', []);

    // 8. consistency
    let cons = 100;
    const dateStyles = new Set();
    if (new RegExp(`\\b${MON_RX}\\s+(19|20)\\d{2}`, 'i').test(text.replace(/\b(january|february|march|april|june|july|august|september|october|november|december)\b/gi, ' '))) dateStyles.add('Mon YYYY');
    if (/\b(January|February|March|April|June|July|August|September|October|November|December)\s+(19|20)\d{2}/.test(text)) dateStyles.add('Month YYYY');
    if (/\b\d{1,2}\/(19|20)\d{2}\b/.test(text)) dateStyles.add('MM/YYYY');
    if (/\b(19|20)\d{2}-\d{2}\b/.test(text)) dateStyles.add('YYYY-MM');
    if (dateStyles.size > 1) { cons -= 18 * (dateStyles.size - 1); add('consistency', 'low', `Mixed date formats (${[...dateStyles].join(', ')})`, 'Pick one format and use it everywhere.', []); }
    const markers = new Set(); text.split('\n').forEach(l => { const x = l.match(/^\s*([•\-–—*·▪◦►●○■▶>])\s+/); if (x) markers.add(x[1]); });
    const bl = S.filter(s => s.bullet);
    if (markers.size > 1) { cons -= 12; add('consistency', 'low', 'More than one bullet style', 'Use a single bullet character throughout.', [...markers], []); }
    if (bl.length >= 3) {
      const endP = bl.filter(l => /[.!?]$/.test(l.text)).length;
      if (endP > 0 && endP < bl.length && Math.min(endP, bl.length - endP) / bl.length > 0.15) { cons -= 12; add('consistency', 'low', 'Some bullets end with a period, some do not', 'Pick one. Most resumes drop the period.', []); }
      const caps = bl.filter(l => /^[a-z]/.test(l.text)).length; if (caps > 0 && caps < bl.length) { cons -= 6; add('consistency', 'low', 'Some bullets start lowercase', 'Capitalize the first word of every bullet.', []); }
    }
    const tv = S.filter(s => s.bullet && (s.a.vc === 'power' || s.a.vc === 'ok')).map(s => s.a.first);
    if (tv.length >= 6) { const pastN = tv.filter(isPast).length, minority = Math.min(pastN, tv.length - pastN) / tv.length; if (minority > 0.3) { cons -= 12; add('consistency', 'low', 'Verb tenses are mixed across bullets', 'Use past tense for finished roles and present tense only for your current one.', []); } }
    dims.consistency = clamp(cons);

    // ---------- 9. ownership and scale ----------
    const SCALE_RX = /\b\d[\d,.]*\s?[kKmM]?\+?\s?(users|customers|clients|students|people|members|employees|accounts|requests|orders|sessions|downloads|subscribers|attendees|teams?|engineers|associates|stores|sites|countries|projects|schools|clinics|donors|visitors|records|services|volunteers|interns|reps|participants|colleagues|stakeholders|teammates|peers|campuses|chapters|events|clubs)\b/i;
    const LEAD_V = /^(led|lead|manag|mentor|found|direct|organiz|train|own|spearhead|coordinat|head|supervis|captain|chair|recruit|coach|host|launch|initiat|establish|pioneer|taught|teach|ran|run)/i;
    const OWN_RX = /\b(end-to-end|from scratch|single-handedly|on my own|solo|sole|independently|founded|co-?founded|owned|ownership|cross-functional|stakeholders?|roadmap|budget|p&l)\b/i;
    const scaleN = S.filter(s => SCALE_RX.test(stripDates(s.text))).length, leadN = S.filter(s => LEAD_V.test(s.a.first)).length, ownN = S.filter(s => OWN_RX.test(s.text)).length;
    const TITLE_RANK = [[1, /\b(intern|trainee|apprentice|volunteer|assistant|tutor|student|member)\b/i], [2, /\b(associate|junior|analyst|developer|engineer|designer|specialist|coordinator|representative|writer|researcher|technician|consultant)\b/i], [3, /\b(senior|lead|principal|manager|head|captain|president|chair|director|founder|co-?founder|officer|vp|chief|secretary|treasurer|editor-in-chief)\b/i]];
    const rankSet = new Set(); lines.filter(l => l.kind === 'meta' && ['experience', 'leadership', 'projects'].includes(l.section)).forEach(l => TITLE_RANK.forEach(([r, rx]) => { if (rx.test(l.text)) rankSet.add(r); }));
    const topRank = rankSet.has(3) ? 3 : rankSet.has(2) ? 2 : rankSet.size ? 1 : 0;
    dims.scope = S.length ? clamp(35 * Math.min(1, scaleN / Math.max(1, n * 0.3)) + 30 * Math.min(1, leadN / Math.max(1, n * 0.25)) + 15 * Math.min(1, ownN / Math.max(1, n * 0.15)) + 20 * [0.1, 0.35, 0.65, 1][topRank]) : 20;
    if (S.length >= 3 && scaleN === 0) add('scope', 'med', 'No line says how big the work was', 'Readers size you up by scale: people served, requests handled, teammates, budget. Add one scale figure to your three most important lines.', []);
    if (S.length >= 3 && leadN === 0) add('scope', 'med', 'Nothing shows you leading, teaching or owning something', 'Even small ownership counts: ran a club meeting, trained a new hire, owned a feature end to end. Say what was yours.', []);
    chk('scope', scaleN >= Math.max(1, Math.round(n * 0.2)), 'About a fifth of lines state scale (people, requests, budget)', `${scaleN} of ${S.length}`);
    chk('scope', leadN >= 1, 'At least one line shows leading, teaching or founding', `${leadN} found`);
    chk('scope', ownN >= 1, 'Says what you owned (end to end, from scratch, budget)', `${ownN} found`);
    chk('scope', topRank >= 2, 'Titles show at least a working-level role', topRank ? ['', 'Entry level', 'Working level', 'Lead level'][topRank] : 'No titles detected');

    // ---------- 10. variety ----------
    const STOPW = new Set(`a an and are as at be by for from in into is it of on or that the their this to was were with within using use used over across per about while which who also than then each all more most other such these those our my your you i we has have had not but can will via`.split(' '));
    const uOpen = new Set(S.map(s => stemVerb(s.a.first))), uRatio = S.length ? uOpen.size / S.length : 1;
    const freq = {}; S.forEach(s => (s.text.toLowerCase().match(/[a-z][a-z'-]{3,}/g) || []).forEach(w => { if (!STOPW.has(w)) freq[w] = (freq[w] || 0) + 1; }));
    const repW = Object.entries(freq).filter(([, c]) => c >= 5).sort((a, b) => b[1] - a[1]);
    dims.variety = S.length < 4 ? 72 : clamp(60 * Math.min(1, uRatio / 0.85) + 40 * (1 - Math.min(1, repW.reduce((a, [, c]) => a + (c - 4) * 0.14, 0))));
    if (repW.length) add('variety', 'low', `Overused words: ${repW.slice(0, 4).map(([w, c]) => `"${w}" x${c}`).join(', ')}`, 'A word that shows up five or more times starts to blur. Swap in specifics: the actual tool, the actual customer, the actual outcome.', []);
    chk('variety', S.length < 4 || uRatio >= 0.8, 'At least 80% of lines open with a different word', `${Math.round(uRatio * 100)}% distinct`);
    chk('variety', repW.length === 0, 'No content word used five or more times', repW.length ? repW.slice(0, 3).map(([w]) => w).join(', ') : '');

    // ---------- 11. readability ----------
    const syl = w => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = w.match(/[aeiouy]{1,2}/g); return Math.max(1, m ? m.length : 1); };
    const allW = S.flatMap(s => (s.text.match(/[A-Za-z][A-Za-z'-]*/g) || []));
    const sylN = allW.reduce((a, w) => a + syl(w), 0), fk = allW.length ? 0.39 * (allW.length / n) + 11.8 * (sylN / allW.length) - 15.59 : 10;
    const longShare = allW.length ? allW.filter(w => w.length >= 13).length / allW.length : 0;
    dims.readability = S.length < 3 ? 70 : clamp(100 - Math.max(0, Math.abs(fk - 10.5) - 2.5) * 9 - (longShare > 0.04 ? 15 : 0));
    if (S.length >= 3 && fk > 14.5) add('readability', 'med', `Reads at about grade ${Math.round(fk)}`, 'Skimmers give each line a second or two. Shorter words and shorter lines get read; dense ones get skipped.', []);
    if (S.length >= 3 && longShare > 0.04) add('readability', 'low', 'Heavy on long, abstract words', 'Words like "operationalization" and "cross-functional synergies" slow the reader. Name the actual thing instead.', []);
    chk('readability', S.length < 3 || fk <= 14.5, 'Reading level is at or under grade 14', `about grade ${Math.round(fk)}`);
    chk('readability', S.length < 3 || fk >= 6, 'Not so simple it reads as filler', '');
    chk('readability', longShare <= 0.04, 'Few very long words', `${(longShare * 100).toFixed(1)}% of words`);

    // ---------- 12. parse-friendliness ----------
    const emoji = /[\u{1F300}-\u{1FAFF}☀-➿⭐⬆]/u.test(text), pipeLines = text.split('\n').filter(l => (l.match(/\|/g) || []).length >= 3).length;
    const capsLines = lines.filter(l => l.kind !== 'header' && l.text.length > 18 && l.text === l.text.toUpperCase() && /[A-Z]{4}/.test(l.text)).length;
    const oneWord = lines.filter(l => words(l.text).length === 1 && l.kind !== 'header').length / Math.max(1, lines.length);
    const stdHeads = lines.filter(l => l.kind === 'header').length;
    const atsChecks = [
      ['Email address is in the text', hasEmail],
      ['Uses at least three standard section headings', stdHeads >= 3 || (type === 'portfolio' && stdHeads >= 2)],
      ['Roles carry parseable dates', !present.has('experience') || rangeAny.length > 0],
      ['No emoji or icon characters', !emoji],
      ['No table-style rows with many dividers', pipeLines <= 1],
      ['No long all-caps lines', capsLines === 0],
      ['No placeholder text left in', !/lorem ipsum|\[(your|name|company|insert)[^\]]*\]|\bTODO\b/i.test(text)],
      ['No "references available upon request"', !/references (are )?available|available upon request/i.test(text)],
      ['Text is long enough to parse', wc >= 120],
      ['Few one-word lines (columns often scramble)', oneWord < 0.15]
    ];
    atsChecks.forEach(([l, ok]) => chk('ats', ok, l));
    dims.ats = clamp(atsChecks.filter(c => c[1]).length / atsChecks.length * 100);
    const atsFail = atsChecks.filter(c => !c[1]).map(c => c[0]);
    if (atsFail.length) add('ats', atsFail.length > 2 ? 'high' : 'low', `${atsFail.length} thing${atsFail.length > 1 ? 's' : ''} that can trip resume-reading software`, 'Applicant tracking systems pull out your name, email, headings and dates by pattern. Anything unusual can scramble that.', atsFail);

    // ---------- 13. first impression ----------
    const sumLines = S.filter(l => l.section === 'summary'), sumText = sumLines.map(l => l.text).join(' '), sumW = words(sumText).length;
    const headlineHit = lines.slice(0, 6).some(l => l.kind === 'meta' && /\b(engineer|developer|designer|student|analyst|manager|researcher|marketer|writer|scientist|intern|specialist|consultant|founder|associate|teacher|nurse|accountant|producer|editor|coordinator)\b/i.test(l.text));
    const bestIdx = S.length ? S.indexOf([...S].sort((a, b) => b.score - a.score)[0]) : 0;
    const needSummary = type !== 'cv';
    const focusChecks = [
      needSummary ? ['Has a summary or headline', present.has('summary') || headlineHit] : null,
      needSummary && sumW ? ['Summary is 15 to 70 words', sumW >= 15 && sumW <= 70] : null,
      sumW ? ['Summary names something specific (a number, tool or field)', metricInfo(sumText).has || (sumText.match(TECH) || []).length > 0 || /[A-Z][a-z]{3,}/.test(sumText.slice(10))] : null,
      ['No "seeking a position" objective line', !/\b(seeking|looking for) (a|an|the)? ?(position|role|opportunity|challenging)|\bobjective\b/i.test(text)],
      skillTokens.length ? ['Skills list is focused (6 to 25 items)', skillTokens.length >= 6 && skillTokens.length <= 25] : null,
      S.length >= 4 ? ['Your strongest line is in the first half', bestIdx < Math.ceil(S.length / 2)] : null,
      ['Contact details are near the top', lines.slice(0, 8).some(l => /@|linkedin\.com|github\.com|\d{3}[\s.-]\d{3,4}/.test(l.text))]
    ].filter(Boolean);
    focusChecks.forEach(([l, ok]) => chk('focus', ok, l));
    dims.focus = focusChecks.length ? clamp(focusChecks.filter(c => c[1]).length / focusChecks.length * 100) : 60;
    focusChecks.filter(c => !c[1]).slice(0, 2).forEach(([l]) => add('focus', 'low', `Top of the page falls short: ${l.charAt(0).toLowerCase() + l.slice(1)}`, 'The top third of the page is read first and read most. Make it say who you are and what you can prove.', []));

    // ---------- retrofit checks on the original eight ----------
    chk('impact', shareAny >= 0.55, 'At least half of lines contain a number', `${withM.length} of ${S.length}`);
    chk('impact', shareOut >= 0.25, 'At least a quarter show a result (percent, money, before and after)', `${withO.length} of ${S.length}`);
    chk('impact', S.some(s => s.a.metric.kinds.includes('percent') || s.a.metric.kinds.includes('money')), 'At least one percent or dollar figure');
    chk('verbs', weakLines.length === 0, 'No line opens with "responsible for", "helped" or similar', weakLines.length ? `${weakLines.length} found` : '');
    chk('verbs', S.filter(s => s.a.vc === 'power').length / n >= 0.4, 'At least 40% of openers are power verbs', `${S.filter(s => s.a.vc === 'power').length} of ${S.length}`);
    chk('verbs', repeats.length === 0, 'No verb opens three or more bullets');
    chk('authenticity', hiCount === 0, 'No empty buzzwords', hiCount ? `${hiCount} found` : '');
    chk('authenticity', skillRatio === null || skillRatio >= 0.6, 'Listed skills show up in your experience', skillRatio === null ? 'no skills list' : `${Math.round(skillRatio * 100)}% backed`);
    chk('authenticity', superl.length === 0, 'Big claims have evidence beside them');
    chk('authenticity', S.length < 4 || specShare >= 0.35, 'Lines name tools, products or places', `${Math.round(specShare * 100)}%`);
    chk('structure', missing.length === 0, 'Every expected section is present', missing.length ? 'missing: ' + missing.join(', ') : '');
    chk('structure', !present.has('experience') || rangeAny.length > 0, 'Roles have dates');
    chk('structure', gaps.length === 0, 'No unexplained gaps of six months or more');
    chk('concision', wc >= lo && wc <= hi, `Length is within ${lo} to ${hi} words`, `${wc} words`);
    chk('concision', longOnes.length === 0, 'No line over 34 words');
    chk('concision', tiny.length <= 2, 'Few bullets under six words');
    chk('clarity', spec.firstPerson || fp.length === 0, 'No "I" or "my"');
    chk('clarity', pass.length <= Math.max(1, n * 0.12), 'Little passive voice');
    chk('clarity', fillerHits.length === 0, 'No filler phrases');
    chk('clarity', vagueHits.length < 2, 'No vague quantities like "several" or "many"');
    chk('proof', hasEmail, 'Email address present');
    chk('proof', uniq.length >= (type === 'portfolio' ? 4 : 2), `At least ${type === 'portfolio' ? 4 : 2} links to your work`, `${uniq.length} found`);
    chk('proof', techCount >= 3, 'Names at least three tools or technologies', `${techCount} found`);
    chk('consistency', dateStyles.size <= 1, 'One date format throughout');
    chk('consistency', markers.size <= 1, 'One bullet style throughout');
    chk('consistency', bl.length < 3 || (bl.filter(l => /[.!?]$/.test(l.text)).length === 0 || bl.filter(l => /[.!?]$/.test(l.text)).length === bl.length), 'Bullets end the same way');

    // overall
    let tot = 0, wsum = 0;
    for (const k of Object.keys(spec.weights)) { tot += dims[k] * spec.weights[k]; wsum += spec.weights[k]; }
    let overall = Math.round(tot / wsum);
    // caps: a document that fails something fundamental cannot score high however polished the rest is
    const caps = [];
    if (S.length >= 3 && withM.length === 0) caps.push([58, 'No line contains a number']);
    if (dims.authenticity < 25) caps.push([62, 'Credibility is very low: claims with little behind them']);
    if (S.length >= 3 && weakLines.length / n > 0.4) caps.push([66, 'Over 40% of lines open with a vague phrase']);
    if (!hasEmail && type !== 'linkedin') caps.push([74, 'No way to contact you in the text']);
    const cap = caps.length ? caps.sort((a, b) => a[0] - b[0])[0] : null;
    const rawOverall = overall; if (cap && overall > cap[0]) overall = cap[0];
    const grade = overall >= 90 ? 'A' : overall >= 80 ? 'B+' : overall >= 72 ? 'B' : overall >= 64 ? 'C+' : overall >= 55 ? 'C' : overall >= 45 ? 'D' : 'F';
    // points available per finding
    const sevW = { high: 1, med: 0.6, low: 0.3 };
    for (const k of Object.keys(spec.weights)) {
      const fs = findings.filter(f => f.dim === k), sw = fs.reduce((a, f) => a + sevW[f.severity], 0);
      const pot = (spec.weights[k] / wsum) * (100 - dims[k]);
      fs.forEach(f => { f.gain = Math.max(1, Math.round(pot * (sevW[f.severity] / sw) * 1.15)); });
    }
    const priorities = [...findings].sort((a, b) => b.gain * sevW[b.severity] - a.gain * sevW[a.severity]).slice(0, 3);
    const lines2 = lines.map((l, i) => ({ i, kind: l.kind, text: l.text, section: l.section, bullet: !!l.bullet, score: l.score, label: l.label, tip: l.tip || '', flags: l.a ? { buzz: [...l.a.buzzHi, ...l.a.buzzMid], filler: l.a.filler, weak: l.a.weakPhrase, vague: l.a.vague, metric: l.a.metric.has, outcome: l.a.metric.outcome } : null }));
    const proofGap = Math.round(100 - dims.authenticity);
    const stats = { statements: S.length, withMetric: withM.length, withOutcome: withO.length, power: S.filter(s => s.a.vc === 'power').length, weakOpeners: weakLines.length, buzz: hiCount + midCount, skills: skillTokens.length, skillRatio, links: uniq.length, pages: Math.max(1, Math.round(wc / 520 * 10) / 10), gaps: gaps.length, strongLines: S.filter(s => s.label === 'strong').length, weakLines: S.filter(s => s.label === 'weak').length };
    return { type, wc, statements: S.length, overall, grade, dims, weights: spec.weights, dimLabels: DIM_LABEL, dimHelp: DIM_HELP, findings, priorities, proofGap, lines: lines2, stats, checks, checkTotals: { total: checks.length, passed: checks.filter(c => c.ok).length }, capped: cap && rawOverall > cap[0] ? { at: cap[0], why: cap[1], raw: rawOverall } : null, strengths: Object.keys(dims).filter(k => dims[k] >= 80).sort((a, b) => dims[b] * spec.weights[b] - dims[a] * spec.weights[a]).slice(0, 3) };
  }

  // ---------- job description match ----------
  const STOP = new Set(`a about above across after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours hiring write build plus get make ensure experience team work working ability strong skills responsibilities requirements role company join looking including etc plus must preferred required years year new using use will based help within across highly related related candidate position job apply opportunity environment business excellent good great well able knowledge understanding familiarity proven demonstrated successful successfully`.split(/\s+/));
  const normTok = w => { let t = w.toLowerCase().replace(/^[^a-z0-9+#]+|[^a-z0-9+#]+$/g, ''); if (t.length > 5) t = t.replace(/(ing|ed|es)$/, ''); if (t.length > 3 && /[^s]s$/.test(t)) t = t.slice(0, -1); return t; };
  function jobMatch(resumeText, jdText) {
    const toks = t => (t.match(/[A-Za-z][A-Za-z0-9+#.\-]{1,}/g) || []);
    const rset = new Set(toks(resumeText).map(normTok));
    const rbi = new Set(); { const t = toks(resumeText).map(normTok); for (let i = 0; i < t.length - 1; i++) rbi.add(t[i] + ' ' + t[i + 1]); }
    const jt = toks(jdText), freq = {}, orig = {};
    jt.forEach((w, i) => { const lw = w.toLowerCase(); if (STOP.has(lw) || lw.length < 3) return; const k = normTok(w); freq[k] = (freq[k] || 0) + 1; orig[k] = orig[k] || w.replace(/^[^A-Za-z0-9+#]+|[^A-Za-z0-9+#]+$/g, ''); });
    const bi = {};
    for (let i = 0; i < jt.length - 1; i++) { const a = jt[i].toLowerCase(), b = jt[i + 1].toLowerCase(); if (STOP.has(a) || STOP.has(b) || a.length < 3 || b.length < 3) continue; const k = normTok(jt[i]) + ' ' + normTok(jt[i + 1]); bi[k] = (bi[k] || 0) + 1; orig[k] = orig[k] || (jt[i] + ' ' + jt[i + 1]).toLowerCase(); }
    const techSet = new Set((jdText.match(TECH) || []).map(t => normTok(t)));
    const cand = Object.entries(freq).map(([k, c]) => ({ k, c, w: c + (techSet.has(k) ? 3 : 0) + (/^[A-Z]/.test(orig[k]) && !/^[A-Z][a-z]+$/.test(orig[k]) ? 1 : 0) }));
    Object.entries(bi).filter(([, c]) => c >= 2).forEach(([k, c]) => cand.push({ k, c, w: c + 2, bi: true }));
    cand.sort((a, b) => b.w - a.w);
    const picked = [], seen = new Set();
    for (const c of cand) { if (picked.length >= 24) break; if (c.bi) { const [a, b] = c.k.split(' '); if (seen.has(a) && seen.has(b)) continue; seen.add(a); seen.add(b); } else if (seen.has(c.k)) continue; else seen.add(c.k); picked.push(c); }
    const matched = [], missing = [];
    picked.forEach(c => { const hit = c.bi ? rbi.has(c.k) : rset.has(c.k); (hit ? matched : missing).push({ term: orig[c.k], count: c.c }); });
    const total = matched.length + missing.length;
    return { total, coverage: total ? Math.round(matched.length / total * 100) : 0, matched, missing };
  }

  const api = { score, jobMatch, parse, DIM_LABEL, DIM_HELP, SPEC };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Hustle = api;
})(typeof window !== 'undefined' ? window : globalThis);
