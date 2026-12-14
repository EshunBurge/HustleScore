# HustleScore

A resume, CV, LinkedIn and portfolio checker that runs entirely in the browser. It scores a document out of 100, marks weak lines, and lists what to fix first. Nothing is uploaded.

## Run it

It is a static site. Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

PDF and Word upload load pdf.js and mammoth from cdnjs, so they need a network connection.

## Files

- `index.html`, `style.css`, `app.js`: the site (hash-routed pages: home, checker, bullet lab, guides, formats, how it works, method, FAQ)
- `scorer.js`: the scoring engine (13 weighted categories, per-line scores, caps, job match)
- `tests/`: Node smoke tests. Run `node tests/run.js` or `node tests/run.js weak`

## Scoring

13 categories are weighted per document type (resume, CV, LinkedIn, portfolio). Each achievement line is scored 0 to 100, and serious problems cap the overall score. The Method page in the site lists every rule.
