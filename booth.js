// بوث سليم وجميلة: walk-through viewer. Model is in metres, y up, visitors arrive from +z.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = i => document.getElementById(i), cv = $('cv'), stage = $('stage');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const YT = 'https://youtu.be/';

// p: standing point [x,y,z], t: looking at. orbit: turn around t instead of standing
const S = [
  { n: 'الواجهة', p: [4.2, 1.7, 10.4], m: [2.2, 1.7, 14.5], t: [.1, 1.95, 2.6], d: 'بوابة قوسية بنفسجية عليها الشعار بارز ومضيء، وعلى الجانبين صندوقين ضوئيين لسليم وجميلة. الجدران منحنية ومضلعة، حولها خط إضاءة من فوق وتحت.', k: 'لون الجدار الخارجي يتبدل حسب الفعالية:', sw: 1 },
  { n: 'المدخل', p: [-.35, 1.55, 3.7], m: [-.2, 1.55, 4.9], t: [.2, 1.2, -2.6], d: 'من الباب تنكشف الشاشة والأرقام والمجسم في نظرة واحدة، والخيط البرتقالي يقودك لليمين.', k: 'فتحة 3 م ومنحدر للعربات والكراسي المتحركة.' },
  { n: 'المدارس', p: [1.35, 1.5, .25], m: [.7, 1.5, -.3], t: [3.6, 1.5, 2.75], d: 'إطار لكل مدرسة شاركت في الحكاية. الطفل يدور على مدرسته ويتصور جنبها.', k: '12 إطار بأسماء المدارس من موقع المبادرة، والصور الحالية مؤقتة.' },
  { n: 'الذكريات', p: [1.75, 1.5, -.55], m: [.6, 1.5, -.3], t: [4.3, 1.42, .05], d: 'صور المدارس والفعاليات معلقة على خيط الحكاية بمشابك، وتزيد بعد كل فعالية.', k: 'صور حقيقية من موقعكم. التبديل باليد بدون فني.' },
  { n: 'الأرقام', p: [1.35, 1.5, -.2], m: [.4, 1.5, .5], t: [3.85, 1.4, -2.85], d: 'لوحة أرقام متغيرة: كل رقم بطاقة ممغنطة تتبدل باليد، والكرات في الأنابيب تزيد مع الإنجاز.', k: 'عدّلها هنا قبل كل فعالية وشوف الجدار يتغير.', nums: 1 },
  { n: 'الشاشة والمسرح', p: [-.15, 1.4, .5], m: [0, 1.45, 1.7], t: [0, 1.4, -3], d: 'شاشة 86 بوصة على عجلات تعرض حلقات القناة، وقدامها 9 بوفات. تنسحب الشاشة وقت العرض ويصير المكان مسرح.', k: 'شغّل الحلقات:', eps: 1 },
  { n: 'شجرة الوعد', p: [-1.75, 1.5, -.75], m: [-1.1, 1.5, .1], t: [-3.85, 1.4, -2.85], d: 'كل طفل يكتب وعد واحد لمكة ويعلقه. الشجرة تنتقل مع البوث وتكبر.', k: 'أغصان منخفضة من 85 سم عشان يوصلها الصغار والكراسي المتحركة.' },
  { n: 'المجلات والهدايا', p: [-2.25, 1.45, -.5], m: [-1.1, 1.45, -.5], t: [-4.35, 1.25, -.5], d: 'رف للمجلات بالوجه، ورف للهدايا والحقائب. الإضاءة مخفية داخل القوس.', k: 'التوزيع من الرفوف حتى 1.2 م، والأعلى للعرض.' },
  { n: 'المجسم', p: [1.15, 1.6, 2.85], m: [1.72, 1.85, 2.4], t: [1.9, .55, 1.14], d: 'صندوق خشبي يجمع كل أنواع الأماكن اللي تروح لها المبادرة، والباص يلف عليها. كل زيارة جديدة دبوس ورقم، والمباني ثابتة ما تتغير.', k: 'عدّل أسماء المباني وأعدادها هنا.', crank: 1 },
  { n: 'ركن الهدايا', p: [-1.35, 1.5, .55], m: [-.6, 1.5, .2], t: [-3.3, 1.2, 2.5], d: 'آخر محطة: يستلم الطفل مجلته، ويمسح الباركود للحكاية والأنشودة والقناة، ويطلع من المخرج.', k: 'كاونتر بارتفاعين، والمخرج صافي 1 م بلوحة مضيئة.' },
  { n: 'عجلة الأهداف', p: [8.1, 1.6, 1.6], m: [9.3, 1.6, .9], t: [4.6, 1.45, 0], d: 'على الجدار الخارجي عشان تشد المارة: ثمانية أهداف، كل هدف عليه سؤال وهدية.', k: 'قطرها 1.44 م وتنفك لحالها.' , spin: 1 },
  { n: 'من فوق', orbit: 1, t: [0, .1, .4], az: .55, el: .82, r: 15.5, d: 'البوث كامل من فوق. حرّك إصبعك للدوران، وقرّب بإصبعين.', k: 'السقف مفتوح، فيشتغل داخل المولات وخارجها.' }
];
const SK = [['كريمي', '#F6F1E4'], ['خزامي', '#CFC2EE'], ['سماوي', '#A9DDF3'], ['وردي', '#FFC4D6']];

