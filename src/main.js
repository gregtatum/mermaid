import mermaid from 'mermaid';
import { EditorView, basicSetup } from 'codemirror';
import { StreamLanguage } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';

// HTML labels (mermaid's default) render label text as HTML in <foreignObject>,
// so entities like &nbsp; and tags like <br> work — matching a typical docs
// site. The catch: that HTML inherits `color` from the host page, so #preview
// sets an explicit dark color (see index.html) to keep labels visible.
mermaid.initialize({ startOnLoad: false, theme: 'default' });

// ---- A lightweight mermaid syntax mode (no official grammar exists) ----
const KEYWORDS = new RegExp('^(?:' + [
  'graph','flowchart','sequenceDiagram','classDiagram','stateDiagram(?:-v2)?',
  'erDiagram','journey','gantt','pie','gitGraph','mindmap','timeline',
  'quadrantChart','requirementDiagram','C4Context','C4Container',
  'subgraph','end','participant','actor','loop','alt','else','opt','par','and',
  'critical','break','rect','note','activate','deactivate','class','state',
  'section','title','dateFormat','axisFormat','excludes','direction','click',
  'style','linkStyle','classDef','callback','link','accTitle','accDescr',
  'TB','TD','BT','RL','LR'
].join('|') + ')\\b');

const ARROWS = /^(?:<?-{1,3}[->ox]|={2,3}[=>]?|-\.-?>?|--[ox]|<-->|\.\.>|\|>|o--|x--|:::)/;

const mermaidMode = StreamLanguage.define({
  token(stream) {
    if (stream.match(/%%.*/)) return 'comment';
    if (stream.match(/"(?:[^"\\]|\\.)*"/)) return 'string';
    if (stream.match(ARROWS)) return 'operator';
    if (stream.match(KEYWORDS)) return 'keyword';
    if (stream.match(/\d+(?:\.\d+)?/)) return 'number';
    if (stream.match(/[{}[\]()|]/)) return 'bracket';
    stream.next();
    return null;
  },
  languageData: { commentTokens: { line: '%%' } }
});

// ---- Persistence + seed ----
const STORAGE_KEY = 'mermaid-editor-doc';
const SEED = `flowchart LR
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Ship it]
    B -->|No| D[Debug]
    D --> B`;
const initialDoc = localStorage.getItem(STORAGE_KEY) ?? SEED;

// ---- UI refs ----
const preview = document.getElementById('preview');
const status = document.getElementById('status');
const statusMsg = status.querySelector('.msg');

function setStatus(ok, msg) {
  status.classList.toggle('error', !ok);
  statusMsg.textContent = msg;
}

// ---- Render loop ----
let renderSeq = 0;
async function render(code) {
  localStorage.setItem(STORAGE_KEY, code);
  if (!code.trim()) {
    preview.innerHTML = '';
    setStatus(true, 'Empty');
    return;
  }
  try {
    await mermaid.parse(code); // throws on invalid syntax
    const { svg, bindFunctions } = await mermaid.render('m' + renderSeq++, code);
    preview.innerHTML = svg;
    bindFunctions?.(preview);
    setStatus(true, 'Rendered');
  } catch (err) {
    console.error('[mermaid]', err);
    const first = String(err?.message ?? err).split('\n')[0];
    setStatus(false, `Syntax error: ${first} — see console`);
  }
}

// ---- Debounce ----
let timer;
function scheduleRender(code) {
  clearTimeout(timer);
  timer = setTimeout(() => render(code), 300);
}

// ---- Editor ----
const view = new EditorView({
  doc: initialDoc,
  parent: document.getElementById('editor'),
  extensions: [
    basicSetup,
    mermaidMode,
    oneDark,
    EditorView.updateListener.of((u) => {
      if (u.docChanged) scheduleRender(u.state.doc.toString());
    })
  ]
});

render(initialDoc);
