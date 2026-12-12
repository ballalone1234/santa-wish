// Real-time end-to-end runner (no virtual time): node test/run.mjs <steps.json>
// Needs a Chrome started with --remote-debugging-port=9334. Steps run in one CDP session:
// {size:[w,h,mobile?]} {nav:"?query"} {wait:ms} {click:"css"} {clickSvg:"css"} {type:"text"} {eval:"js"} {shot:"name"} {expect:"js that returns true"}
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const steps = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = path.join(here, 'shots'); fs.mkdirSync(out, { recursive: true });
const base = 'file:///' + path.join(here, '..', 'index.html').replace(/\\/g, '/');
const pages = await (await fetch('http://127.0.0.1:9334/json')).json();
const ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); const errors = [];
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + m.params.args.map(a => a.value || a.description).join(' ')); });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async js => { const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval failed'); return r.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const center = async (sel) => { const p = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()`); if (!p || p[2] < 1) throw new Error('not found / not visible: ' + sel); return p; };
const click = async (x, y) => { for (const [type, buttons] of [['mouseMoved', 0], ['mousePressed', 1], ['mouseReleased', 0]]) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 }); };
await send('Runtime.enable'); await send('Page.enable');
let fails = 0;
for (const s of steps) {
  try {
    if (s.size) await send('Emulation.setDeviceMetricsOverride', { width: s.size[0], height: s.size[1], deviceScaleFactor: 1, mobile: !!s.size[2] });
    if (s.media) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: s.media }] });
    if (s.nav != null) { await send('Page.navigate', { url: base + s.nav }); await sleep(900); }
    if (s.click) { const [x, y] = await center(s.click); await click(x, y); }
    if (s.type) await send('Input.insertText', { text: s.type });
    if (s.drag) { const [x1, y1] = await center(s.drag[0]); const [x2, y2] = await center(s.drag[1]); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1, y: y1 }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x1, y: y1, button: 'left', buttons: 1, clickCount: 1 }); for (let i = 1; i <= 10; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1 + (x2 - x1) * i / 10, y: y1 + (y2 - y1) * i / 10, button: 'left', buttons: 1 }); await sleep(25); } await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x2, y: y2, button: 'left', buttons: 0, clickCount: 1 }); }
    if (s.wait) await sleep(s.wait);
    if (s.eval) console.log('eval', JSON.stringify(await ev(s.eval)));
    if (s.expect) { const ok = await ev(s.expect); console.log(ok ? 'PASS' : 'FAIL', s.note || s.expect); if (!ok) fails++; }
    if (s.shot) { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(path.join(out, s.shot + '.jpg'), Buffer.from(r.result.data, 'base64')); }
  } catch (e) { fails++; console.log('STEP ERROR', JSON.stringify(s).slice(0, 80), '->', e.message); }
}
console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'no page errors'); console.log(fails ? `${fails} failed` : 'all steps ok');
ws.close(); process.exit(fails || errors.length ? 1 : 0);