// a device without 3D graphics gets the still picture and a way to the plan, not an endless loader
function no3D() { const l = $('load'); if (!l) return; l.style.background = 'url(img/hero.jpg) center / cover'; l.style.placeContent = 'end center'; l.style.padding = '0 16px 32px'; l.innerHTML = '<span style="max-width:34ch;margin:auto;background:#fffdf6;border-radius:20px;padding:12px 20px;box-shadow:0 6px 24px #2a235040">هذا الجهاز ما يشغّل العرض ثلاثي الأبعاد. صور البوث والمخطط كاملة تحت.</span><button class="b" style="margin:auto">شوف الصور</button>'; l.querySelector('button').onclick = () => $('gal').scrollIntoView({ behavior: 'smooth' }); $('joy').style.display = 'none'; $('top').style.zIndex = 2; $('tour').style.display = $('bex').style.display = 'none'; }
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { no3D(); throw e; }
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#E9E4F4');
const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(60, 1, .05, 80);
let W = 1, H = 1, fovK = 1;
function size() {
  W = stage.clientWidth; H = stage.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75)); R.setSize(W, H, false);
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
  const a = pos.clone(), pts = [a], ins = v => Math.abs(v.x) < 4.4 && Math.abs(v.z) < 3.4 && v.y < 3; // go through the doorway, not the wall
  if (ins(a) !== ins(p)) { if (ins(p)) { if (a.y > 3 || Math.abs(a.x) > 1.2) pts.push(new THREE.Vector3(0, 1.7, 6.2)); pts.push(new THREE.Vector3(-.1, 1.55, 3.4)); } else { pts.push(new THREE.Vector3(-.1, 1.55, 3.4)); pts.push(new THREE.Vector3(.2, 1.7, 6.2)); } }
  pts.push(p.clone()); const c = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : null, T = still ? 1 : ms * (pts.length > 2 ? 1.7 : 1);
  fly = { t0: performance.now(), T, y0: yaw, dy, p0: pitch, dp: pi - pitch, at: k => c ? c.getPointAt(k) : a.clone().lerp(p, k), end };
}
function go(i) {
  cur = i; const s = S[i]; fovK = 1; setFov();
  [...$('chips').children].forEach((b, j) => { b.setAttribute('aria-current', j === i); if (j === i) { const c = $('chips'); c.scrollTo({ left: b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' }); } });
  card(s); $('joy').style.display = s.orbit ? 'none' : '';
  if (s.orbit) { fly = null; mode = 'orbit'; orb.t.set(...s.t); orb.az = s.az; orb.el = s.el; orb.r = s.r * (narrow() ? 1.65 : 1); dirty = 3; return; }
  if (exT > 0) { exT = 0; $('exr').value = 0; exUI(false); }
  const p = new THREE.Vector3(...(narrow() && s.m || s.p)), [y, pi] = look(p, new THREE.Vector3(...s.t)); flyTo(p, y, pi);
}
function card(s) {
  let x = '';
  if (s.sw) x = SK.map(([n, c]) => `<button data-c="${c}"><i style="width:18px;height:18px;border-radius:50%;background:${c};margin-inline-end:7px;box-shadow:0 0 0 1px #2a235055"></i>${n}</button>`).join('');
  if (s.eps) x = [['_ApTCH6rd8g', 'الحلقة 1'], ['3MtMfr4FLV8', 'الحلقة 2'], ['MG1qwf3vA-U', 'الحلقة 3']].map(([v, n]) => `<a href="${YT}${v}" target="_blank" rel="noopener">${n}</a>`).join('');
  if (s.nums) x = '<button data-a="nums">عدّل الأرقام</button>'; if (s.crank) x = '<button data-a="crank">لفّ العجلة</button><button data-a="places">عدّل الأماكن</button>'; if (s.spin) x = '<button data-a="spin">دوّر العجلة</button>';
  $('card').innerHTML = `<h3>${s.n}</h3><p>${s.d}</p><p class="mk">${s.k}</p>${x ? `<div class="x">${x}</div>` : ''}`;
}
$('card').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c && skin) { skin.color.set(b.dataset.c); dirty = 3; } if (b.dataset.a === 'nums') openNums(0); if (b.dataset.a === 'places') openNums(1); if (b.dataset.a === 'crank') crank(); if (b.dataset.a === 'spin') spin(); };
$('chips').innerHTML = S.map((s, i) => `<button data-i="${i}">${s.n}</button>`).join('');
$('chips').onclick = e => { const b = e.target.closest('button'); if (b) { tour(false); go(+b.dataset.i); } };

// ---------- walking
const rin = (x, z, hx, hz, r) => { const qx = Math.max(Math.abs(x) - hx + r, 0), qz = Math.max(Math.abs(z) - hz + r, 0); return Math.hypot(qx, qz) <= r && Math.abs(x) <= hx && Math.abs(z) <= hz; };
function free(x, z) {
  if (Math.abs(x) > 12 || Math.abs(z) > 15) return false;
  const door = Math.abs(x) < 1.2 && z > 2.6 && z < 4.6, exit = z > .72 && z < 1.28 && x < -3.7 && x > -5;
  if (!door && !exit) { if (!rin(x, z, 4.02, 2.85, 1.7) && rin(x, z, 4.85, 4.05, 2)) return false; }
  if (Math.abs(x - 1.9) < .98 && Math.abs(z - 1.15) < .98) return false;                       // model
  if (Math.abs(x) < 1.1 && z < -2.35 && z > -3.4) return false;                                // screen
  for (const [a, b, r] of [[3.96, -1.86, .42], [2.86, -2.96, .42], [-3.31, -2.31, .45], [-3.1, 2.1, .5], [-2.7, 2.35, .45], [2.02, 4.35, .4], [-2.02, 4.35, .4]]) if (Math.hypot(x - a, z - b) < r) return false;
  return true;
}
function step(dx, dz) { if (free(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; } else if (free(pos.x + dx, pos.z)) pos.x += dx; else if (free(pos.x, pos.z + dz)) pos.z += dz; else if (!free(pos.x, pos.z)) { pos.x += dx; pos.z += dz; } }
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
const pts = new Map(); let moved = 0, pd = 0;
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pd = 0; };
cv.onpointermove = e => {
  const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 8) tour(false);
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(pd / d); pd = d; return; }
  const k = 2.6 / Math.max(H, 500); if (mode === 'orbit') { orb.az -= dx * k * 1.6; orb.el = Math.min(1.5, Math.max(.06, orb.el + dy * k * 1.2)); } else if (!fly || moved > 8) { fly = null; yaw += dx * k; pitch = Math.max(-1.2, Math.min(1.1, pitch + dy * k)); } dirty = 2;
};
cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); pd = 0; if (moved < 8 && e.type === 'pointerup') tap(e); };
function zoom(f) { if (mode === 'orbit') orb.r = Math.min(26, Math.max(4, orb.r * f)); else { fovK = Math.min(1.15, Math.max(.4, fovK * f)); setFov(); } dirty = 2; }
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0011)); }, { passive: false });
const ray = new THREE.Raycaster();
function tap(e) {
  if (!root) return; const r = cv.getBoundingClientRect(); cam.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const h = ray.intersectObject(root, true).find(x => x.object.material.name !== 'acrylic'); if (!h) return; let o = h.object; while (o.parent && o.parent !== root) o = o.parent; const n = o.name;
  if (n === 'crank' || n.startsWith('bus')) return crank(); if (n === 'wheel') return spin(); if (n === 'screen') return nextEp();
  if ((n === 'floor' || n === 'ground' || n === 'entry' || n === 'stage') && mode === 'walk' && free(h.point.x, h.point.z)) { tour(false); const p = h.point.clone(); p.y = 1.55; flyTo(p, yaw, pitch * .4, 1100); }
}

