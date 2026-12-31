// بوث سليم وجميلة: walk-through viewer. Model is in metres, y up, visitors arrive from +z.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = i => document.getElementById(i), cv = $('cv'), stage = $('stage');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const YT = 'https://youtu.be/';

// p: standing point [x,y,z], t: looking at. orbit: turn around t instead of standing
const S = [
  { n: 'الواجهة', p: [-4.6, 1.75, 9.9], m: [-2.6, 1.75, 14.6], t: [-.1, 1.8, 2.6], d: 'ثلاث بوابات على ثلاث جهات. الرئيسية بشعار سليم وجميلة، وعلى يسارها بوابة غلاف المجلة وضيفتهم جوجو، وعلى يمينها بوابة «ضحكات من قلب مكة» والعجلة.', k: 'لون الجدار الخارجي يتبدل حسب الفعالية:', sw: 1 },
  { n: 'المدخل', p: [-.2, 1.6, 3.45], m: [0, 1.65, 4.7], t: [.05, 1.3, -2.6], d: 'من كل بوابة خط بلونها على الأرض. الثلاثة يلتقون حول مجسم مكة، وبعدها يمشون سوا للشاشة.', k: 'فتحة 2.7 م ومنحدر للعربات والكراسي المتحركة.' },
  { n: 'بوابة الضيفة', p: [-10.3, 1.7, -2.2], m: [-12, 1.75, -2], t: [-4.6, 1.6, -.62], d: 'كأنك تدخل جوا المجلة. البوابة بسماء الغلاف وشعار سليم وجميلة، وجنبها العدد الثاني بحجم كبير ومعه الجملة: «حكايتنا كبرت.. بصديقة اسمها جوجو».', k: 'الغلاف والجملة صناديق مضيئة، وتتبدل مع كل عدد جديد.' },
  { n: 'رحلة جوجو', p: [-1.5, 1.6, .05], m: [-1.0, 1.6, .1], t: [-3.15, 1.2, -2.62], tm: [-3.42, .98, -2.4], d: 'سليم وجميلة يرحبون بضيفتهم جوجو. شريط برتقالي يمشي بالزائر على ثلاث محطات: مسار مكة، ومتحف برج الساعة، وحدائق مكة. والمحطة الرابعة عنده: يكتب وعده ويعلّقه.', k: 'شوف المحطات في الحلقات:', eps: [['JAIxJnIxQSg', 'مسار مكة'], ['EfpxgFAkTAg', 'متحف برج الساعة']] },
  { n: 'الشاشة', p: [0, 1.55, .3], m: [0, 1.8, 2.1], t: [0, 1.5, -3.3], d: 'شاشة وحدة كبيرة بالعرض، 3.5 × 2 م، ووجهها بمستوى الجدار. وراها جدار «غروب مكة»: طبقات جبال تنور حوافها، وبيوت مكية بالرواشين.', k: 'شغّل الحلقات، أو المس الشاشة تتبدل:', eps: [['_ApTCH6rd8g', 'الحلقة 1'], ['3MtMfr4FLV8', 'الحلقة 2'], ['MG1qwf3vA-U', 'الحلقة 3']] },
  { n: 'الأرقام', p: [1.8, 1.5, -.85], m: [1.1, 1.5, -.45], t: [3.75, 1.62, -3.1], d: 'لوحة أرقام متغيرة: كل رقم بطاقة ممغنطة كبيرة تتبدل باليد في ثواني.', k: 'عدّلها هنا قبل كل فعالية وشوف الجدار يتغير.', nums: 1 },
  { n: 'ضحكات مكة', p: [2.15, 1.5, -1.35], m: [1.3, 1.5, -1.1], t: [4.3, 1.5, -1.62], d: '«ضحكات من قلب مكة»: صور المدارس والفعاليات على سكك مستقيمة ممغنطة.', k: 'صور حقيقية من موقعكم. التبديل باليد بدون فني.' },
  { n: 'بوابة الضحكات', p: [9.5, 1.75, 3.6], m: [12, 1.75, 3.6], t: [4.6, 1.65, -.3], d: 'المدخل الثالث يفتح مباشرة على جدار «ضحكات من قلب مكة»، وجنبه سليم وجميلة يلعبون مع الأطفال بالعجلة.', k: 'من هنا يدخل اللي لعب بالعجلة ويكمل الجولة.' },
  { n: 'أبطال الحكاية', p: [1.45, 1.5, 1.0], m: [1.0, 1.55, -.3], t: [2.66, 1.28, 3.1], tm: [3.36, 1.0, 2.95], d: 'ألواح دوّارة على قاعدة خشب وحدة. الوجه فيه الشخصية، والظهر فيه حكايتها وسؤال للطفل. المس أي لوح يلف.', k: 'لفّ شخصية:', who: 1 },
  { n: 'المجلات والهدايا', p: [-1.52, 1.5, .8], m: [-1.2, 1.5, .1], t: [-3.3, 1.3, 3.05], d: 'كل شي ينأخذ من مكان واحد: العدد الأول والعدد الثاني من المجلة، وتحتهم هدايا سليم وجميلة، والكاونتر بارتفاعين للتسليم.', k: 'باركود الحكاية والأنشودة والقناة على الجدار.' },
  { n: 'المجسم', p: [-.35, 1.72, 2.75], m: [0, 2.2, 2.85], t: [0, .72, .52], d: 'مكة في الوسط: الكعبة المشرفة والحرم وأبراج الساعة، وسليم وجميلة في أرجائها بزيهم الرسمي، وفي المدرسة جميلة بزيها المدرسي.', k: 'قرّب على مكان:', model: 1 },
  { n: 'من فوق', orbit: 1, t: [0, .1, .2], az: -.55, el: .82, r: 15, d: 'البوث كامل من فوق. حرّك إصبعك للدوران، وقرّب بإصبعين.', k: 'السقف مفتوح، فيشتغل داخل المولات وخارجها.' },
  { n: 'عجلة الحظ', p: [8.7, 1.55, 1.0], m: [10.7, 1.65, .7], t: [5.6, .98, -1.45], d: 'سليم يدوّر العجلة وجميلة تشجّع، والأطفال حولهم ينطون ويتحمسون. كل خانة هدف من أهداف الحملة، عليه سؤال وهدية.', k: 'العجلة قطرها 1.44 م وتنفك لحالها.', spin: 1 }
];
const ORD = [0, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const SK = [['كريمي', '#F3EFE4'], ['أبيض', '#FDFDFB'], ['رملي', '#E2D3B8'], ['خزامي', '#D8D0EA']];

// a device without 3D graphics gets the still picture and a way to the plan, not an endless loader
function no3D() { const l = $('load'); if (!l) return; l.style.background = 'url(img/hero.webp) center / cover'; l.style.placeContent = 'end center'; l.style.padding = '0 16px 32px'; l.innerHTML = '<span style="max-width:34ch;margin:auto;background:#fffdf6;border-radius:20px;padding:12px 20px;box-shadow:0 6px 24px #2a235040">هذا الجهاز ما يشغّل العرض ثلاثي الأبعاد. صور البوث والمخطط كاملة تحت.</span><button class="b" style="margin:auto">شوف الصور</button>'; l.querySelector('button').onclick = () => $('gal').scrollIntoView({ behavior: 'smooth' }); $('joy').style.display = 'none'; $('top').style.zIndex = 2; $('tour').style.display = $('bex').style.display = 'none'; }
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { no3D(); throw e; }
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#E9E4F4');
const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(60, 1, .05, 80);
let W = 1, H = 1, fovK = 1, prMax = 2; // prMax drops by itself on a slow device, so movement stays fluid
function size() {
  W = stage.clientWidth; H = stage.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75, prMax)); R.setSize(W, H, false);
  cam.aspect = W / H; setFov(); dirty = 3;
}
function setFov() { const hf = 74 * fovK, v = 2 * Math.atan(Math.tan(hf * Math.PI / 360) / cam.aspect) * 180 / Math.PI; cam.fov = Math.min(68 * Math.sqrt(fovK), Math.max(46 * fovK, v)); cam.updateProjectionMatrix(); }
let dirty = 3;

