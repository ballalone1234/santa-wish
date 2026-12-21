/* Santa's Magical Christmas Wish — one persistent scene, a camera that moves between steps,
   and a view manager (the structure learned from the wishfultree teardown, drawn and told our own way). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const stage = $('.stage'), svg = $('.scene'), tree = $('#tree');
  const Q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = a => a[Math.random() * a.length | 0];
  const LINES = /*LINES*/{}; // what the characters say (src/lines.json; the voice files are made from the same text)

  /* ---------------- saved state: this device only, nothing is sent anywhere ---------------- */
  const KEY = 'santaWish.v1', DEMO = Q.get('demo');
  const S = { lang: (navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en', sound: true, orn: [], lit: false, wishes: [] };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* private mode */ }
  const save = () => { if (DEMO) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  if (Q.get('lang')) S.lang = Q.get('lang') === 'th' ? 'th' : 'en';
  if (DEMO) { // screenshot / test states, never saved
    S.orn = [[0, 'red'], [2, 'star'], [4, 'blue'], [6, 'bell'], [8, 'cane']].map(([slot, type]) => ({ slot, type }));
    S.wishes = []; S.lit = false;
    if (DEMO === '2') { S.lit = true; S.orn.push({ slot: 10, type: 'flake' }, { slot: 12, type: 'red' }); S.wishes = [{ id: 1, cat: 'family', text: 'I wish my family is always together.', name: 'Mali' }, { id: 2, cat: 'dream', text: 'ขอให้ได้เห็นหิมะสักครั้ง', name: 'ต้นน้ำ' }]; }
  }

  /* ---------------- words ---------------- */
  const T = {
    en: {
      'title.town1': 'Welcome to', 'title.town2': 'Christmas Town!', 'title.lit1': 'Wow!', 'title.lit2': 'You made it magical!',
      'title.sent1': 'May your wishes come true!', 'title.sent2': 'Merry Christmas!',
      'cta.start': 'Start Adventure', 'cta.wish': 'Make a wish', 'cta.again': 'Make another wish', 'cta.home': 'Back to home',
      'hint.stars': 'Tap a star to read a wish', 'skip': 'Skip animation', 'sound': 'Sound on or off',
      'letter.tap': 'Tap to open', 'letter.dear': 'Dear Little Friend,', 'letter.body': 'Christmas is a magical time for wishes. Would you like to make a special wish with me?', 'letter.sign': '— Santa', 'letter.go': "Let's Go!",
      'say.dec1': 'Great job! {n} more to go!', 'decorate.help': 'Help me',
      'orn.red': 'Red ball', 'orn.blue': 'Blue ball', 'orn.star': 'Golden star', 'orn.cane': 'Candy cane', 'orn.bell': 'Christmas bell', 'orn.flake': 'Snowflake',
      'orn.train': 'Toy train', 'orn.robot': 'Toy robot', 'orn.doll': 'Doll', 'orn.teddy': 'Teddy bear',
      'nav.back': '← Back', 'nav.light': 'Light it up! ✦', 'nav.send': '✨ Send My Wish',
      'cat.fun': 'Fun wishes', 'cat.happy': 'Happiness', 'cat.family': 'Family & Friends', 'cat.dream': 'My Dreams', 'cat.health': 'Health & Peace',
      'wish.label': 'Write your wish', 'wish.ph': 'I wish…', 'wish.name': 'Your name (if you like)', 'wish.name_ph': 'Your name', 'wish.private': 'Your wish stays on this device only.',
      'modal.close': 'Close', 'modal.remove': 'Remove', 'spot': 'Empty spot on the tree', 'star': 'Wish star',
      ideas: { fun: ['I wish I could go on another trip.', 'I wish for a new toy.', 'I wish I could sleep in.', 'I wish I could see dinosaurs.'], happy: ['I wish everyone smiles every day.', 'I wish for a fun Christmas party.', 'I wish for lots of laughter.'], family: ['I wish my family is always together.', 'I wish to play with my friends more.', 'I wish Grandma and Grandpa are happy.'], dream: ['When I grow up I want to be…', 'I wish to learn something new.', 'I wish to see snow one day.'], health: ['I wish everyone stays healthy.', 'I wish for a peaceful world.', 'I wish all animals are safe.'] }
    },
    th: {
      'title.town1': 'ยินดีต้อนรับสู่', 'title.town2': 'เมืองคริสต์มาส!', 'title.lit1': 'ว้าว!', 'title.lit2': 'ต้นไม้มีเวทมนตร์แล้ว!',
      'title.sent1': 'ขอให้คำอธิษฐานเป็นจริง!', 'title.sent2': 'สุขสันต์วันคริสต์มาส!',
      'cta.start': 'เริ่มการผจญภัย', 'cta.wish': 'ไปอธิษฐานกัน', 'cta.again': 'อธิษฐานอีกครั้ง', 'cta.home': 'กลับหน้าแรก',
      'hint.stars': 'แตะดาวเพื่ออ่านคำอธิษฐาน', 'skip': 'ข้ามแอนิเมชัน', 'sound': 'เปิดหรือปิดเสียง',
      'letter.tap': 'แตะเพื่อเปิดจดหมาย', 'letter.dear': 'ถึงเพื่อนตัวน้อย', 'letter.body': 'คริสต์มาสคือช่วงเวลาแห่งเวทมนตร์และคำอธิษฐาน มาอธิษฐานเรื่องพิเศษด้วยกันกับฉันไหม?', 'letter.sign': '— ซานต้า', 'letter.go': 'ไปกันเลย!',
      'say.dec1': 'เก่งมาก! อีก {n} ชิ้นนะ', 'decorate.help': 'ช่วยหน่อย',
      'orn.red': 'ลูกบอลแดง', 'orn.blue': 'ลูกบอลฟ้า', 'orn.star': 'ดาวทอง', 'orn.cane': 'ไม้เท้าลูกกวาด', 'orn.bell': 'กระดิ่ง', 'orn.flake': 'เกล็ดหิมะ',
      'orn.train': 'รถไฟของเล่น', 'orn.robot': 'หุ่นยนต์', 'orn.doll': 'ตุ๊กตา', 'orn.teddy': 'ตุ๊กตาหมี',
      'nav.back': '← กลับ', 'nav.light': 'เปิดไฟ! ✦', 'nav.send': '✨ ส่งคำอธิษฐาน',
      'cat.fun': 'เรื่องสนุกของหนู', 'cat.happy': 'ความสุข', 'cat.family': 'ครอบครัวและเพื่อน', 'cat.dream': 'ความฝัน', 'cat.health': 'สุขภาพและความสงบ',
      'wish.label': 'เขียนคำอธิษฐาน', 'wish.ph': 'ขอให้…', 'wish.name': 'ชื่อเล่น (ไม่ใส่ก็ได้)', 'wish.name_ph': 'ชื่อเล่น', 'wish.private': 'คำอธิษฐานเก็บไว้ในเครื่องนี้เท่านั้น',
      'modal.close': 'ปิด', 'modal.remove': 'ลบ', 'spot': 'จุดว่างบนต้นไม้', 'star': 'ดาวคำอธิษฐาน',
      ideas: { fun: ['ขอให้ได้ไปเที่ยวอีก', 'ขอให้ได้ของเล่นชิ้นใหม่', 'ขอให้นอนตื่นสาย', 'ขอให้ได้ไปดูไดโนเสาร์'], happy: ['ขอให้ทุกคนยิ้มได้ทุกวัน', 'ขอให้ปาร์ตี้คริสต์มาสสนุกมาก ๆ', 'ขอให้มีเสียงหัวเราะเยอะ ๆ'], family: ['ขอให้ครอบครัวอยู่ด้วยกันตลอดไป', 'ขอให้ได้เล่นกับเพื่อนบ่อย ๆ', 'ขอให้คุณตาคุณยายมีความสุข'], dream: ['โตขึ้นอยากเป็น…', 'ขอให้ได้เรียนรู้สิ่งใหม่ ๆ', 'ขอให้ได้เห็นหิมะสักครั้ง'], health: ['ขอให้ทุกคนแข็งแรง', 'ขอให้โลกสงบสุข', 'ขอให้สัตว์ทุกตัวปลอดภัย'] }
    }
  };
  const t = (k, vars) => { let s = T[S.lang][k] ?? T.en[k] ?? k; if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]); return s; };
  const line = id => (LINES[id] || {})[S.lang] || (LINES[id] || {}).en || '';
  const CAT = { fun: '🧸', happy: '🎁', family: '❤️', dream: '⭐', health: '🌈' };

  /* ---------------- sound: effects and the music box are made in the browser, both start after the first tap ---------------- */
  const sfx = (() => {
    let ctx, master, musicG, started = false, fm = null, si = 0;
    const ensure = () => {
      if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); master = ctx.createGain(); master.gain.value = S.sound ? 1 : 0; master.connect(ctx.destination); musicG = ctx.createGain(); musicG.connect(master); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };
    const tone = (f, at, d, type = 'triangle', v = .2, dest) => {
      const c = ctx; if (!c) return;
      const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + at;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + .012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + d + .05);
    };
    // old carols everyone may play freely, as a music box: "C4:1" = note, octave, beats ("R" = rest)
    const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const parse = s => s.trim().split(/\s+/).map(k => { const m = /^([A-GR])(#?)(\d?):([\d.]+)$/.exec(k); return [m[1] === 'R' ? 0 : 880 * 2 ** ((SEMI[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12), +m[4]]; });
    const JINGLE = 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 ';
    const DECK = 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 ';
    const SONGS = [
      { beat: .42, notes: 'E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 D4:2 C4:1 C4:1 C4:1 C4:1 E4:4 A3:1 A3:1 A3:1 A3:1 G3:1 G3:1 C4:2 D4:1 C4:1 D4:1 E4:1 D4:4 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 D4:2 C4:1 C4:1 C4:1 C4:1 E4:4 A3:1 A3:1 A3:1 A3:1 G3:1 G3:1 C4:2 D4:1 C4:1 D4:1 E4:1 C4:4' }, // Jolly Old Saint Nicholas
      { beat: .36, bells: true, notes: 'G3:1 E4:1 D4:1 C4:1 G3:3 G3:.5 G3:.5 G3:1 E4:1 D4:1 C4:1 A3:4 A3:1 F4:1 E4:1 D4:1 B3:4 G4:1 G4:1 F4:1 D4:1 E4:4 G3:1 E4:1 D4:1 C4:1 G3:4 G3:1 E4:1 D4:1 C4:1 A3:3 A3:1 A3:1 F4:1 E4:1 D4:1 G4:1 G4:1 G4:1 G4:1 A4:1 G4:1 F4:1 D4:1 C4:2 G4:2 ' + JINGLE + 'E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 ' + JINGLE + 'G4:1 G4:1 F4:1 D4:1 C4:4' }, // Jingle Bells
      { beat: .38, notes: 'G3:1 C4:1 C4:.5 D4:.5 C4:.5 B3:.5 A3:1 A3:1 A3:1 D4:1 D4:.5 E4:.5 D4:.5 C4:.5 B3:1 G3:1 G3:1 E4:1 E4:.5 F4:.5 E4:.5 D4:.5 C4:1 A3:1 G3:.5 G3:.5 A3:1 D4:1 B3:1 C4:2 G3:1 C4:1 C4:1 C4:1 B3:2 B3:1 C4:1 B3:1 A3:1 G3:2 D4:1 E4:1 D4:1 C4:1 G4:1 G3:1 G3:.5 G3:.5 A3:1 D4:1 B3:1 C4:3' }, // We Wish You a Merry Christmas
      { beat: .36, notes: (DECK + 'D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 ').repeat(2) + 'D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 ' + DECK + 'A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2' } // Deck the Halls
    ].map(s => ({ ...s, notes: parse(s.notes) }));
    const jingle = (at, v = .011) => { for (const f of [4186, 5274, 6645]) tone(f, at, .07, 'triangle', v, musicG); };
    const nextSong = () => {
      if (!ctx || fm) return;
      if (document.hidden) { setTimeout(nextSong, 2000); return; }
      const s = SONGS[si++ % SONGS.length]; let at = .1;
      for (const [f, b] of s.notes) { if (f) { tone(f * 2, at, Math.min(1.6, b * s.beat * 1.7), 'sine', .05, musicG); tone(f, at, b * s.beat * .9, 'triangle', .024, musicG); } at += b * s.beat; }
      if (s.bells) for (let x = .1; x < at; x += s.beat) jingle(x);
      setTimeout(nextSong, (at + 1.6) * 1000);
    };
    const startMusic = () => {
      if (started) return; started = true;
      // a recording you have the right to use can replace the music box: put it at music/santa.mp3
      const a = new Audio('music/santa.mp3'); let fell = false;
      const box = () => { if (fell) return; fell = true; fm = null; nextSong(); };
      a.loop = true; a.volume = .45; a.muted = !S.sound; fm = a;
      a.addEventListener('error', box); a.play().catch(box);
    };
    return {
      unlock() { if (ensure()) startMusic(); },
      setOn(on) { if (master) master.gain.value = on ? 1 : 0; if (fm) fm.muted = !on; },
      duck(on) { if (ctx) musicG.gain.setTargetAtTime(on ? .3 : 1, ctx.currentTime, .12); if (fm) fm.volume = on ? .14 : .45; },
      click() { tone(pick([660, 740, 784]), 0, .09, 'triangle', .13); },
      soft() { tone(pick([440, 494]), 0, .09, 'sine', .1); },
      ding() { const f = pick([784, 880, 988, 1175, 1319]); tone(f, 0, .55, 'sine', .22); tone(f * 2, 0, .3, 'sine', .07); },
      pop() { tone(320, 0, .12, 'square', .05); tone(220, .05, .12, 'square', .04); },
      sparkle() { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * .09, .45, 'sine', .12)); },
      fanfare() { [[523, 0], [659, .12], [784, .24], [1047, .38], [1319, .54], [1568, .7]].forEach(([f, at]) => tone(f, at, .7, 'triangle', .16)); },
      whoosh() { for (let i = 0; i < 10; i++) tone(500 + i * 170, i * .06, .14, 'sine', .05); },
      boom() { tone(150, 0, .35, 'sine', .22); tone(75, .02, .5, 'sine', .2); for (let i = 0; i < 7; i++) tone(1800 + Math.random() * 2600, .18 + Math.random() * .5, .08, 'triangle', .035); },
      bells() { if (!ctx) return; for (let i = 0; i < 9; i++) for (const f of [4186, 5274, 6645]) tone(f, i * .16, .09, 'triangle', .02); },
      boing() { tone(300, 0, .1, 'sine', .12); tone(520, .08, .16, 'sine', .1); }
    };
  })();

  /* ---------------- voices: one recorded line at a time, with a speech bubble (the caption when the sound is off) ---------------- */
  const voice = (() => {
    const NODE = { santa: '#santa', ellie: '#ellie', rudy: '#rudy' }, talk = $('#talk');
    let au = null, who = null, done = null, timer = 0, rafId = 0, py = 0;
    const finish = ok => {
      if (au) { au.onended = au.onerror = null; au.pause(); au = null; }
      clearTimeout(timer); cancelAnimationFrame(rafId);
      if (who) $(NODE[who]).classList.remove('talking');
      talk.hidden = true; who = null; sfx.duck(false);
      if (done) { const d = done; done = null; d(ok); }
    };
    const place = first => {
      const r = $(NODE[who]).getBoundingClientRect(), on = r.right > 40 && r.left < innerWidth - 40 && r.bottom > 40 && r.top < innerHeight;
      talk.style.visibility = on ? '' : 'hidden';
      if (on) {
        const bw = talk.offsetWidth, bh = talk.offsetHeight, cx = r.left + r.width / 2, x = Math.max(8, Math.min(innerWidth - bw - 8, cx - bw / 2)), y = Math.max(8, r.top - bh - 16);
        py = first ? y : py + (y - py) * .12;
        talk.style.transform = `translate(${x.toFixed(1)}px, ${py.toFixed(1)}px)`; talk.style.setProperty('--tx', Math.max(20, Math.min(bw - 20, cx - x)).toFixed(0) + 'px');
      }
      rafId = requestAnimationFrame(() => place(false));
    };
    // resolves true when the line was heard (or read) to the end, false when something else cut in
    const say = (id, { bubble = true } = {}) => new Promise(res => {
      finish(false);
      const L = LINES[id]; if (!L) return res(false);
      who = L.who; done = res; const text = line(id), me = res;
      $(NODE[who]).classList.add('talking');
      if (bubble) { $('#talk-text').textContent = text; talk.dataset.who = who; talk.hidden = false; const s = $('#talk-text'); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; place(true); }
      const end = () => { if (done === me) finish(true); };
      let armed = false; const read = () => { if (armed) return; armed = true; timer = setTimeout(end, 1000 + text.length * (S.lang === 'th' ? 80 : 62)); };
      if (!S.sound) return read();
      au = new Audio(`voice/${S.lang}/${id}.mp3`);
      au.onended = () => { timer = setTimeout(end, 380); }; au.onerror = read;
      sfx.duck(true); au.play().catch(read);
    });
    return { say, stop: () => finish(false), setOn(on) { if (au) au.muted = !on; } };
  })();

  /* ---------------- camera: the scene never cuts, the viewBox glides between poses ---------------- */
  const POSES = {
    town:   { L: { cx: 800, cy: 450, w: 1600, h: 900, ax: .5, ay: .5 },  P: { cx: 800, cy: 530, w: 800, h: 1560, ax: .5, ay: .5 } },
    focus:  { L: { cx: 800, cy: 485, w: 700, h: 730, ax: .68, ay: .5 },  P: { cx: 800, cy: 480, w: 640, h: 560, ax: .5, ay: .29 } },
    wish:   { L: { cx: 800, cy: 485, w: 700, h: 730, ax: .68, ay: .5 },  P: { cx: 800, cy: 480, w: 640, h: 560, ax: .5, ay: .2 } },
    center: { L: { cx: 800, cy: 520, w: 1150, h: 760, ax: .5, ay: .5 },  P: { cx: 800, cy: 620, w: 720, h: 1000, ax: .5, ay: .5 } }
  };
  const isP = () => innerWidth / innerHeight < 1;
  const box = name => { const a = innerWidth / innerHeight, p = POSES[name][isP() ? 'P' : 'L'], w = Math.max(p.w, p.h * a), h = w / a; return [p.cx - p.ax * w, p.cy - p.ay * h, w, h]; };
  let vb = [0, 0, 1600, 900], pose = 'town', raf = 0, skipping = false;
  const setVB = b => { vb = b; svg.setAttribute('viewBox', b.map(n => n.toFixed(1)).join(' ')); };
  const cam = (name, ms = 1100) => {
    pose = name; cancelAnimationFrame(raf);
    const from = vb.slice(), to = box(name);
    if (reduce || skipping || ms <= 0) { setVB(to); return Promise.resolve(); }
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        if (skipping) { setVB(to); return res(); }
        let k = Math.min(1, (now - t0) / ms); k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        setVB(from.map((v, i) => v + (to[i] - v) * k));
        if (k < 1) raf = requestAnimationFrame(step); else res();
      };
      raf = requestAnimationFrame(step);
    });
  };
  const toScene = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  const mid = r => [r.left + r.width / 2, r.top + r.height / 2];

  /* skippable waits for the two little shows (tree lights up, wish flies away) */
  let pending = [];
  const wait = ms => (reduce || skipping) ? Promise.resolve() : new Promise(r => { pending.push(r); setTimeout(r, ms); });
  const seq = async fn => { stage.classList.add('seq'); $('#skip').hidden = false; skipping = false; try { await fn(); } finally { skipping = false; pending = []; $('#skip').hidden = true; stage.classList.remove('seq'); } };
  $('#skip').addEventListener('click', () => { skipping = true; pending.splice(0).forEach(r => r()); $$('.fly').forEach(f => f.getAnimations().forEach(a => a.finish())); });

  /* ---------------- sparkles, snow, sky, and the small things that keep the town alive ---------------- */
  let seed = 20261225;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < 70; i++) {
    const g = el('g', { transform: `translate(${(-500 + rnd() * 2600).toFixed(0)} ${(-640 + rnd() * 1080).toFixed(0)}) scale(${(.45 + rnd() * 1.1).toFixed(2)})` }, $('#stars'));
    const u = el('use', { href: '#spark', class: 'twinkle' }, g);
    u.style.animationDelay = (-rnd() * 2.6).toFixed(2) + 's'; u.style.animationDuration = (2 + rnd() * 2.4).toFixed(2) + 's';
  }
  for (let i = 0; i < 126; i++) {
    const big = i >= 110, dur = big ? 5.5 + rnd() * 3.5 : 9 + rnd() * 10;
    const c = el('circle', { cx: (-500 + rnd() * 2600).toFixed(0), cy: 0, r: (big ? 6.5 + rnd() * 4 : 2.4 + rnd() * 4.2).toFixed(1), opacity: (big ? .8 : .55 + rnd() * .4).toFixed(2), class: 'flake' }, $('#snow'));
    c.style.setProperty('--dx', (-90 + rnd() * 180).toFixed(0) + 'px'); c.style.animationDuration = dur.toFixed(1) + 's'; c.style.animationDelay = (-rnd() * dur).toFixed(1) + 's';
  }
  [[60, 536, .9], [285, 498, 1.1], [345, 510, .8], [610, 540, .85], [985, 484, 1.05], [1050, 494, .75], [1365, 506, 1], [1545, 520, .85], [-140, 548, 1], [1760, 516, 1]].forEach(([x, y, s], i) => {
    el('use', { href: '#pine', class: 'pine' }, el('g', { transform: `translate(${x} ${y}) scale(${s})` }, $('#pines'))).style.animationDelay = (-i * .83).toFixed(2) + 's';
  });
  const WARM = ['#ffe08a', '#fffaf2', '#f7b6cc', '#9db8ee'], PARTY = ['#ff8fb6', '#ffe08a', '#8fe0b0', '#9fd2ff', '#fffaf2', '#ffb070'];
  const burst = (x, y, n = 22, spread = 260, colors = WARM) => {
    if (reduce) return;
    const layer = $('#fx-burst');
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n + Math.random() * .5, d = spread * (.45 + Math.random() * .6);
      const g = el('g', { transform: `translate(${x} ${y}) scale(${(.8 + Math.random() * 1.2).toFixed(2)})` }, layer);
      const u = el('use', { href: '#spark', class: 'bit', fill: pick(colors) }, g);
      u.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); u.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
      u.style.animationDelay = (Math.random() * .15).toFixed(2) + 's';
      setTimeout(() => g.remove(), 1500);
    }
  };
  const firework = (x, y) => {
    if (reduce) return;
    const g = el('g', { transform: `translate(${x} ${y})` }, $('#fx-burst'));
    el('circle', { r: 16, fill: 'none', stroke: pick(PARTY), 'stroke-width': 3, class: 'ring' }, g); setTimeout(() => g.remove(), 1000);
    burst(x, y, 26, 230, PARTY); sfx.boom();
  };
  const fireworks = n => { for (let i = 0; i < n; i++) setTimeout(() => firework(isP() ? 470 + Math.random() * 660 : 230 + Math.random() * 1140, 110 + Math.random() * 230), i * 420 + Math.random() * 200); };
  const cheer = (ms = 2400) => { if (reduce) return; stage.classList.add('cheer'); setTimeout(() => stage.classList.remove('cheer'), ms); };
  const react = (node, cls, ms) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); clearTimeout(node._t); node._t = setTimeout(() => node.classList.remove(cls), ms); };
  // little sparks under every tap (plain page elements, so they also work over the cards)
  const sparkAt = (x, y, n = 6, far = 70) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'), a = Math.random() * 6.28, d = far * (.4 + Math.random() * .6);
      s.className = 'tapfx'; s.textContent = pick(['✦', '✧', '★', '❄']); s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.color = pick(PARTY);
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
      document.body.appendChild(s); setTimeout(() => s.remove(), 700);
    }
  };
  addEventListener('pointerdown', e => sparkAt(e.clientX, e.clientY), { passive: true });
  const sleighFly = () => { if (reduce) return; react($('#sleigh'), 'go', 8600); if (view === 'town' || view === 'sent') sfx.bells(); };
  const shootStar = () => {
    if (reduce) return;
    const g = el('g', { transform: `translate(${(isP() ? 420 + Math.random() * 500 : 60 + Math.random() * 1200).toFixed(0)} ${(isP() ? -200 + Math.random() * 380 : 10 + Math.random() * 170).toFixed(0)})` }, $('#stars'));
    el('path', { d: 'M0 0 L-110 -40', stroke: '#fffaf2', 'stroke-width': 4, 'stroke-linecap': 'round', class: 'shoot' }, g); setTimeout(() => g.remove(), 1000);
  };
  // ambient clock: sleigh, bunny, shooting stars, sparkles on the lit tree
  const clock = { sleigh: 7000, bunny: 15000, shoot: 4000, tw: 0 };
  setInterval(() => {
    if (reduce || document.hidden) return;
    for (const k in clock) clock[k] -= 500;
    if (clock.sleigh <= 0) { clock.sleigh = 26000 + Math.random() * 14000; sleighFly(); }
    if (clock.bunny <= 0) { clock.bunny = 30000 + Math.random() * 15000; react($('.p-bunny'), 'run', 13100); }
    if (clock.shoot <= 0) { clock.shoot = 5000 + Math.random() * 7000; shootStar(); }
    if (S.lit && view !== 'decorate') { const ly = -330 + Math.random() * 300, lx = (Math.random() * 2 - 1) * (26 + (ly + 330) * .46); el('use', { href: '#spark', class: 'tw1', fill: pick(WARM) }, (g => (setTimeout(() => g.remove(), 1300), g))(el('g', { transform: `translate(${(800 + lx * 1.15).toFixed(0)} ${(734 + ly * 1.15).toFixed(0)}) scale(${(1 + Math.random()).toFixed(2)})` }, $('#fx-burst')))); }
  }, 500);

  /* ---------------- the tree ---------------- */
  const SLOTS = [[-104, -84], [-52, -72], [0, -70], [52, -72], [104, -84], [-72, -166], [-24, -158], [24, -158], [72, -166], [-36, -246], [36, -246], [0, -254], [0, -302]];
  const TYPES = ['red', 'blue', 'star', 'cane', 'bell', 'flake', 'train', 'robot', 'doll', 'teddy'];
  const busy = new Set();
  let sel = null, lastPlaced = -1;
  const renderTree = () => {
    tree.setAttribute('class', 'tree-classic' + (S.lit ? ' lit' : ''));
    tree.style.setProperty('--glow', Math.min(1, .15 + S.orn.length * .14).toFixed(2));
    const og = $('#tree-orn'), sg = $('#tree-slots'); og.textContent = ''; sg.textContent = '';
    SLOTS.forEach(([x, y], i) => {
      const o = S.orn.find(o => o.slot === i);
      if (o) {
        const g = el('g', { class: 'orn ' + (i === lastPlaced ? 'pop' : 'sway'), transform: `translate(${x} ${y + 14})`, 'data-slot': i }, og);
        el('use', { href: '#o-' + o.type }, g).style.animationDelay = (-i * .37).toFixed(2) + 's';
      } else {
        const g = el('g', { class: 'slot', transform: `translate(${x} ${y + 14})`, 'data-slot': i, tabindex: 0, role: 'button', 'aria-label': t('spot') }, sg);
        el('use', { href: '#slot-ring', class: 'pulse' }, g).style.animationDelay = (-i * .23).toFixed(2) + 's';
      }
    });
    lastPlaced = -1;
  };
  const freeSlots = () => SLOTS.map((_, i) => i).filter(i => !busy.has(i) && !S.orn.some(o => o.slot === i));
  const slotRect = i => $(`#tree-slots [data-slot="${i}"]`).getBoundingClientRect();
  const flyEl = (cls, inner, x, y) => { const d = document.createElement('div'); d.className = 'fly ' + cls; d.innerHTML = inner; d.style.transform = `translate(${x}px, ${y}px)`; document.body.appendChild(d); return d; };
  const flyTo = (d, [x0, y0], [x1, y1], ms, lift = 0, endScale = 1) => {
    if (reduce || skipping) return Promise.resolve();
    const a = d.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1) rotate(0deg)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${(y0 + y1) / 2 - lift}px) scale(1.25) rotate(160deg)`, offset: .5 },
      { transform: `translate(${x1}px, ${y1}px) scale(${endScale}) rotate(360deg)` }
    ], { duration: ms, easing: 'cubic-bezier(.4, 0, .3, 1)', fill: 'forwards' });
    return a.finished.catch(() => { });
  };
  const ornSvg = type => `<svg viewBox="-22 -24 44 46"><use href="#o-${type}"/></svg>`;
  const place = async (slot, type, from) => {
    if (busy.has(slot) || S.orn.some(o => o.slot === slot)) return;
    busy.add(slot);
    const to = mid(slotRect(slot)), d = flyEl('', ornSvg(type), from[0], from[1]);
    await flyTo(d, from, to, 480, 60, .8); d.remove(); busy.delete(slot);
    S.orn.push({ slot, type }); save(); lastPlaced = slot; renderTree(); sfx.ding();
    burst(800 + SLOTS[slot][0] * 1.15, 734 + (SLOTS[slot][1] + 14) * 1.15, 8, 90); react($('#tree-body'), 'wig', 460);
    const n = S.orn.length;
    if (n === 3) { sfx.sparkle(); cheer(1400); voice.say('e_dec3', { bubble: false }); } else if (n === 1) voice.say('e_good', { bubble: false });
    updateDecor();
  };
  const trayMid = type => mid($(`.orn-btn[data-orn="${type}"]`).getBoundingClientRect());
  const select = type => { sel = type; $$('.orn-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.orn === sel)); };
  const updateDecor = () => {
    const n = S.orn.length;
    $$('#count span').forEach((s, i) => s.classList.toggle('on', i < n));
    if (view === 'decorate') {
      $('#say').textContent = n === 0 ? line('e_dec0') : n < 3 ? t('say.dec1', { n: 3 - n }) : line('e_dec3');
      $('#next').disabled = n < 3; $('#next').classList.toggle('ready', n >= 3);
    }
    $('#help').disabled = !freeSlots().length;
  };
  // tap a decoration then a glowing spot — or drag it straight onto the tree
  let dragged = false, drag = null;
  $('#tray').addEventListener('click', e => { const b = e.target.closest('.orn-btn'); if (!b) return; if (dragged) { dragged = false; return; } sfx.click(); select(sel === b.dataset.orn ? null : b.dataset.orn); });
  const moveDrag = ev => {
    if (!drag || ev.pointerId !== drag.pointerId) return;
    if (!drag.ghost && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) > 10) { drag.ghost = flyEl('', ornSvg(drag.type), ev.clientX, ev.clientY); select(drag.type); }
    if (drag.ghost) drag.ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px) scale(1.2)`;
  };
  const endDrag = (ev, cancelled = false) => {
    if (!drag || ev.pointerId !== drag.pointerId) return;
    const current = drag; drag = null;
    if (!current.ghost) return;
    current.ghost.remove();
    if (cancelled) return;
    dragged = true; setTimeout(() => { dragged = false; }, 50);
    let best = null, bd = 95;
    for (const i of freeSlots()) { const [x, y] = mid(slotRect(i)), d = Math.hypot(x - ev.clientX, y - ev.clientY); if (d < bd) { bd = d; best = i; } }
    if (best != null) place(best, current.type, [ev.clientX, ev.clientY]); else sfx.soft();
  };
  $('#tray').addEventListener('pointerdown', e => {
    const b = e.target.closest('.orn-btn'); if (!b || !e.isPrimary || drag) return;
    drag = { pointerId: e.pointerId, type: b.dataset.orn, sx: e.clientX, sy: e.clientY, ghost: null };
    b.setPointerCapture(e.pointerId);
  });
  addEventListener('pointermove', moveDrag);
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', ev => endDrag(ev, true));
  addEventListener('lostpointercapture', ev => endDrag(ev, true));
  const slotTap = g => { const type = sel || pick(TYPES); place(+g.dataset.slot, type, trayMid(type)); };
  $('#tree-slots').addEventListener('click', e => { const g = e.target.closest('.slot'); if (g) slotTap(g); });
  $('#tree-slots').addEventListener('keydown', e => { const g = e.target.closest('.slot'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); slotTap(g); } });
  $('#tree-orn').addEventListener('click', e => { const g = e.target.closest('.orn'); if (!g || view !== 'decorate') return; S.orn = S.orn.filter(o => o.slot !== +g.dataset.slot); save(); sfx.pop(); renderTree(); updateDecor(); });
  $('#help').addEventListener('click', () => { const f = freeSlots(); if (!f.length) return; const type = pick(TYPES); select(type); place(pick(f), type, trayMid(type)); });

  /* ---------------- wish stars in the sky: 14 places, and the wishes take turns in them ---------------- */
  const SKY = [[710, 228], [890, 228], [620, 240], [980, 240], [665, 318], [935, 318], [530, 230], [1070, 230], [575, 304], [1025, 304], [440, 244], [1160, 244], [485, 316], [1115, 316]];
  let slots = SKY.map(() => null);
  const fillSlots = () => {
    const ids = new Set(S.wishes.map(w => w.id)); slots = slots.map(id => ids.has(id) ? id : null);
    const rest = S.wishes.filter(w => !slots.includes(w.id)).reverse(); // newest first
    for (let i = 0; i < SKY.length && rest.length; i++) if (slots[i] == null) slots[i] = rest.shift().id;
  };
  const starEl = id => $(`#wish-stars [data-id="${id}"]`);
  const renderStars = hideId => {
    fillSlots();
    const layer = $('#wish-stars'); layer.textContent = '';
    slots.forEach((id, i) => {
      if (id == null) return;
      const g = el('g', { class: 'wstar', transform: `translate(${SKY[i][0]} ${SKY[i][1]})`, 'data-id': id, tabindex: 0, role: 'button', 'aria-label': t('star') }, layer);
      el('circle', { r: 30, fill: 'url(#warm)', class: 'pulse' }, g).style.animationDelay = (-i * .31).toFixed(2) + 's';
      el('use', { href: '#star5', class: 'core', fill: '#fff3b0', stroke: '#5a3a48', 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, el('g', { transform: 'scale(.56)' }, g)).style.animationDelay = (-i * .43).toFixed(2) + 's';
      if (id === hideId) g.style.visibility = 'hidden';
    });
    $('#hint').classList.toggle('none', !S.wishes.length);
  };
  // put a wish in the sky (if every place is taken it takes over a random one)
  const giveSlot = (id, keep) => { fillSlots(); let i = slots.indexOf(id); if (i < 0) { i = pick(slots.map((s, k) => k).filter(k => slots[k] !== keep)); slots[i] = id; } return i; };
  let openWish = null;
  const showWish = id => { const w = S.wishes.find(w => w.id === +id); if (!w) return; openWish = w; hideCard(); sfx.sparkle(); $('#wm-cat').textContent = CAT[w.cat] || '⭐'; $('#wm-text').textContent = w.text; $('#wm-name').textContent = w.name ? '— ' + w.name : ''; $('#wish-modal').hidden = false; $('#wm-close').focus(); };
  $('#wish-stars').addEventListener('click', e => { const g = e.target.closest('.wstar'); if (g) showWish(g.dataset.id); });
  $('#wish-stars').addEventListener('keydown', e => { const g = e.target.closest('.wstar'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showWish(g.dataset.id); } });
  $('#wm-close').addEventListener('click', () => { $('#wish-modal').hidden = true; sfx.soft(); });
  $('#wm-remove').addEventListener('click', () => { S.wishes = S.wishes.filter(w => w !== openWish); save(); renderStars(); $('#wish-modal').hidden = true; sfx.pop(); });
  $('#wish-modal').addEventListener('click', e => { if (e.target.id === 'wish-modal') $('#wish-modal').hidden = true; });

  /* the wish show: every wish saved on this device, one card at a time, in random order, round and round */
  const card = $('#wish-card');
  let bag = [], cardId = null, cardUntil = 0, nextAt = performance.now() + 3600, lastShown = null;
  function hideCard() { if (cardId == null) return; cardId = null; card.hidden = true; $$('.wstar.feat').forEach(g => g.classList.remove('feat')); }
  const showOK = () => (view === 'town' || view === 'sent') && !stage.classList.contains('seq') && $('#wish-modal').hidden && !document.hidden && S.wishes.length > 0;
  const showNext = now => {
    if (!bag.length) { // a fresh shuffle of everything, not starting with the one just shown
      bag = S.wishes.map(w => w.id);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag.length > 1 && bag[bag.length - 1] === lastShown) bag.unshift(bag.pop());
    }
    const id = bag.pop(), w = S.wishes.find(w => w.id === id); if (!w) return;
    if (!slots.includes(id)) { giveSlot(id, lastShown); renderStars(); starEl(id).classList.add('pop'); }
    const g = starEl(id); if (!g) return; lastShown = cardId = id; g.classList.add('feat');
    $('#wc-cat').textContent = CAT[w.cat] || '⭐'; $('#wc-text').textContent = w.text; $('#wc-name').textContent = w.name ? '— ' + w.name : '';
    card.hidden = false; card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
    const r = $('.core', g).getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight, tb = $('#title').getBoundingClientRect().bottom;
    const x = Math.max(8, Math.min(innerWidth - cw - 8, r.left + r.width / 2 - cw / 2)), y = r.top - tb >= ch + 10 ? r.top - ch - 8 : r.bottom + 12;
    card.style.left = x.toFixed(0) + 'px'; card.style.top = y.toFixed(0) + 'px';
    cardUntil = now + 4200 + Math.min(4200, w.text.length * 45);
  };
  setInterval(() => {
    const now = performance.now();
    if (!showOK()) { hideCard(); nextAt = now + 1800; return; }
    if (cardId != null) { if (now > cardUntil) { hideCard(); nextAt = now + 1300; } return; }
    if (now >= nextAt) showNext(now);
  }, 300);
  card.addEventListener('click', () => { if (cardId != null) showWish(cardId); });

  /* ---------------- the wish form ---------------- */
  let cat = 'fun';
  const syncCats = () => {
    $$('#cats .cat').forEach(b => b.setAttribute('aria-checked', b.dataset.cat === cat));
    const box = $('#ideas'); box.textContent = '';
    T[S.lang].ideas[cat].forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'idea'; b.textContent = s; box.appendChild(b); });
  };
  $('#cats').addEventListener('click', e => { const b = e.target.closest('.cat'); if (!b) return; cat = b.dataset.cat; sfx.click(); syncCats(); });
  $('#ideas').addEventListener('click', e => { const b = e.target.closest('.idea'); if (!b) return; const ta = $('#wish-text'); ta.value = (ta.value.trim() ? ta.value.trim() + ' ' : '') + b.textContent; ta.value = ta.value.slice(0, 200); ta.dispatchEvent(new Event('input')); sfx.soft(); });
  $('#wish-text').addEventListener('input', () => { $('#wish-left').textContent = $('#wish-text').value.length + '/200'; $('#wish-err').hidden = true; });
  for (const f of [$('#wish-text'), $('#wish-name')]) { f.addEventListener('focus', () => stage.classList.add('typing')); f.addEventListener('blur', () => stage.classList.remove('typing')); }
  const sendWish = () => {
    const text = $('#wish-text').value.trim();
    if (!text) { const e = $('#wish-err'); e.textContent = line('e_empty'); e.hidden = false; $('#panel').classList.remove('shake'); void $('#panel').offsetWidth; $('#panel').classList.add('shake'); sfx.pop(); voice.say('e_empty', { bubble: false }); $('#wish-text').focus(); return; }
    const w = { id: Date.now(), cat, text, name: $('#wish-name').value.trim() };
    S.wishes.push(w); save(); bag = [];
    const from = mid($('#panel').getBoundingClientRect());
    $('#wish-text').value = ''; $('#wish-left').textContent = '0/200';
    go('sent', { wish: w, from });
  };

  /* ---------------- views ---------------- */
  const VIEWS = {
    town: { pose: 'town', dim: 0, title: 'town' },
    letter: { pose: 'town', dim: .55 },
    decorate: { pose: 'focus', dim: .42, next: 'nav.light', back: 'town', fwd: 'light_up' },
    light_up: { pose: 'center', dim: .3, title: 'lit' },
    wish: { pose: 'wish', dim: .5, next: 'nav.send', back: 'decorate' },
    sent: { pose: 'town', dim: 0, title: 'sent' }
  };
  let view = 'town';
  const applyText = () => {
    document.documentElement.lang = S.lang;
    $$('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(n => { n.placeholder = t(n.dataset.i18nPh); });
    $$('[data-i18n-label]').forEach(n => { n.setAttribute('aria-label', t(n.dataset.i18nLabel)); });
    $('#lang').textContent = S.lang === 'en' ? 'ไทย' : 'EN';
    const v = VIEWS[view];
    if (v.title) { $('.t1').textContent = t(`title.${v.title}1`); $('.t2').textContent = t(`title.${v.title}2`); }
    if (view === 'wish') $('#say').textContent = line('e_wish');
    if (v.next) $('#next').textContent = t(v.next);
    $('#back').textContent = t('nav.back');
    syncCats(); updateDecor();
  };
  const go = async (name, opt = {}) => {
    voice.stop(); hideCard();
    view = name; const v = VIEWS[name];
    stage.dataset.view = name;
    $$('[data-v]').forEach(n => { n.hidden = !n.dataset.v.split(' ').includes(name); });
    $('#dim').style.opacity = v.dim;
    $('#next').disabled = false; $('#next').classList.remove('ready'); select(null);
    const p = $('#panel'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
    applyText();
    if (v.title && !opt.instant) react($('#title'), 'pop', 750);
    if (name === 'letter') { $('#envelope').hidden = !!opt.open; $('#letter').hidden = !opt.open; cheer(900); if (!opt.open) voice.say('s_welcome'); }
    if (name === 'decorate' && !S.orn.length) voice.say('e_dec0', { bubble: false });
    if (name === 'wish') voice.say('e_wish', { bubble: false });
    if (name === 'light_up') return seq(async () => {
      await cam('center', 900);
      if (!S.lit) { tree.classList.add('lit', 'dropping'); sfx.whoosh(); await wait(1150); tree.classList.remove('dropping'); S.lit = true; save(); renderTree(); }
      burst(800, 440, 30, 340); sfx.fanfare(); cheer(2600); fireworks(3); await wait(900);
    }).then(() => { if (view === 'light_up') voice.say('r_lit').then(ok => ok && view === 'light_up' && voice.say('s_lit')); });
    if (name === 'sent') return seq(async () => {
      const w = opt.wish || S.wishes[S.wishes.length - 1];
      const at = w ? giveSlot(w.id, w.id) : 0;
      renderStars(w && w.id);
      const from = opt.from || [innerWidth / 2, innerHeight * .6];
      const star = w && flyEl('star', '<svg viewBox="-40 -40 80 80"><use href="#star5" fill="#fff3b0" stroke="#5a3a48" stroke-width="4.5" stroke-linejoin="round"/></svg>', from[0], from[1]);
      sfx.sparkle();
      await cam('town', 1000);
      if (w) {
        const g = starEl(w.id), to = mid(g.getBoundingClientRect());
        const trail = setInterval(() => { if (star.isConnected) sparkAt(...mid(star.getBoundingClientRect()), 2, 34); }, 70);
        sfx.whoosh(); await flyTo(star, from, to, 1300, innerHeight * .12, .5); clearInterval(trail);
        star.remove(); g.style.visibility = ''; g.classList.add('pop');
        burst(SKY[at][0], SKY[at][1], 18, 170);
      }
      sfx.fanfare(); cheer(2600); fireworks(4); await wait(700);
    }).then(() => { if (view !== 'sent') return; clock.sleigh = 1500; voice.say('s_sent').then(ok => ok && view === 'sent' && voice.say('r_star')); });
    return cam(v.pose, opt.instant ? 0 : 1100);
  };
  addEventListener('resize', () => { setVB(box(pose)); hideCard(); });

  /* ---------------- buttons ---------------- */
  const tap = (id, fn, sound = 'click') => $(id).addEventListener('click', () => { sfx.unlock(); sfx[sound](); fn(); });
  // "Start" is a new turn: the next child gets a bare tree to decorate (the wishes stay in the sky)
  tap('#start', () => { if (S.orn.length || S.lit) { S.orn = []; S.lit = false; save(); renderTree(); } go('letter'); });
  tap('#envelope', () => { $('#envelope').hidden = true; $('#letter').hidden = false; burst(800, 450, 20, 300); $('#lets-go').focus(); voice.say('s_letter', { bubble: false }); }, 'sparkle');
  tap('#lets-go', () => go('decorate'));
  tap('#back', () => go(VIEWS[view].back), 'soft');
  tap('#next', () => { if (view === 'wish') sendWish(); else go(VIEWS[view].fwd); });
  tap('#to-wish', () => go('wish'));
  tap('#again', () => go('wish'));
  tap('#home', () => go('town').then(() => { if (view === 'town') voice.say('s_ho'); }), 'soft');
  $('#tree-star').addEventListener('click', () => { if (view === 'light_up' || view === 'town' || view === 'sent') { sfx.unlock(); sfx.sparkle(); go('wish'); } });
  $('#lang').addEventListener('click', () => { S.lang = S.lang === 'en' ? 'th' : 'en'; save(); sfx.click(); voice.stop(); hideCard(); applyText(); renderTree(); renderStars(); });
  const sound = $('#sound');
  sound.setAttribute('aria-pressed', S.sound);
  sound.addEventListener('click', () => { S.sound = !S.sound; save(); sound.setAttribute('aria-pressed', S.sound); sfx.unlock(); sfx.setOn(S.sound); voice.setOn(S.sound); sfx.click(); });
  // everyone in town answers a tap
  const poke = (node, fn) => { node.addEventListener('click', () => { sfx.unlock(); fn(node); }); node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sfx.unlock(); fn(node); } }); };
  let hoTurn = 0;
  poke($('#santa'), n => { react(n, 'laugh', 1700); voice.say(hoTurn++ % 2 ? 's_welcome' : 's_ho'); });
  poke($('#ellie'), n => { react(n, 'spin', 900); sfx.sparkle(); voice.say('e_hi'); });
  poke($('#rudy'), n => { react(n, 'flash', 1700); sfx.boing(); voice.say('r_hi'); });
  poke($('#snowman'), n => { react(n, 'tip', 900); sfx.ding(); });
  poke($('.p-moon'), n => { react(n, 'wink', 800); sfx.sparkle(); shootStar(); setTimeout(shootStar, 260); });
  $$('.gift').forEach(n => poke(n, () => { react(n, 'jump', 700); sfx.boing(); burst(...toScene(...mid(n.getBoundingClientRect())), 10, 120, PARTY); }));
  $$('.house').forEach(n => poke(n, () => { react(n, 'flash', 1200); sfx.bells(); }));
  addEventListener('keydown', e => { if (e.key === 'Escape') $('#wish-modal').hidden = true; });

  /* ---------------- start ---------------- */
  renderTree(); renderStars(); setVB(box('town'));
  const first = VIEWS[Q.get('v')] ? Q.get('v') : 'town';
  if (Q.get('fill')) cat = 'dream';
  go(first, { instant: true, open: Q.get('open') }).then(() => { if (Q.get('fill')) { $('#wish-text').value = T[S.lang].ideas.dream[2]; $('#wish-name').value = S.lang === 'th' ? 'ต้นน้ำ' : 'Mali'; $('#wish-text').dispatchEvent(new Event('input')); } if (Q.get('sel')) select(Q.get('sel')); });
})();