// ---------- tour and take-apart
let touring = 0; const seq = [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11];
function tour(on) { clearTimeout(touring); touring = 0; $('tour').setAttribute('aria-pressed', !!on); if (on) { let k = 0; const nx = () => { go(seq[k]); k++; touring = k < seq.length ? setTimeout(nx, 7000) : (setTimeout(() => $('tour').setAttribute('aria-pressed', false), 100), 0); }; nx(); } }
$('tour').onclick = () => tour($('tour').getAttribute('aria-pressed') !== 'true');
let ex = 0, exT = 0;
function exUI(on) { $('bex').setAttribute('aria-pressed', on); $('ex').style.display = on ? 'flex' : 'none'; }
$('bex').onclick = () => { tour(false); if ($('bex').getAttribute('aria-pressed') === 'true') { exT = 0; $('exr').value = 0; exUI(false); return; } go(11); orb.r *= 1.25; exUI(true); exT = 1; $('exr').value = 1; $('card').innerHTML = '<h3>فك وتركيب</h3><p>كل جدار قطعة مستقلة بعرض متر، والبوابة والإضاءة والأثاث وحدات منفصلة. اسحب الشريط لتشوف التجميع.</p><p class="mk">23 موديول جدار، بوابة، كمرتين، حلقة إضاءة، والأثاث.</p>'; };
$('exr').oninput = e => { exT = +e.target.value; ex = exT; dirty = 3; };

