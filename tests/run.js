const { score } = require('../scorer.js'); const S = require('./samples.js');
const only = process.argv[2];
for (const [name, [type, text]] of Object.entries(S)) {
  if (only && only !== name) continue;
  const r = score(text, type);
  console.log(`\n== ${name} (${type}) ${r.overall} ${r.grade} proof gap ${r.proofGap} stmts ${r.statements}`);
  console.log(Object.entries(r.dims).map(([k, v]) => k.slice(0, 5) + ':' + Math.round(v)).join('  '));
  r.priorities.forEach(p => console.log('  -', p.dim, `(+${p.gain})`, p.title));
  if (only) { r.lines.filter(l => l.kind === 'statement').forEach(l => console.log('   ', String(l.score).padStart(3), l.label.padEnd(6), l.text.slice(0, 90), l.tip ? ' // ' + l.tip : '')); r.findings.forEach(f => console.log('  *', f.dim, f.severity, f.title)); }
}