// ---------- camera state
let mode = 'walk', pos = new THREE.Vector3(5.5, 2.4, 15), yaw = 0, pitch = 0, orb = { t: new THREE.Vector3(0, .1, .4), az: .5, el: .8, r: 14 }, fly = null, cur = -1;
const look = (p, t) => { const d = new THREE.Vector3().subVectors(t, p).normalize(); return [Math.atan2(-d.x, -d.z), Math.asin(d.y)]; };
const narrow = () => cam.aspect < .8;
function apply() {
  if (mode === 'orbit') { const c = Math.cos(orb.el); cam.position.set(orb.t.x + orb.r * c * Math.sin(orb.az), orb.t.y + orb.r * Math.sin(orb.el), orb.t.z + orb.r * c * Math.cos(orb.az)); cam.lookAt(orb.t); if (narrow()) cam.setViewOffset(W, H, 0, H * .07, W, H); else cam.clearViewOffset(); }
  else { cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, 'YXZ'); if (narrow()) cam.setViewOffset(W, H, 0, H * .09, W, H); else cam.clearViewOffset(); }
}
function flyTo(p, y, pi, ms = 1700, end) {
  if (mode === 'orbit') { cam.updateMatrixWorld(); pos.copy(cam.position); const e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'); yaw = e.y; pitch = e.x; mode = 'walk'; }
  let dy = (y - yaw) % (2 * Math.PI); if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI;
  const a = pos.clone(), pts = [a], ins = v => Math.abs(v.x) < 4.4 && Math.abs(v.z) < 3.4 && v.y < 3, V = (x, y, z) => new THREE.Vector3(x, y, z); // go through the nearest gate, never a wall
  const G = v => { const g = [[0, 3.3, 0, 5.6], [-4.3, .6, -6.4, .6], [4.3, .6, 6.4, .6]].sort((q, w) => Math.hypot(v.x - q[2], v.z - q[3]) - Math.hypot(v.x - w[2], v.z - w[3]))[0]; return [V(g[0], 1.55, g[1]), V(g[2], 1.65, g[3])]; };
  if (ins(a) !== ins(p)) { if (ins(p)) { const [i, o] = G(a); pts.push(o, i); } else { const [i, o] = G(p); pts.push(i, o); } } else if (!ins(a) && a.x * p.x < 0 && Math.abs(a.x - p.x) > 6) pts.push(V(0, 2.2, 8.8));
  pts.push(p.clone()); const c = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : null, T = still ? 1 : ms * (pts.length > 2 ? 1.7 : 1);
  fly = { t0: performance.now(), T, y0: yaw, dy, p0: pitch, dp: pi - pitch, at: k => c ? c.getPointAt(k) : a.clone().lerp(p, k), end };
}
function go(i) {
  cur = i; const s = S[i]; fovK = 1; setFov();
  [...$('chips').children].forEach(b => { const on = +b.dataset.i === i; b.setAttribute('aria-current', on); if (on) { const c = $('chips'); c.scrollTo({ left: b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' }); } });
  card(s); $('joy').style.display = s.orbit ? 'none' : '';
  if (s.orbit) { fly = null; mode = 'orbit'; orb.t.set(...s.t); orb.az = s.az; orb.el = s.el; orb.r = s.r * (narrow() ? 1.65 : 1); dirty = 3; return; }
  if (exT > 0) { exT = 0; $('exr').value = 0; exUI(false); }
  const p = new THREE.Vector3(...(narrow() && s.m || s.p)), [y, pi] = look(p, new THREE.Vector3(...(narrow() && s.tm || s.t))); flyTo(p, y, pi);
}
const WHO = ['سليم', 'جميلة', 'روبو', 'الأم', 'الأب', 'فوضان', 'سوسه'], who = [];
function turn(i) { const w = who[i]; if (!w) return; w.to += Math.PI; if (still) w.a = w.to; dirty = 3; } // half a turn: front to story, story to front
function card(s) {
  let x = '';
  if (s.sw) x = SK.map(([n, c]) => `<button data-c="${c}"><i style="width:18px;height:18px;border-radius:50%;background:${c};margin-inline-end:7px;box-shadow:0 0 0 1px #2a235055"></i>${n}</button>`).join('');
  if (s.eps) x = s.eps.map(([v, n]) => `<a href="${YT}${v}" target="_blank" rel="noopener">${n}</a>`).join('');
  if (s.who) x = WHO.map((n, i) => `<button data-w="${i}">${n}</button>`).join('') + '<button data-w="all" style="background:#5D50A2;color:#fff">لفّ الكل</button>'; if (s.nums) x = '<button data-a="nums">عدّل الأرقام</button>'; if (s.model) x = VEN.map(([n], i) => `<button data-v="${i}">${n}</button>`).join('') + '<button data-a="places" style="background:#5D50A2;color:#fff">عدّل الأعداد</button>'; if (s.spin) x = '<button data-a="spin" style="background:#5D50A2;color:#fff">دوّر العجلة</button>';
  $('card').innerHTML = `<div class="hd"><h3>${s.n}</h3><span><button data-n="-1" aria-label="المحطة السابقة">›</button><button data-n="1" aria-label="المحطة التالية">‹</button></span></div><p>${s.d}</p><p class="mk">${s.k}</p>${x ? `<div class="x">${x}</div>` : ''}`;
}
// close look at each place on the model: [label, x, z of the place]
const VEN = [['مكة المكرمة', 0, .64, 'الكعبة المشرفة والحرم وأبراج الساعة في قلب المجسم، على منصة أعلى من كل اللي حولها وبدون مجسمات شخصيات عندها.'], ['المدرسة', -.83, .52, 'يوزعون المجلات في ساحة المدرسة، وجميلة بزيها المدرسي.'], ['الحديقة', -.6, 1.06, 'يزرعون شتلة مع ضيفتهم جوجو، وحولهم الألعاب والنخيل.'], ['المستشفى', -.46, .12, 'يسلّمون الهدايا عند المدخل، وجنبهم موقف الإسعاف.'], ['المول', .46, .12, 'عند الواجهة الزجاجية وأروقة السوق.'], ['الجمعية', .85, .52, 'قدام مبنى بالرواشين المكية.'], ['الفعالية', 0, 1.14, 'على مسرح الفعالية، وقدامهم الممشى والأكشاك.']];
function near(i) {
  let y, a; const [n, x, z, d] = VEN[i], m = narrow(), q = m ? 1.45 : 1.05, sx = m ? 0 : .13, p = new THREE.Vector3(x * .92 + sx, .72 + .36 * q, z + .62 * q); [y, a] = look(p, new THREE.Vector3(x + sx, m ? .5 : .66, z)); if (!i) { p.set(m ? 0 : -.34, m ? 1.6 : 1.36, m ? 2.05 : 1.78); [y, a] = look(p, new THREE.Vector3(m ? 0 : .1, m ? .72 : .84, .5)); } fovK = .9; setFov(); flyTo(p, y, a, 1300);
  $('card').querySelector('h3').textContent = n; const t = $('card').querySelectorAll('p'); t[0].textContent = d; if (t[1]) t[1].remove(); $('card').querySelectorAll('[data-v]').forEach((b, k) => { b.style.background = k === i ? '#F5D98A' : ''; });
}
$('card').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { tour(false); return go(ORD[(ORD.indexOf(cur) + +b.dataset.n + ORD.length) % ORD.length]); } if (b.dataset.v) return near(+b.dataset.v); if (b.dataset.w) return b.dataset.w === 'all' ? who.forEach((_, i) => setTimeout(turn, i * 130, i)) : turn(+b.dataset.w); if (b.dataset.c && skin) { skin.color.set(b.dataset.c); dirty = 3; } if (b.dataset.a === 'nums') openNums(0); if (b.dataset.a === 'places') openNums(1); if (b.dataset.a === 'crank') crank(); if (b.dataset.a === 'spin') spin(); };
$('chips').innerHTML = ORD.map(i => `<button data-i="${i}">${S[i].n}</button>`).join('');
$('chips').onclick = e => { const b = e.target.closest('button'); if (b) { tour(false); go(+b.dataset.i); } };

// ---------- walking
const rin = (x, z, hx, hz, r) => { const qx = Math.max(Math.abs(x) - hx + r, 0), qz = Math.max(Math.abs(z) - hz + r, 0); return Math.hypot(qx, qz) <= r && Math.abs(x) <= hx && Math.abs(z) <= hz; };
function free(x, z) {
  if (Math.abs(x) > 12 || Math.abs(z) > 15) return false;
  const ax = Math.abs(x), door = ax < 1.15 && z > 2.6 && z < 4.3, side = Math.abs(z - .6) < .72 && ax > 3.6 && ax < 5.2;
  if (!door && !side) {
    if (!rin(x, z, 4.1, 3.1, .75) && rin(x, z, 5.05, 4.05, 1.2)) return false;
    if (ax < 2.45 && z > 2.82 && z < 4.05) return false; if (ax > 3.82 && ax < 5.02 && Math.abs(z - .6) < 1.5) return false;
  }
  if ((x / 1.45) ** 2 + ((z - .6) / 1.15) ** 2 < 1) return false;                                         // model
  const q = Math.hypot(x, z + 4.12); if (q > 2.18 && q < 3.02 && ax > .1 && ax < 1.8 && z < 0) return false; // benches
  if (z > 2.7 && z < 3.4 && ax > 2.1 && ax < 4.4) return false; if (Math.hypot(x + 4.35, z - 3.35) < 1.85 && z < 3.4 && x > -4.4) return false; // shelves, counter
  for (const [a, b, r] of [[-3.46, -2.52, .92], [-3.95, -1.3, .4], [5.3, -2.74, .42], [5.32, -.55, .42], [6.3, -0.95, .3], [6.85, -1.42, .3], [6.72, -2.12, .3], [6.35, -2.86, .3], [5.72, -3.42, .3], [4.3, 3.95, .55], [-4.3, 3.95, .55], [-5, -2.8, .45], [5.05, 2.35, .5]]) if (Math.hypot(x - a, z - b) < r) return false;
  return true;
}
function step(dx, dz) { if (free(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; } else if (free(pos.x + dx, pos.z)) pos.x += dx; else if (free(pos.x, pos.z + dz)) pos.z += dz; else if (!free(pos.x, pos.z) && Math.hypot(pos.x + dx, pos.z + dz - .6) >= Math.hypot(pos.x, pos.z - .6)) { pos.x += dx; pos.z += dz; } }
const keys = {}, joy = { x: 0, y: 0 };
const KM = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
addEventListener('keydown', e => { if (KM[e.code] && scrollY < H * .5 && !/INPUT/.test(e.target.tagName)) { keys[KM[e.code]] = 1; e.preventDefault(); tour(false); } });
addEventListener('keyup', e => { if (KM[e.code]) keys[KM[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
{
  const j = $('joy'), k = j.firstElementChild; let id = null;
  const mv = e => { const r = j.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; k.style.transform = `translate(${x * 30}px,${y * 30}px)`; };
  j.onpointerdown = e => { id = e.pointerId; j.setPointerCapture(id); tour(false); fly = null; mv(e); }; j.onpointermove = e => { if (e.pointerId === id) mv(e); };
  j.onpointerup = j.onpointercancel = () => { id = null; joy.x = joy.y = 0; k.style.transform = ''; };
}
const pts = new Map(), glide = { x: 0, y: 0, t: 0 }, vel = { x: 0, z: 0 }; let moved = 0, pd = 0;
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pd = 0; glide.x = glide.y = 0; glide.t = performance.now(); };
cv.onpointermove = e => {
  const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 8) tour(false);
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(pd / d); pd = d; return; }
  const k = 2.6 / Math.max(H, 500); if (mode === 'orbit') { orb.az -= dx * k * 1.6; orb.el = Math.min(1.5, Math.max(.06, orb.el + dy * k * 1.2)); } else if (!fly || moved > 8) { fly = null; yaw += dx * k; pitch = Math.max(-1.2, Math.min(1.1, pitch + dy * k)); } dirty = 2;
  const n = performance.now(), q = Math.max(8, n - glide.t) / 1000, a = Math.min(1, q * 18); glide.t = n; glide.x += (Math.max(-3, Math.min(3, dx * k / q)) - glide.x) * a; glide.y += (dy * k / q - glide.y) * a;
};
cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); pd = 0; if (performance.now() - glide.t > 110 || moved < 8 || still || e.type !== 'pointerup') glide.x = glide.y = 0; if (moved < 8 && e.type === 'pointerup') tap(e); };
function zoom(f) { if (mode === 'orbit') orb.r = Math.min(26, Math.max(4, orb.r * f)); else { fovK = Math.min(1.15, Math.max(.4, fovK * f)); setFov(); } dirty = 2; }
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0011)); }, { passive: false });
const ray = new THREE.Raycaster();
function tap(e) {
  if (!root) return; const r = cv.getBoundingClientRect(); cam.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const h = ray.intersectObject(root, true).find(x => !x.object.material.name.startsWith('acrylic')); if (!h) return; let o = h.object; while (o.parent && o.parent !== root) o = o.parent; const n = o.name;
  if (n.startsWith('bus')) return crank(); if (n === 'wheel' || n === 'chars') return spin(); if (n === 'screen') return nextEp(); if (n.startsWith('who_') && n !== 'who_base') return turn(+n.slice(4));
  if ((n === 'floor' || n === 'ground' || n === 'entry' || n === 'stage') && mode === 'walk' && free(h.point.x, h.point.z)) { tour(false); const p = h.point.clone(); p.y = 1.55; flyTo(p, yaw, pitch * .4, 1100); }
}

// ---------- tour and take-apart
let touring = 0; const seq = [0, 12, 2, 3, 4, 5, 6, 8, 10, 9, 7, 11];
function tour(on) { clearTimeout(touring); touring = 0; $('tour').setAttribute('aria-pressed', !!on); if (on) { let k = 0; const nx = () => { go(seq[k]); k++; touring = k < seq.length ? setTimeout(nx, 7000) : (setTimeout(() => $('tour').setAttribute('aria-pressed', false), 100), 0); }; nx(); } }
$('tour').onclick = () => tour($('tour').getAttribute('aria-pressed') !== 'true');
let ex = 0, exT = 0;
function exUI(on) { $('bex').setAttribute('aria-pressed', on); $('ex').style.display = on ? 'flex' : 'none'; }
$('bex').onclick = () => { tour(false); if ($('bex').getAttribute('aria-pressed') === 'true') { exT = 0; $('exr').value = 0; exUI(false); return; } go(11); orb.r *= 1.25; exUI(true); exT = 1; $('exr').value = 1; $('card').innerHTML = '<h3>فك وتركيب</h3><p>كل جدار قطعة مستقلة، والبوابات الثلاث والشاشة والإضاءة والأثاث وحدات منفصلة. اسحب الشريط لتشوف التجميع.</p><p class="mk">23 موديول جدار، 3 بوابات، الشاشة، كمرتين، والأثاث.</p>'; };
$('exr').oninput = e => { exT = +e.target.value; ex = exT; dirty = 3; };

// ---------- props
// ---------- the campaign characters: posable, always playing at the wheel
const CREW = [{"n":"dsalim","x":5.3,"z":-2.74,"r":62,"h":1.8},{"n":"djameela","x":5.32,"z":-0.55,"r":74,"h":1.8},{"n":"kid16","x":6.3,"z":-0.95,"r":-106,"h":1.06},{"n":"kid11","x":6.85,"z":-1.42,"r":-96,"h":1.0},{"n":"kid15","x":6.72,"z":-2.12,"r":-80,"h":1.12},{"n":"kid14","x":6.35,"z":-2.86,"r":-58,"h":1.08},{"n":"juju","x":5.72,"z":-3.42,"r":-28,"h":1.16}], crew = [], PAR = [-1, 0, 1, 1, 3, 1, 5], RD = Math.PI / 180; let playT = -99, pushed = true;
const b64 = (s, T) => { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return new T(u.buffer); };
async function setupCrew() {
  const { default: D } = await import('./model/chars.js'), g = new THREE.Group(); g.name = 'chars';
  await Promise.all(CREW.map(async (c, k) => {
    const d = D[c.n], t = await tx(`tex/ch_${c.n}.webp`); t.anisotropy = 8; const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.BufferAttribute(b64(d.p, Int16Array), 3, true)); G.setAttribute('normal', new THREE.BufferAttribute(b64(d.n, Int8Array), 3, true)); G.setAttribute('uv', new THREE.BufferAttribute(b64(d.u, Uint16Array), 2, true)); G.setAttribute('skinIndex', new THREE.BufferAttribute(b64(d.si, Uint8Array), 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(b64(d.sw, Uint8Array), 4, true)); G.setIndex(new THREE.BufferAttribute(b64(d.i, Uint16Array), 1));
    const m = new THREE.SkinnedMesh(G, new THREE.MeshStandardMaterial({ map: t, roughness: .78, envMapIntensity: .9 })), B = d.b.map((p, i) => { const b = new THREE.Bone(), q = i ? d.b[PAR[i]] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return b; });
    B.forEach((b, i) => { if (i) B[PAR[i]].add(b); }); m.add(B[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(B)); m.frustumCulled = false; m.position.set(c.x, .004, c.z); m.rotation.y = c.r * RD; m.scale.setScalar(c.h); g.add(m); crew.push({ ...c, m, B, k, f: k * 1.7, up: 0 });
  }));
  g.userData.o = new THREE.Vector3(); g.userData.v = new THREE.Vector3(3.6, 0, 0);
  for (const c of crew) { R.initTexture(c.m.material.map); await new Promise(r => setTimeout(r, 30)); } // hand textures over one by one so nothing stutters
  await R.compileAsync(g, cam, scene).catch(() => { }); root.add(g); calm = performance.now() + 1500; playT = performance.now() / 1000 - 5; dirty = 3;
}
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function animCrew(s) {
  if (s - playT > 11) { playT = s; } if (s - playT < .3) pushed = false; const q = s - playT;
  if (!pushed && q > .62) { pushed = true; spinV = 7.5 + Math.random() * 4; }
  const joy_ = ss(.6, 1.1, q) * (1 - ss(5.2, 6.4, q)), push = ss(0, .35, q) * (1 - ss(.45, .72, q)), after = ss(.45, .72, q) * (1 - ss(1.5, 2.4, q));
  for (const c of crew) {
    const B = c.B, w = (i, x, y, z) => { if (B[i]) B[i].rotation.set(x * RD, y * RD, z * RD); }, i = Math.sin(s * 1.7 + c.f), j = Math.sin(s * 2.9 + c.f * 2);
    if (c.n === 'dsalim') { w(1, 0, i * 1.5, i * 1.2 + push * 5 - after * 7); w(2, 3 - joy_ * 3, -22 + 26 * joy_ * (.5 + .5 * Math.sin(s * 1.3)), i * 2); w(3, 0, 0, -92 + i * 3 - push * 52 + after * 40); w(4, 0, 0, -10 - push * 14); w(5, 0, 0, 6 + i * 2 + joy_ * (132 + 6 * Math.sin(s * 9))); w(6, 0, 0, 6 + joy_ * (6 + 20 * Math.sin(s * 9))); c.m.position.y = .004; }
    else if (c.n === 'djameela') { const v = .35 + .65 * joy_; w(1, 0, i * 2, i * 1.6); w(2, 2, 12 - 16 * joy_ * (.5 + .5 * Math.sin(s * 1.1)), j * 2.5); w(3, 0, 0, -8 - 130 * v - 4 * j * v); w(4, 0, 0, -8 + v * 20 * Math.sin(s * 7.5)); w(5, 0, 0, 66 + i * 5 + joy_ * 12); w(6, 0, 0, 8 + j * 4); c.m.position.y = .004 + joy_ * .025 * Math.abs(Math.sin(s * 5)); }
    else {
      const h = joy_ * Math.abs(Math.sin(s * (4.6 + c.k * .17) + c.f)); c.m.position.y = .004 + h * (c.n === 'juju' ? .05 : .11); w(1, -2 * joy_, i * 3 * (1 - joy_), i * 1.8 + joy_ * 2.5 * Math.sin(s * 4.7 + c.f)); w(2, -5 - 5 * joy_, 9 * Math.sin(s * .8 + c.f) * (1 - .6 * joy_), j * 2.2);
      const a = joy_ * (138 + 12 * Math.sin(s * 8 + c.f)); w(3, 0, 0, -5 - i * 2 - a); w(4, 0, 0, -4 - joy_ * 12); w(5, 0, 0, 5 + i * 2 + a); w(6, 0, 0, 4 + joy_ * 12);
    }
  }
}
let root, skin, bus = [], cr, wheel, scr = {}, eps = {}, ep = 0, busV = .35, busA = 2.4, spinV = 0, crA = 0, ac;
function note(f, t, d = .9) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
function crank() { busV = 1.7; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .05; [0, 4, 7, 12, 11, 7, 9, 4, 5, 9, 7, 2, 4, 0].forEach((n, i) => { note(1046.5 * 2 ** (n / 12), t + i * .24); if (i % 4 === 0) note(523.25 * 2 ** (n / 12), t + i * .24, 1.4); }); } catch (e) { } }
function spin() { if (crew.length) playT = performance.now() / 1000 - .05; else spinV = 7 + Math.random() * 5; }
function nextEp() { ep++; for (const k in scr) if (eps[k]) scr[k].emissiveMap = eps[k][ep % eps[k].length]; dirty = 3; }
setInterval(() => { if (!document.hidden && scrollY < H) nextEp(); }, 6000);

// ---------- changeable numbers
let nums = NUMS.map(x => ({ ...x })), ntitle = 'أرقام نفتخر فيها', nT = null;
const clean = (a, t) => { nums = NUMS.map((d, i) => ({ v: String(a?.[i]?.v ?? d.v).replace(/[^0-9]/g, '').slice(0, 6), t: String(a?.[i]?.t ?? d.t).slice(0, 40) })); ntitle = String(t || 'أرقام نفتخر فيها').slice(0, 40); };
function paintNums() {
  if (!nT) return; drawNumbers(nT.image, nums, ntitle); nT.needsUpdate = true; 
  dirty = 3;
}
async function setupNums() {
  await Promise.race([document.fonts.load('800 80px "Baloo Bhaijaan 2"', 'أ1'), new Promise(r => setTimeout(r, 4000))]).catch(() => { });
  const mk = () => { const t = new THREE.CanvasTexture(document.createElement('canvas')); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  nT = mk(); drawNumbers(nT.image, nums, ntitle);
  root.traverse(o => { if (o.isMesh && o.material.name === 'i_w_num') { o.material.map = nT; o.material.needsUpdate = true; } });
  paintNums();
}
// scale model: six places, name plate + number of visits
let places = PLACES.map(x => ({ ...x })), pT = null;
const cleanP = a => { places = PLACES.map((d, i) => ({ v: String(a?.[i]?.v ?? d.v).replace(/[^0-9]/g, '').slice(0, 5), t: String(a?.[i]?.t ?? d.t).slice(0, 26) })); };
function paintPlaces() { if (!pT) return; drawSigns(pT.image, places); pT.needsUpdate = true; dirty = 3; }
function setupPlaces() {
  pT = new THREE.CanvasTexture(document.createElement('canvas')); pT.flipY = false; pT.colorSpace = THREE.SRGBColorSpace; pT.anisotropy = 8; drawSigns(pT.image, places);
  root.traverse(o => { if (o.isMesh && o.material.name === 'i_signs') { o.material.map = pT; o.material.needsUpdate = true; } });
  paintPlaces();
}

// one editor for both: 0 = number wall, 1 = wooden model
const nf = $('nf'); let ed = 0; const list = () => ed ? places : nums;
function openNums(w) { tour(false); ed = w; $('nh').textContent = w ? 'أماكن المجسم' : 'أرقام الفعالية'; $('ntl').hidden = !!w; $('n0').textContent = w ? 'الأصل' : 'أرقام الموقع'; $('nt').value = ntitle; $('nr').innerHTML = list().map((_, i) => `<div><input id="nv${i}" inputmode="numeric" aria-label="العدد ${i + 1}"><input id="nl${i}" maxlength="${w ? 26 : 40}" aria-label="الاسم ${i + 1}"></div>`).join(''); list().forEach((x, i) => { $('nv' + i).value = x.v; $('nl' + i).value = x.t; }); $('ns').textContent = ''; nf.hidden = false; nf.scrollTop = 0; }
const west = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const readForm = () => { const a = list().map((_, i) => ({ v: west($('nv' + i).value), t: $('nl' + i).value })); if (ed) { cleanP(a); paintPlaces(); } else { clean(a, $('nt').value); paintNums(); } };
nf.addEventListener('input', () => { readForm(); $('ns').textContent = ''; });
$('nx').onclick = () => { nf.hidden = true; };
$('n0').onclick = () => { ed ? cleanP(PLACES) : clean(NUMS); openNums(ed); paintNums(); paintPlaces(); };
// no server here: edits stay on this device and travel inside the link, so whoever opens that link sees the same numbers
const pack = () => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([ntitle, nums.map(x => [x.v, x.t]), places.map(x => [x.v, x.t])])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = s => { const [t, n, p] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); clean(n.map(([v, t]) => ({ v, t })), t); cleanP(p.map(([v, t]) => ({ v, t }))); };
const KEY = 'salim-booth-numbers-2';
nf.onsubmit = async e => {
  e.preventDefault(); readForm(); const s = pack(), url = location.origin + location.pathname + '#m=' + s; history.replaceState(null, '', '#m=' + s); try { localStorage.setItem(KEY, s); } catch (_) { }
  try { await navigator.clipboard.writeText(url); $('ns').textContent = 'انحفظت، والرابط انتسخ. أرسله ويفتح بنفس الأرقام.'; } catch (_) { $('ns').textContent = 'انحفظت. انسخ الرابط من شريط المتصفح وأرسله، ويفتح بنفس الأرقام.'; }
};
const fromLink = () => { let s = (location.hash.match(/^#m=([\w-]+)/) || [])[1]; if (!s) try { s = localStorage.getItem(KEY); } catch (_) { } if (s) try { unpack(s); } catch (_) { clean(NUMS); cleanP(PLACES); } };
fromLink(); addEventListener('hashchange', () => { fromLink(); paintNums(); paintPlaces(); });

// ---------- load
const TL = new THREE.TextureLoader(), tx = (u, srgb = true) => TL.loadAsync(u).then(t => { t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
async function main() {
  size(); addEventListener('resize', size); card(S[0]);
  const gl = new GLTFLoader(), bar = p => { $('lb').style.width = p * 100 + '%'; };
  gl.setMeshoptDecoder(MeshoptDecoder); const load = gl.loadAsync('model/booth.glb', e => bar(.12 + .5 * Math.min(1, e.loaded / 2.9e6)));
  bar(.12); const [g, A, B, C, D, E] = await Promise.all([load, tx('model/lmA.webp'), tx('model/lmB.webp'), tx('model/lmC.webp'), tx('model/lmD.webp'), tx('model/lmE.webp')]);
  root = g.scene; const LM = { A, B, C, D, E }; for (const k in LM) LM[k].channel = 1; const cache = {}, an = R.capabilities.getMaxAnisotropy();
  root.traverse(o => {
    if (!o.isMesh) return; let q = o; while (q.parent && q.parent !== root) q = q.parent; const lm = q.userData.lm || '', key = o.material.uuid + lm + (q.name === 'memories');
    if (!cache[key]) {
      const m = o.material.clone(); m.name = o.material.name; cache[key] = m; if (m.map) m.map.anisotropy = Math.min(8, an); if (m.emissiveMap) m.emissiveMap.anisotropy = Math.min(8, an);
      const glow = m.emissiveIntensity > 0 && (m.emissive.r + m.emissive.g + m.emissive.b) > 0;
      if (m.name === 'i_amanah' || m.name === 'i_diobox') { const c = document.createElement('canvas'), im = m.map.image; c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.fillStyle = m.name === 'i_amanah' ? '#5D50A2' : '#D3AC79'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.transparent = false; m.alphaTest = 0; }
      const cord = q.name === 'memories' && m.name === 'orange';
      if (lm && !glow && !cord && m.name !== 'i_amanah' && m.name !== 'i_diobox' && !m.name.startsWith('acrylic')) { m.lightMap = LM[lm]; m.lightMapIntensity = Math.PI * LMSCALE; m.envMapIntensity = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, '')); }; }
      if (m.name.startsWith('acrylic')) { m.depthWrite = false; m.opacity = m.name === 'acrylic' ? .16 : .06; m.roughness = .05; }
      if (m.name === 'ground') { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 78, 128, 128, 127); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); m.alphaMap = new THREE.CanvasTexture(c); m.transparent = true; m.depthWrite = false; o.renderOrder = -1; }
      if (m.name === 'skin') skin = m; if (m.name.startsWith('e_screen_')) { const k = m.name.at(-1); scr[k] = m; eps[k] = [m.emissiveMap]; Promise.all(['w1', 'w2', 'w3', 'w4'].map(i => tx(`model/s_${i}.webp`))).then(a => { a.forEach((t, i) => { t.anisotropy = 8; setTimeout(() => R.initTexture(t), 400 * i); }); eps[k].push(...a); }).catch(() => { }); }
      if (glow) m.emissiveIntensity = Math.min(m.emissiveIntensity, 2.2);
    }
    o.material = cache[key];
  });
  for (const c of root.children) {
    c.userData.o = c.position.clone(); const n = c.name; let v = [0, 0, 0];
const X = { portal: [0, 0, 3.2], gate_mem: [3.4, 0, 0], gate_juju: [-3.4, 0, 0], gate_juju_logos: [-4, 0, 0], lightbox_J: [-4, 0, 0], logo: [0, 1.6, 3.9], roof: [0, 2.4, 0], lightbox_R: [0, 0, 3.6], lightbox_L: [0, 0, 3.6], wheel: [4, 0, 0], back_logo: [0, 0, -3.8], memories: [1.5, 0, 0], juju: [-.2, 0, -.2], garden: [-.75, 0, -.75], products: [0, 0, 1.3], who_base: [.9, 0, .9], counter: [-.8, 0, .8], screen_wall: [0, 0, -1.4], screen: [0, 0, -1.15], cut_salim_out: [.6, 0, 3.6], cut_jameela_out: [-.6, 0, 3.6], plants: [0, -5, 0] };
    if (n.startsWith('wall_')) v = [c.userData.nx * 2.4, 0, -c.userData.ny * 2.4]; else v = X[n] || (n.startsWith('who_') ? [.9, .9, .9] : v);
    c.userData.v = new THREE.Vector3(...v);
    if (n === 'bus1' || n === 'bus2') bus.push(c);  if (n === 'crank') cr = c; if (/^who_\d$/.test(n)) who[+n.slice(4)] = { o: c, a: 0, to: 0 };
    if (n === 'wheel') { wheel = new THREE.Group(); wheel.name = 'wheel'; }
  }
  // the disc turns; pointer and rim stay
  const wo = root.children.find(c => c.name === 'wheel'); wo.traverse(o => { if (o.isMesh && o.material.name === 'i_wheel') wheel = o; }); if (wheel.isMesh) { wheel.geometry = wheel.geometry.clone(); wheel.geometry.translate(0, -1.45, 1.6); wheel.position.y += 1.45; wheel.position.z -= 1.6; }
  scene.add(root); root.updateMatrixWorld(true);
  for (const w of who) if (w) { const b = new THREE.Box3().setFromObject(w.o), c = b.getCenter(new THREE.Vector3()), g = new THREE.Group(); g.position.set(c.x - w.o.position.x, 0, c.z - w.o.position.z); w.o.add(g); [...w.o.children].forEach(k => { if (k !== g) g.attach(k); }); w.g = g; }
  await setupNums(); setupPlaces(); bar(1);
  go(0); fly && (fly.T *= 1.5); R.compile(scene, cam); $('load').remove(); requestAnimationFrame(loop);
  setupCrew().catch(e => console.warn(e));
}
let last = 0, paceN = 0, paceT = 0, calm = 0; const fr = new THREE.Frustum(), pv = new THREE.Matrix4(), ball = new THREE.Sphere();
function loop(t) {
  requestAnimationFrame(loop); const raw = t - last, dt = Math.min(.1, raw / 1000); last = t; if (scrollY > H || document.hidden) { paceN = paceT = 0; return; }
  if (fly) { let k = Math.max(0, Math.min(1, (performance.now() - fly.t0) / fly.T)); const e = k * k * k * (k * (6 * k - 15) + 10); pos.copy(fly.at(e)); yaw = fly.y0 + fly.dy * e; pitch = fly.p0 + fly.dp * e; if (k === 1) fly = null; dirty = 2; }
  const f = (keys.f || 0) - (keys.b || 0) - joy.y, r = (keys.r || 0) - (keys.l || 0) + joy.x;
  const go_ = mode === 'walk' && Math.abs(f) + Math.abs(r) > .05; if (go_) fly = null;
  if (fly || mode !== 'walk') vel.x = vel.z = 0;
  else { // ease in and out of a walk instead of starting and stopping dead
    const s = Math.sin(yaw), c = Math.cos(yaw), l = Math.max(1, Math.hypot(f, r)), v = go_ ? 2.2 / l : 0, a = 1 - Math.exp(-dt * (go_ ? 7 : 10)); vel.x += ((-s * f + c * r) * v - vel.x) * a; vel.z += ((-c * f - s * r) * v - vel.z) * a;
    if (Math.hypot(vel.x, vel.z) > .02) { const n = Math.ceil(dt / .03); for (let q = 0; q < n; q++) step(vel.x * dt / n, vel.z * dt / n); pos.y += (1.55 - pos.y) * Math.min(1, dt * 5); dirty = 2; } else vel.x = vel.z = 0;
  }
  if (!pts.size && Math.abs(glide.x) + Math.abs(glide.y) > .02 && !fly) { // the view glides on a little after the finger lifts
    if (mode === 'orbit') { orb.az -= glide.x * dt * 1.6; orb.el = Math.min(1.5, Math.max(.06, orb.el + glide.y * dt * 1.2)); } else { yaw += glide.x * dt; pitch = Math.max(-1.2, Math.min(1.1, pitch + glide.y * dt)); }
    const d = Math.exp(-dt * 8); glide.x *= d; glide.y *= d; dirty = 2;
  }
  if (Math.abs(ex - exT) > .001) { ex += (exT - ex) * Math.min(1, dt * 4); dirty = 2; }
  for (const c of root.children) { const u = c.userData; if (u.v && (u.v.x || u.v.y || u.v.z) && u.e !== ex) { c.position.copy(u.o).addScaledVector(u.v, ex); } u.e = ex; }
  apply(); cam.updateMatrixWorld(); fr.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const seen = (x, y, z, r) => { ball.center.set(x, y, z); ball.radius = r; return fr.intersectsSphere(ball); };
  busV += (.35 - busV) * dt * .5; if (bus.length && (!still || busV > .4) && seen(0, .7, .6, 1)) { busA -= busV * dt; bus.forEach((b, i) => { const a = busA + i * 2.9, x = .57 * Math.cos(a), z = .6 + .345 * Math.sin(a); b.position.set(x, .6216, z); b.rotation.set(0, Math.atan2(.345 * Math.cos(a), .57 * Math.sin(a)), 0); }); crA -= busV * dt * 2.2; if (cr) cr.rotation.z = crA; dirty = 2; }
  for (const w of who) if (w && w.g && Math.abs(w.to - w.a) > .001) { w.a += (w.to - w.a) * (1 - Math.exp(-dt * 5)); if (w.to - w.a < .004) w.a = w.to; w.g.rotation.y = w.a; dirty = 2; }
  let near_ = 0; for (const c of crew) near_ += c.m.visible = ex > .001 || seen(c.x, c.h * .55, c.z, c.h * .85); // only pose and draw who is in view
  if (near_ && !still) { animCrew(performance.now() / 1000); dirty = 2; }
  if (spinV > .02) { spinV *= Math.exp(-dt * .75); wheel.rotation.x += spinV * dt; dirty = 2; }
  if (dirty > 0) {
    dirty--; R.render(scene, cam);
    if (t > calm) { paceT += Math.min(raw, 250); if (++paceN === 40 || (paceN > 7 && paceT > 1500)) { const m = paceT / paceN; paceN = paceT = 0; if (m > 25 && prMax > .9) { prMax = Math.max(.85, Math.min(prMax, R.getPixelRatio()) * (m > 45 ? .7 : .84)); size(); calm = t + 500; } } }
  } else paceN = paceT = 0;
}
const LMSCALE = 2.2;
main().catch(e => { console.error(e); no3D(); });
window.__b = { go, S, set(p, t) { fly = null; mode = 'walk'; pos.set(...p);[yaw, pitch] = look(pos, new THREE.Vector3(...t)); dirty = 3; }, info: () => R.info.render, st: () => ({ x: pos.x, z: pos.z, yaw, pr: R.getPixelRatio() }) };