// ---------- props
let root, skin, bus = [], cr, wheel, scr, eps = [], ep = 0, busV = .35, busA = 2.4, spinV = 0, crA = 0, ac;
function note(f, t, d = .9) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
function crank() { busV = 1.7; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .05; [0, 4, 7, 12, 11, 7, 9, 4, 5, 9, 7, 2, 4, 0].forEach((n, i) => { note(1046.5 * 2 ** (n / 12), t + i * .24); if (i % 4 === 0) note(523.25 * 2 ** (n / 12), t + i * .24, 1.4); }); } catch (e) { } }
function spin() { spinV = 7 + Math.random() * 5; }
function nextEp() { if (!eps.length || !scr) return; ep = (ep + 1) % eps.length; scr.emissiveMap = eps[ep]; scr.needsUpdate = true; dirty = 3; }
setInterval(() => { if (!document.hidden && scrollY < H) nextEp(); }, 5000);

// ---------- changeable numbers
let nums = NUMS.map(x => ({ ...x })), ntitle = 'أرقام نفتخر فيها' , nT = null, tT = null; const balls = [];
const clean = (a, t) => { nums = NUMS.map((d, i) => ({ v: String(a?.[i]?.v ?? d.v).replace(/[^0-9]/g, '').slice(0, 6), t: String(a?.[i]?.t ?? d.t).slice(0, 40) })); ntitle = String(t || 'أرقام نفتخر فيها').slice(0, 40); };
function paintNums() {
  if (!nT) return; drawNumbers(nT.image, nums, ntitle); nT.needsUpdate = true; drawTube(tT.image, nums); tT.needsUpdate = true;
  const M = new THREE.Matrix4(); balls.forEach((b, i) => { const n = +nums[i].v || 0; b.count = Math.min(77, n ? Math.max(1, Math.round(n / ballValue(n))) : 0); for (let q = 0; q < b.count; q++) { const l = Math.floor(q / 7), k = q % 7, a = k * Math.PI / 3 + l * .5, R0 = k === 6 ? 0 : .105; M.setPosition(b.userData.x + R0 * Math.cos(a), .485 + l * .088 + (k === 6 ? .03 : 0), b.userData.z - R0 * Math.sin(a)); b.setMatrixAt(q, M); } b.instanceMatrix.needsUpdate = true; }); dirty = 3;
}
async function setupNums() {
  await Promise.race([document.fonts.load('800 80px "Baloo Bhaijaan 2"', 'أ1'), new Promise(r => setTimeout(r, 4000))]).catch(() => { });
  const mk = () => { const t = new THREE.CanvasTexture(document.createElement('canvas')); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  nT = mk(); tT = mk(); drawNumbers(nT.image, nums, ntitle); drawTube(tT.image, nums);
  const old = []; root.traverse(o => { if (!o.isMesh) return; const n = o.material.name; if (n === 'i_w_num') { o.material.map = nT; o.material.needsUpdate = true; } if (n === 'i_tube') { o.material.map = tT; o.material.needsUpdate = true; } let q = o; while (q.parent && q.parent !== root) q = q.parent; if (q.name === 'tubes' && (n === 'pink' || n === 'blue')) old.push(o); });
  const tubes = root.children.find(c => c.name === 'tubes'), geo = new THREE.SphereGeometry(.05, 16, 12);
  [[14, '#F04F82'], [76, '#29A7DC']].forEach(([a, c]) => { a *= Math.PI / 180; const b = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: .5, envMapIntensity: .8 }), 77); b.userData = { x: 2.5 + 1.5 * Math.cos(a), z: -(1.5 + 1.5 * Math.sin(a)) }; b.frustumCulled = false; tubes.add(b); balls.push(b); });
  old.forEach(o => o.parent.remove(o)); paintNums();
}
// wooden model: six general places, one pin per visit
let places = PLACES.map(x => ({ ...x })), pT = null; const pins = [], SPOT = [[0, -.385], [.333, -.192], [.333, .192], [0, .385], [-.333, .192], [-.333, -.192]];
const cleanP = a => { places = PLACES.map((d, i) => ({ v: String(a?.[i]?.v ?? d.v).replace(/[^0-9]/g, '').slice(0, 5), t: String(a?.[i]?.t ?? d.t).slice(0, 26) })); };
function paintPlaces() {
  if (!pT) return; drawSigns(pT.image, places); pT.needsUpdate = true; const M = new THREE.Matrix4();
  pins.forEach(([h, s], i) => { const n = +places[i].v || 0; h.count = s.count = Math.min(20, n ? Math.max(1, Math.round(n / pinValue(n))) : 0); for (let k = 0; k < h.count; k++) { const a = (212 - 244 * k / 19) * Math.PI / 180, x = 1.9 + SPOT[i][0] + .168 * Math.cos(a), z = 1.15 - SPOT[i][1] - .168 * Math.sin(a); M.setPosition(x, .7, z); h.setMatrixAt(k, M); M.setPosition(x, .672, z); s.setMatrixAt(k, M); } h.instanceMatrix.needsUpdate = s.instanceMatrix.needsUpdate = true; }); dirty = 3;
}
function setupPlaces() {
  pT = new THREE.CanvasTexture(document.createElement('canvas')); pT.flipY = false; pT.colorSpace = THREE.SRGBColorSpace; pT.anisotropy = 8; drawSigns(pT.image, places);
  root.traverse(o => { if (o.isMesh && o.material.name === 'i_signs') { o.material.map = pT; o.material.needsUpdate = true; } });
  const town = root.children.find(c => c.name === 'town'), hg = new THREE.SphereGeometry(.0125, 14, 10), sg = new THREE.CylinderGeometry(.003, .003, .044, 8), sm = new THREE.MeshStandardMaterial({ color: '#d7d8dc', roughness: .4 });
  ['#5D50A2', '#F5A12B', '#29A7DC', '#F0453C', '#2FB597', '#F04F82'].forEach(c => { const p = [new THREE.InstancedMesh(hg, new THREE.MeshStandardMaterial({ color: c, roughness: .45, envMapIntensity: .8 }), 20), new THREE.InstancedMesh(sg, sm, 20)]; p.forEach(m => { m.frustumCulled = false; town.add(m); }); pins.push(p); });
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
const KEY = 'salim-booth-numbers';
nf.onsubmit = async e => {
  e.preventDefault(); readForm(); const s = pack(), url = location.origin + location.pathname + '#n=' + s; history.replaceState(null, '', '#n=' + s); try { localStorage.setItem(KEY, s); } catch (_) { }
  try { await navigator.clipboard.writeText(url); $('ns').textContent = 'انحفظت، والرابط انتسخ. أرسله ويفتح بنفس الأرقام.'; } catch (_) { $('ns').textContent = 'انحفظت. انسخ الرابط من شريط المتصفح وأرسله، ويفتح بنفس الأرقام.'; }
};
const fromLink = () => { let s = (location.hash.match(/^#n=([\w-]+)/) || [])[1]; if (!s) try { s = localStorage.getItem(KEY); } catch (_) { } if (s) try { unpack(s); } catch (_) { clean(NUMS); cleanP(PLACES); } };
fromLink(); addEventListener('hashchange', () => { fromLink(); paintNums(); paintPlaces(); });

// ---------- load
const TL = new THREE.TextureLoader(), tx = (u, srgb = true) => TL.loadAsync(u).then(t => { t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
async function main() {
  size(); addEventListener('resize', size); card(S[0]);
  const gl = new GLTFLoader(), bar = p => { $('lb').style.width = p * 100 + '%'; };
  const load = import('./model/booth-geometry.js').then(m => { bar(.6); const s = atob(m.default), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return gl.parseAsync(u.buffer, ''); });
  bar(.12); const [g, A, B, C, ...E] = await Promise.all([load, tx('model/lmA.jpg'), tx('model/lmB.jpg'), tx('model/lmC.jpg'), ...['ep1', 'ep2', 'ep3', 'ep0'].map(n => tx(`model/s_${n}.jpg`))]);
  root = g.scene; const LM = { A, B, C }; for (const k in LM) LM[k].channel = 1; eps = E; const cache = {}, an = R.capabilities.getMaxAnisotropy();
  root.traverse(o => {
    if (!o.isMesh) return; let q = o; while (q.parent && q.parent !== root) q = q.parent; const lm = q.userData.lm || '', key = o.material.uuid + lm + (q.name === 'memories');
    if (!cache[key]) {
      const m = o.material.clone(); m.name = o.material.name; cache[key] = m; if (m.map) m.map.anisotropy = Math.min(8, an); if (m.emissiveMap) m.emissiveMap.anisotropy = Math.min(8, an);
      const glow = m.emissiveIntensity > 0 && (m.emissive.r + m.emissive.g + m.emissive.b) > 0;
      if (m.name === 'i_amanah' || m.name === 'i_diobox') { const c = document.createElement('canvas'), im = m.map.image; c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.fillStyle = m.name === 'i_amanah' ? '#5D50A2' : '#D8AE78'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.transparent = false; m.alphaTest = 0; }
      const cord = q.name === 'memories' && m.name === 'orange';
      if (lm && !glow && !cord && m.name !== 'i_amanah' && m.name !== 'i_diobox' && m.name !== 'acrylic') { m.lightMap = LM[lm]; m.lightMapIntensity = Math.PI * LMSCALE; m.envMapIntensity = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, '')); }; }
      if (m.name === 'acrylic') { m.depthWrite = false; m.opacity = .16; m.roughness = .05; }
      if (m.name === 'ground') { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 78, 128, 128, 127); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); m.alphaMap = new THREE.CanvasTexture(c); m.transparent = true; m.depthWrite = false; o.renderOrder = -1; }
      if (m.name === 'skin') skin = m; if (m.name === 'e_screen') { scr = m; m.emissiveMap = eps[0]; }
      if (glow) m.emissiveIntensity = Math.min(m.emissiveIntensity, 2.2);
    }
    o.material = cache[key];
  });
  for (const c of root.children) {
    c.userData.o = c.position.clone(); const n = c.name; let v = [0, 0, 0];
    if (n.startsWith('wall_')) v = [c.userData.nx * 2.6, 0, -c.userData.ny * 2.6]; else if (n === 'portal') v = [0, 0, 3]; else if (n === 'logo') v = [0, 1.6, 3.6]; else if (n === 'roof') v = [0, 2.4, 0];
    else if (n === 'lightbox_R') v = [3, 0, 3.4]; else if (n === 'lightbox_L') v = [-3, 0, 3.4]; else if (n === 'wheel') v = [4, 0, 0]; else if (n === 'back_logo') v = [0, 0, -3.8]; else if (n === 'exit') v = [-3.3, 0, .2];
    else if (n === 'memories') v = [1.5, 0, .5]; else if (n === 'products') v = [-1.5, 0, 0]; else if (n === 'tree') v = [-1, 0, -1]; else if (n === 'tubes' || n === 'acrylic') v = [1, 0, -1]; else if (n === 'counter') v = [-1.1, 0, 1.1]; else if (n === 'stage') v = [0, 0, -.9];
    c.userData.v = new THREE.Vector3(...v);
    if (n === 'bus1' || n === 'bus2') bus.push(c); if (n === 'crank') cr = c;
    if (n === 'wheel') { wheel = new THREE.Group(); wheel.name = 'wheel'; }
  }
  // the disc turns; pointer and rim stay
  const wo = root.children.find(c => c.name === 'wheel'); wo.traverse(o => { if (o.isMesh && o.material.name === 'i_wheel') wheel = o; }); if (wheel.isMesh) { wheel.geometry = wheel.geometry.clone(); wheel.geometry.translate(0, -1.45, 0); wheel.position.y += 1.45; }
  scene.add(root); await setupNums(); setupPlaces(); bar(1);
  go(0); fly && (fly.T *= 1.5); R.compile(scene, cam); $('load').remove(); requestAnimationFrame(loop);
}
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (scrollY > H || document.hidden) return;
  if (fly) { let k = Math.max(0, Math.min(1, (performance.now() - fly.t0) / fly.T)); const e = k * k * k * (k * (6 * k - 15) + 10); pos.copy(fly.at(e)); yaw = fly.y0 + fly.dy * e; pitch = fly.p0 + fly.dp * e; if (k === 1) fly = null; dirty = 2; }
  const f = (keys.f || 0) - (keys.b || 0) - joy.y, r = (keys.r || 0) - (keys.l || 0) + joy.x;
  if (mode === 'walk' && (Math.abs(f) + Math.abs(r)) > .05) { fly = null; const v = 1.9 * dt, s = Math.sin(yaw), c = Math.cos(yaw); step((-s * f + c * r) * v, (-c * f - s * r) * v); pos.y += (1.55 - pos.y) * Math.min(1, dt * 5); dirty = 2; }
  if (Math.abs(ex - exT) > .001) { ex += (exT - ex) * Math.min(1, dt * 4); dirty = 2; }
  for (const c of root.children) { const u = c.userData; if (u.v && (u.v.x || u.v.y || u.v.z) && u.e !== ex) { c.position.copy(u.o).addScaledVector(u.v, ex); } u.e = ex; }
  busV += (.35 - busV) * dt * .5; if (!still || busV > .4) { busA -= busV * dt; bus.forEach((b, i) => { const a = busA + i * 2.9, x = 1.9 + .62 * Math.cos(a), z = 1.15 + .62 * Math.sin(a); b.position.set(x, .65, z); b.rotation.set(0, -a - Math.PI / 2 + Math.PI, 0); }); crA -= busV * dt * 2.2; if (cr) cr.rotation.z = crA; dirty = 2; }
  if (spinV > .02) { spinV *= Math.exp(-dt * .75); wheel.rotation.x += spinV * dt; dirty = 2; }
  if (dirty > 0) { dirty--; apply(); R.render(scene, cam); }
}
const LMSCALE = 2.2;
main().catch(e => { console.error(e); no3D(); });
window.__b = { go, S, set(p, t) { fly = null; mode = 'walk'; pos.set(...p);[yaw, pitch] = look(pos, new THREE.Vector3(...t)); dirty = 3; }, info: () => R.info.render };
