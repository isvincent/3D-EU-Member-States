// 水池地圖：各國是從池中升起的石臺，依年份、歐元區、申根區、候選國切換
import { T, gsap, G, Batch, prep, mat, screen, gauge, flagpole, water, rng, FONT, clamp } from '../core/kit.js';
import { car, cargo, facade, trees, gulls } from '../core/props.js';
import { crowd } from '../core/people.js';
import { M, NAMES, CAND, GDP, membersAt } from '../data.js';
const COL = { mem: '#2f55b8', new: '#f0b41e', non: '#cfc6b0', left: '#b04a35', cand: '#1f8f86', app: '#7cc0b6', euro: '#e0a01c', sch: '#5a49b5', schx: '#a79be0', dim: '#93a6d6' };
export async function map(z) {
  const D = await (await fetch('data/europe.json')).json(), S = 1, b = new Batch(), OX = -3.6, OZ = -.5; // 地圖中心位移
  z.home = { p: [4, 25, 30], t: [0, 0, .5] }; z.limits = { min: 4, max: 62, low: 1 }; z.env = { top: '#4583c8', hor: '#d9e6ee', cloud: .5, sunP: [-20, 30, 16], sunI: 2.7, shadow: 27, hemi: .5, envI: .7 };
  z.sound = [{ noise: 'pink', f: 700, g: .05, lfo: .12 }, { noise: 'white', f: 2600, type: 'bandpass', g: .012, lfo: .3 }];
  /* 廣場與水池 */
  const W = 33, H = 28; b.box(150, .3, 130, 0, -.55, 0, 'paving', '#cfc9bd'); for (const s of [-1, 1]) { b.rbox(W + 2.4, .5, 1.1, 0, -.15, s * (H / 2 + .55), 'stone', '#e9e5da', undefined, .08).rbox(1.1, .5, H, s * (W / 2 + .55), -.15, 0, 'stone', '#e9e5da', undefined, .08); }
  b.box(W, .1, H, 0, -.38, 0, 'matte', '#4d8fae'); const w = water(W, H, { color: '#5aa3c0', rough: .06, scale: .22, opacity: .72 }); w.position.y = -.08; z.add(w);
  /* 後方的歐洲區辦公大樓（弧形玻璃量體） */
  for (let k = 0; k < 9; k++) { const a = (k - 4) * .17, R = 62; const x = Math.sin(a) * R, zz = 20 - Math.cos(a) * R; b.box(10.2, 17, 7, x, 8, zz, 'concrete', '#c9ced1', [0, -a, 0]); for (let f = 0; f < 8; f++) b.box(9.9, 1.15, 7.2, x, 1.6 + f * 2, zz, 'gloss', '#35506a', [0, -a, 0]); }
  facade(b, 14, 11, 9, -46, -18, { c: '#d8bd97', fl: 4, col: 6, roof: '#6a5145' }); facade(b, 12, 13, 9, -47, -4, { c: '#e2d6bf', fl: 4, col: 5, roof: '#4e5760' }); facade(b, 14, 11, 9, 47, -16, { c: '#c98f72', fl: 4, col: 6, roof: '#54433b' }); facade(b, 12, 14, 9, 48, -2, { c: '#e6dfcf', fl: 5, col: 5, roof: '#4e5760' });
  /* 十二顆星 */
  const st = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .36 : .92; st.push([Math.cos(a) * r, Math.sin(a) * r]); } const sg = prep(G.ext(st, .16, .04), { c: '#f2bb22', p: [0, 0, -.08] }), stars = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, x = Math.sin(a) * 21.5, zz = -Math.cos(a) * 17.6; b.cyl(.5, .62, .7, x, -.05, zz, 'stone', '#dcd8ce', undefined, 24); const m = new T.Mesh(sg, mat('gold')); m.castShadow = true; m.position.set(x, 1.35, zz); z.add(m); z.pick(m, { name: '十二顆星之一', info: '歐盟旗的星星固定是十二顆，象徵完整與團結，與會員國數量無關。旗幟在 1955 年由歐洲理事會先採用，1985 年成為歐洲共同體的旗幟。', fx: 'star', act: o => gsap.to(o.rotation, { y: '+=6.2832', duration: 1.6, ease: 'power2.out' }) }); stars.push(m); }
  z.tick((t) => stars.forEach((s, i) => { s.position.y = 1.35 + Math.sin(t * 1.2 + i * .52) * .06; }));
  trees(z, Array.from({ length: 26 }, (_, i) => [(i % 2 ? 1 : -1) * (29 + (i % 3) * 3.4), -.4, -20 + Math.floor(i / 2) * 3.6, i, 1.1 + (i % 4) * .18]));
  z.add(b.build());
  /* 各國石臺 */
  const C = {}; const root = new T.Group(); root.position.set(OX, -.06, OZ); z.add(root);
  for (const k in D) {
    const gs = D[k].p.map(rs => { const mk = r => { const a = []; for (let i = 0; i < r.length; i += 2) a.push(new T.Vector2(r[i], r[i + 1])); return a; }; const s = new T.Shape(mk(rs[0])); rs.slice(1).forEach(h => s.holes.push(new T.Path(mk(h)))); return prep(new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), { r: [-Math.PI / 2, 0, 0], uv: .35 }); });
    const g = gs.length > 1 ? T.BGU.mergeGeometries(gs) : gs[0], m = new T.Mesh(g, new T.MeshStandardMaterial({ color: COL.non, map: mat('plaster').map, roughness: .7 })); m.castShadow = m.receiveShadow = true; m.scale.y = .14; root.add(m); const c = C[k] = { m, h: .14, col: COL.non };
    if (NAMES[k]) { const cap = D[k].k || D[k].c; c.anchor = new T.Object3D(); c.anchor.position.set(cap[0], .3, -cap[1]); root.add(c.anchor); c.label = z.label(NAMES[k], c.anchor, { on: false, cls: 'sm' }); c.label.dy = .1; if (D[k].k && k !== 'dd') { const f = flagpole(k, 1.75, .92); f.position.set(cap[0], 0, -cap[1]); f.scale.setScalar(.001); f.visible = false; root.add(f); c.flag = f; } }
    z.pick(m, { name: () => NAMES[k === 'dd' ? 'de' : k] || '非會員國', info: () => info(k), act: () => { gsap.fromTo(m.scale, { y: c.h + .25 }, { y: c.h, duration: .7, ease: 'bounce.out' }); z.onCountry?.(k); } });
    if (typeof z.picks.at(-1).userData.pick.name === 'function') z.picks.at(-1).userData.pick.name = NAMES[k === 'dd' ? 'de' : k] || '其他地區';
  }
  function info(k) { if (M[k]) { const m = M[k]; return `${m[2]}加入，人口約 ${(m[3] / 1e4).toFixed(0)} 萬，歐洲議會 ${m[4]} 席。${m[5] ? `${m[5]} 年採用歐元` : '未採用歐元'}，${m[6] ? `${m[6]} 年起實施申根` : '不在申根區'}。`; } if (k === 'dd') return '東德在 1990 年 10 月 3 日併入西德，因此直接成為歐洲共同體的一部分，沒有經過入會談判。'; if (CAND[k]) return `<b>${CAND[k][0]}</b> ${CAND[k][1]}`; return { gb: '1973 年加入，2020 年 1 月 31 日離開，是唯一退出的會員國。', no: '1972 年和 1994 年兩次公投都否決加入，但透過歐洲經濟區參與單一市場，也在申根區內。', ch: '1992 年申請後，公投否決歐洲經濟區，申請擱置，2016 年正式撤回。改以雙邊協議與歐盟往來，在申根區內。', is: '2009 年申請，2013 年凍結。2026 年 8 月 29 日公投以 52.8% 否決重啟談判。在申根區與歐洲經濟區內。', ru: '不是候選國。2022 年全面入侵烏克蘭後，歐盟對其實施大規模制裁。', ma: '1987 年曾提出申請，因不被視為歐洲國家而遭拒。', dz: '1957 年簽羅馬條約時仍屬法國，條約部分條款適用於此；1962 年獨立後離開。' }[k] || '不在歐盟擴大議程上。'; }
  const paint = (k, col, h, d = 1.1) => { const c = C[k]; if (!c) return; c.h = h; const q = new T.Color(col); q.offsetHSL(0, 0, (((k.charCodeAt(0) * 7 + k.charCodeAt(1) * 3) % 5) - 2) * (col === COL.non ? .028 : .016)); z.to(c.m.material.color, { r: q.r, g: q.g, b: q.b, duration: d }); z.to(c.m.scale, { y: h, duration: d, ease: 'power2.out' }); if (c.anchor) z.to(c.anchor.position, { y: h + .16, duration: d }); };
  const fl = (k, on, delay = 0) => { const f = C[k]?.flag; if (!f) return; if (on) { f.visible = true; f.position.y = C[k].h; z.to(f.scale, { x: 1, y: 1, z: 1, duration: .8, delay, ease: 'back.out(1.6)' }); } else if (f.visible) z.to(f.scale, { x: .001, y: .001, z: .001, duration: .4, onComplete: () => { f.visible = false; } }); };
  const names = l => { for (const k in C) if (C[k].label) C[k].label.on = l === 'mem' ? cur.has(k) : (l || []).includes(k); };
  let cur = new Set(), year = 1950;
  /* 大型顯示器與儀表 */
  const scr = screen(13, 4.9, (g, w, h, s) => { g.fillStyle = '#14296b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4c430'; g.font = `900 ${h * .52}px ${FONT}`; g.textBaseline = 'middle'; g.fillText(s.y || '1950', w * .04, h * .42); g.fillStyle = '#fff'; g.font = `700 ${h * .115}px ${FONT}`; g.fillText(s.t || '', w * .045, h * .82, w * .9); g.textAlign = 'right'; g.font = `900 ${h * .4}px ${FONT}`; g.fillText(s.n ?? '0', w * .82, h * .4); g.font = `700 ${h * .12}px ${FONT}`; g.fillText('個會員國', w * .97, h * .5); }, { px: 1024, frameColor: '#27345c' }); z.add(scr, 0, 4.2, -21.4); const sb = new Batch(); for (const s of [-5, 5]) sb.box(.35, 4, .35, s, 1.4, -21.6, 'steel', '#5e6878'); z.add(sb.build());
  const g1 = gauge({ label: '會員國', unit: '國', min: 0, max: 30, r: 1 }), g2 = gauge({ label: '人口', unit: '億人', min: 0, max: 6, r: 1 }); z.add(g1, -9.6, 3.2, -20.6, .22); z.add(g2, 9.6, 3.2, -20.6, -.22); const gb = new Batch(); for (const s of [-9.6, 9.6]) gb.cyl(.1, .14, 3.4, s, 1.1, -20.8, 'steel', '#5e6878').cyl(1.02, 1.02, .1, s, 3.2, -20.72, 'steel', '#39434f', [Math.PI / 2, 0, 0], 32); z.add(gb.build());
  const POP = { 1950: 0, 1952: 1.6, 1973: 2.57, 1981: 2.71, 1986: 3.22, 1990: 3.44, 1995: 3.72, 2004: 4.57, 2007: 4.95, 2013: 5.05, 2020: 4.47, 2026: 4.52 };
  z.acts.reset = () => { names([]); };
  z.acts.year = (y, title, hl, nm = true) => { year = y; const mem = membersAt(y), nw = hl || Object.keys(M).filter(k => M[k][1] === y); cur = new Set(mem); for (const k in C) { const kk = k === 'dd' ? 'de' : k, is = cur.has(kk) && (k !== 'dd' || y >= 1990), n = nw.includes(k) || (k === 'dd' && nw.includes('dd')); paint(k, n && is ? COL.new : is ? COL.mem : k === 'gb' && y >= 2020 ? COL.left : COL.non, is ? (n ? .62 : .44) : .14); if (C[k].flag) fl(k, is, n ? .6 : 0); } scr.userData.redraw({ y: String(y), n: mem.length, t: title || '' }); g1.userData.set(mem.length); const p = Object.keys(POP).filter(v => v <= y).at(-1); g2.userData.set(POP[p] || 0); if (nm) names(nw.length ? nw : []); z.onYear?.(y); };
  z.acts.tint = (list, col = 'new', h = .5) => { list.forEach(k => paint(k, COL[col] || col, h)); };
  z.acts.names = names; z.acts.flags = (l, on = true) => l.forEach((k, i) => fl(k, on, i * .12));
  z.acts.pulse = l => l.forEach((k, i) => { const c = C[k]; z.to(c.m.scale, { y: c.h + .3, duration: .5, delay: .8 + i * .25, yoyo: true, repeat: 3, ease: 'sine.inOut' }); });
  z.acts.layer = (n) => { z.acts.year(2026, { euro: '歐元區：21 個會員國', schengen: '申根區：29 國，含 4 個非會員國', cand: '候選國 9 個，申請國 1 個', gdp: '人均 GDP，歐盟平均＝100' }[n] || '現在的歐洲聯盟', [], false); for (const k in M) { let c = COL.mem, h = .44; if (n === 'euro') { c = M[k][5] ? COL.euro : COL.dim; h = M[k][5] ? .5 : .3; } if (n === 'schengen') { c = M[k][6] ? COL.sch : COL.dim; h = M[k][6] ? .5 : .28; } if (n === 'cand') c = COL.dim; paint(k, c, h); if (k === 'de') paint('dd', c, h); } if (n === 'schengen')['no', 'ch', 'is'].forEach(k => paint(k, COL.schx, .5)); if (n === 'cand') { for (const k in CAND) { paint(k, k === 'xk' ? COL.app : COL.cand, .56); fl(k, true, .3); } for (const k in M) fl(k, false); names(Object.keys(CAND)); } };
  z.acts.height = data => { z.acts.year(2026, '人均 GDP（購買力標準），歐盟平均＝100', [], false); for (const k in M) { const v = data[k]; if (v) paint(k, new T.Color('#cfe0fb').lerp(new T.Color('#123f94'), clamp((v - 60) / 45)).getStyle(), v / 100 * 1.3); else paint(k, '#c7ccd6', .2); fl(k, false); } names(Object.keys(data)); };
  z.C = C;
  /* 會動、可拖曳的船 */
  const r = rng(5); for (const [x, zz, s, col] of [[-11.8, 4.6, 1.7, '#1f3b5c'], [-13.6, -4, 1.4, '#7a2f28'], [1.2, 10.6, 1.4, '#2c5d50'], [-5.8, -6, 1.3, '#344'], [12.8, 6.2, 1.3, '#5b3a6b']]) { const sh = cargo({ L: s, color: col, seed: 3 + x }); sh.position.set(x, -.12, zz); sh.rotation.y = r() * 6; z.add(sh); z.pick(sh, { name: '貨船模型（可拖曳）', info: '拖著它在池中移動。單一市場讓貨物在會員國之間不必報關，歐盟內部貨物貿易從 2002 年約 1.0 兆歐元，增加到 2025 年約 2.65 兆歐元。', drag: { r: 2.2 }, fx: 'horn' }); z.tick(t => { sh.rotation.z = Math.sin(t * 1.1 + x) * .04; }); }
  /* 參觀者 */
  const P = (o, x, zz, ry, n, l) => z.person(o, x, -.4, zz, ry, n, l);
  P({ sex: 'f', top: '#1f3f86', bottom: '#232a3a', hair: '#5a3b26', style: 'suit', shirt: '#fff', pose: 'stand', badge: '#f2bb22' }, 12.6, 16.4, 2.8, '導覽員', ['歡迎來到地圖水池。藍色是會員國，金色是這一年剛加入的國家。', '點任何一塊石臺，就能看到那個國家的加入年份、人口和議席。', '地圖上的國家高低不是海拔，是我們用來表示會員身分的。']);
  P({ sex: 'm', top: '#8b6b45', bottom: '#3d4552', hair: '#b9b5ae', skin: 1, glasses: true, style: 'suit', tie: '#355' }, -14.8, 16.2, 2.5, '歷史老師', ['我出生時，這裡只有六個國家。現在是二十七個。', '別忘了，擴大從來不是必然，挪威人就投票說了兩次不。']);
  P({ sex: 'f', top: '#c65a3b', bottom: '#2c4a6d', style: 'tee', hair: '#1c1512', skin: 3 }, 15.6, 15.2, 3.4, '交換學生', ['我在波蘭讀書，在葡萄牙實習，兩邊的學分都算數。', '伊拉斯謨計畫從 1987 年開始，幫很多學生到別國念書。']);
  const wk = P({ sex: 'm', top: '#3d6b56', bottom: '#29303b', style: 'tee', skin: 2 }, 0, 0, 0, '路過的居民', ['我每天散步經過，看著石臺一塊一塊升起來。']); wk.walk([[-20, -.4, 19], [20, -.4, 19.6], [22.6, -.4, -14], [23, -.4, 18]], 1.2);
  const wk2 = P({ sex: 'f', top: '#6b4a7a', bottom: '#4b3a5c', style: 'dress', hair: '#8a5a30' }, 0, 0, 0, '市民', ['我護照上寫的是歐洲聯盟，下面才是國名。']); wk2.walk([[21, -.4, 18.4], [-21, -.4, 18.2], [-22.8, -.4, -14], [-22.4, -.4, 17]], 1);
  const cl = []; for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; cl.push([s * (24.5 + r() * 3.5), -.4, -14 + r() * 32, -s * 1.57 + r() * .8, .92 + r() * .12, ['#44566e', '#7b4b3c', '#a98f5d', '#4d6b57', '#86808c', '#2e3850'][i % 6]]); } z.add(crowd(cl));
  gulls(z, 7, { r: 18, h: 10 });
  z.acts.year(1950, '', [], false); z.clearTweens(); for (const k in C) { C[k].m.scale.y = C[k].h; }
}
