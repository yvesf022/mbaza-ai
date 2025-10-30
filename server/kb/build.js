// kb/build.js
const fs = require('fs');
const path = require('path');

const CHAPTERS_DIR = path.join(__dirname, 'chapters');
const OUT = path.join(__dirname, 'index.json');

function readChapters() {
  const files = fs.readdirSync(CHAPTERS_DIR)
    .filter(f => f.toLowerCase().endsWith('.md'))
    .sort();
  const docs = [];
  for (const f of files) {
    const p = path.join(CHAPTERS_DIR, f);
    const text = fs.readFileSync(p, 'utf8');
    docs.push({ id: f.replace(/\.md$/i, ''), text });
  }
  return docs;
}

function tokenize(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function chunkText(text, max = 800) {
  // cut by paragraphs then merge up to ~max chars
  const paras = text.split(/\n{2,}/);
  const chunks = [];
  let buf = '';
  for (const para of paras) {
    if ((buf + '\n\n' + para).length > max && buf) {
      chunks.push(buf.trim());
      buf = para;
    } else {
      buf = buf ? buf + '\n\n' + para : para;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

function build() {
  const docs = readChapters();
  const chunks = [];
  let gid = 0;

  for (const d of docs) {
    const parts = chunkText(d.text, 800);
    for (let i = 0; i < parts.length; i++) {
      const text = parts[i];
      const tokens = tokenize(text);
      const tf = {};
      for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
      chunks.push({
        gid: gid++,
        chapter: d.id,
        text,
        tokensCount: tokens.length,
        tf
      });
    }
  }

  // document frequency
  const df = {};
  chunks.forEach(ch => {
    const seen = new Set(Object.keys(ch.tf));
    seen.forEach(t => { df[t] = (df[t] || 0) + 1; });
  });

  const data = { builtAt: Date.now(), totalChunks: chunks.length, df, chunks };
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2), 'utf8');
  console.log(`[kb] built index: ${OUT} (chunks=${chunks.length})`);
}

build();
