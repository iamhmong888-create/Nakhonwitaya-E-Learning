/* ===== แกนกลางของแพลตฟอร์ม: ฐานข้อมูล + เครื่องมือ + การคำนวณคะแนน ===== */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const num = v => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const r1 = n => Math.round(n * 10) / 10;
const pct = (a, b) => b ? r1(a / b * 100) : 0;
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const sd = a => { if (a.length < 2) return 0; const m = avg(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const thaiDate = d => new Date(d).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });

function toast(msg) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
}

/* ---------- ฐานข้อมูล (localStorage หรือ Firebase Firestore) ---------- */
const COLS = ['settings', 'subjects', 'students', 'results', 'affective', 'exams', 'activities', 'actResults', 'surveys', 'plans', 'unitNotes', 'reports', 'classes', 'terms', 'teachers'];
const DB = {
  mode: 'local', fs: null, cache: {},
  async init() {
    if (window.FIREBASE_CONFIG) {
      try {
        await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
        firebase.initializeApp(window.FIREBASE_CONFIG);
        this.fs = firebase.firestore(); this.mode = 'firebase';
      } catch (e) { console.error(e); alert('เชื่อมต่อ Firebase ไม่สำเร็จ จะใช้โหมดเก็บในเครื่องแทน'); }
    }
    if (this.mode === 'local' && !lsGet('cp_seeded')) { await seedDemo(); lsSet('cp_seeded', 1); }
    if (this.mode === 'firebase') {
      const s = await this.fs.collection('settings').doc('main').get();
      if (!s.exists) await seedDemo();
    }
    const st = await this.get('settings', 'main');
    if (st && st.school === 'สกร.ระดับ' + 'อำเภอเทิง') await this.put('settings', { ...st, school: 'โรงเรียนนครวิทยาคม' });
  },
  async list(col) {
    if (this.cache[col]) return this.cache[col];
    let arr;
    if (this.mode === 'firebase') { const snap = await this.fs.collection(col).get(); arr = snap.docs.map(d => d.data()); }
    else arr = Object.values(lsGet('cp_' + col) || {});
    this.cache[col] = arr; return arr;
  },
  async get(col, id) { return (await this.list(col)).find(x => x.id === id) || null; },
  async put(col, obj) {
    if (!obj.id) obj.id = uid(col.slice(0, 3));
    obj.updatedAt = Date.now();
    if (this.mode === 'firebase') await this.fs.collection(col).doc(obj.id).set(JSON.parse(JSON.stringify(obj)));
    else { const all = lsGet('cp_' + col) || {}; all[obj.id] = obj; lsSet('cp_' + col, all); }
    delete this.cache[col]; return obj;
  },
  async putMany(col, arr) {
    if (!arr.length) return;
    arr.forEach(o => { if (!o.id) o.id = uid(col.slice(0, 3)); o.updatedAt = Date.now(); });
    if (this.mode === 'firebase') {
      for (let i = 0; i < arr.length; i += 400) { const b = this.fs.batch(); arr.slice(i, i + 400).forEach(o => b.set(this.fs.collection(col).doc(o.id), JSON.parse(JSON.stringify(o)))); await b.commit(); }
    } else { const all = lsGet('cp_' + col) || {}; arr.forEach(o => all[o.id] = o); lsSet('cp_' + col, all); }
    delete this.cache[col];
  },
  async remove(col, id) {
    if (this.mode === 'firebase') await this.fs.collection(col).doc(id).delete();
    else { const all = lsGet('cp_' + col) || {}; delete all[id]; lsSet('cp_' + col, all); }
    delete this.cache[col];
  },
  refresh() { this.cache = {}; }
};
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }

async function getSettings() {
  return (await DB.get('settings', 'main')) || { id: 'main', school: 'โรงเรียนนครวิทยาคม', year: '2569', term: '2', remedial: DEFAULT_REMEDIAL };
}

/* ---------- แบบทดสอบ: แปลงข้อความ <-> ข้อสอบ ----------
   รูปแบบ: แต่ละข้อคั่นด้วยบรรทัดว่าง บรรทัดแรกคือคำถาม บรรทัดต่อไปคือตัวเลือก ใส่ * หน้าตัวเลือกที่ถูก */
function parseQuiz(text) {
  return String(text || '').split(/\n\s*\n/).map(b => b.split('\n').map(s => s.trim()).filter(Boolean)).filter(l => l.length >= 3).map(l => {
    const q = l[0].replace(/^\d+[\.\)]\s*/, '');
    let ans = 0; const choices = l.slice(1).map((c, i) => { if (c.startsWith('*')) { ans = i; c = c.slice(1).trim(); } return c.replace(/^[ก-ง๑-๔a-dA-D1-4][\.\)]\s*/, ''); });
    return { q, choices, ans };
  });
}
const quizToText = qs => (qs || []).map(x => [x.q, ...x.choices.map((c, i) => (i === x.ans ? '*' : '') + c)].join('\n')).join('\n\n');

function renderQuiz(box, qs, opts = {}) {
  if (!qs || !qs.length) { box.innerHTML = '<p class="muted">ยังไม่มีข้อคำถาม</p>'; return; }
  const name = uid('q');
  box.innerHTML = qs.map((x, i) => `<div class="q"><p>${i + 1}. <span class="zh">${esc(x.q)}</span></p>${x.choices.map((c, j) => `<label class="ch"><input type="radio" name="${name}_${i}" value="${j}"> <span class="zh">${'กขคงจฉ'[j]}. ${esc(c)}</span></label>`).join('')}</div>`).join('') +
    (opts.done ? `<div class="note">คุณทำแบบทดสอบนี้แล้ว ได้ <b>${opts.done.score}/${opts.done.total}</b> คะแนน ${opts.allowRetry ? '(ทำใหม่ได้ ระบบจะเก็บคะแนนครั้งล่าสุด)' : ''}</div>` : '') +
    (opts.done && !opts.allowRetry ? '' : `<button class="btn">ส่งคำตอบ</button>`);
  const b = $('button', box); if (!b) return;
  b.onclick = async () => {
    let score = 0, blank = 0;
    qs.forEach((x, i) => {
      const sel = $(`input[name="${name}_${i}"]:checked`, box);
      if (!sel) blank++;
      const labels = $$(`input[name="${name}_${i}"]`, box).map(e => e.parentElement);
      labels[x.ans].classList.add('right');
      if (sel && +sel.value === x.ans) score++; else if (sel) sel.parentElement.classList.add('wrong');
    });
    if (blank && !confirm(`ยังไม่ได้ตอบ ${blank} ข้อ ต้องการส่งเลยหรือไม่?`)) { $$('.right,.wrong', box).forEach(e => e.classList.remove('right', 'wrong')); return; }
    b.disabled = true; b.textContent = `ได้ ${score}/${qs.length} คะแนน`;
    if (opts.onSubmit) await opts.onSubmit(score, qs.length);
  };
}

function videoEmbed(url) {
  if (!url) return '';
  let m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  if (m) return `<div class="video"><iframe src="https://www.youtube.com/embed/${m[1]}" allowfullscreen></iframe></div>`;
  m = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (m) return `<div class="video"><iframe src="https://drive.google.com/file/d/${m[1]}/preview" allowfullscreen></iframe></div>`;
  return `<p><a class="btn o" href="${esc(url)}" target="_blank" rel="noopener">▶ เปิดสื่อวิดีโอ</a></p>`;
}

/* ---------- การคำนวณคะแนน ---------- */
const GRADE_TABLE = [[80, '4'], [75, '3.5'], [70, '3'], [65, '2.5'], [60, '2'], [55, '1.5'], [50, '1'], [0, '0']];
const gradeOf = p => GRADE_TABLE.find(g => p >= g[0])[1];
const lessonsOf = sub => (sub.units || []).flatMap(u => (u.lessons || []).map(l => ({ ...l, unitId: u.id, unitTitle: u.title })));

function lessonRow(sub, l, stuId, results) {
  const r = results.find(x => x.id === stuId + '_' + l.id) || {};
  const mx = { pre: (l.pre || []).length, post: (l.post || []).length, ex: (l.exercise || []).length, work: num(l.workMax) };
  return { lesson: l, r, mx,
    pre: r.pre ?? null, post: r.post ?? null, ex: r.ex ?? null,
    work: r.workScore ?? null, sent: !!(r.work && r.work.link || r.work && r.work.note),
    got: num(r.post) + num(r.ex) + num(r.workScore), max: mx.post + mx.ex + mx.work };
}
function unitRow(sub, u, stuId, results, aff) {
  const rows = (u.lessons || []).map(l => lessonRow(sub, l, stuId, results));
  const a = aff.find(x => x.id === stuId + '_' + u.id);
  const affMax = num(sub.affMax || 10);
  const affScore = a ? num(a.score) : null;
  const got = rows.reduce((s, x) => s + x.got, 0) + num(affScore);
  const max = rows.reduce((s, x) => s + x.max, 0) + affMax;
  const sent = rows.filter(x => x.sent).length, needWork = rows.filter(x => x.mx.work > 0).length;
  return { unit: u, rows, affScore, affMax, got, max, sent, needWork };
}
function subjectSummary(sub, stuId, D) {
  const units = (sub.units || []).map(u => unitRow(sub, u, stuId, D.results, D.affective));
  const got = units.reduce((s, x) => s + x.got, 0), max = units.reduce((s, x) => s + x.max, 0);
  const ex = D.exams.find(x => x.id === stuId + '_' + sub.id) || {};
  const wC = num(sub.wCollect ?? 60), wM = num(sub.wMid ?? 20), wF = num(sub.wFinal ?? 20);
  const collect = max ? got / max * wC : 0;
  const mid = ex.mid != null && ex.mid !== '' ? num(ex.mid) / num(sub.maxMid || 20) * wM : 0;
  const fin = ex.final != null && ex.final !== '' ? num(ex.final) / num(sub.maxFinal || 20) * wF : 0;
  const total = r1(collect + mid + fin);
  return { sub, units, got, max, collect: r1(collect), mid: ex.mid, final: ex.final, midW: r1(mid), finW: r1(fin), total, grade: gradeOf(total), wC, wM, wF, remark: (ex.remark || '').trim(),
    gradeShow: ['ร', 'มส', 'มผ', 'ผ'].includes((ex.remark || '').trim()) ? ex.remark.trim() : gradeOf(total) };
}
async function loadAll() {
  const D = {};
  await Promise.all(COLS.map(async c => D[c] = await DB.list(c)));
  D.settings = D.settings.find(x => x.id === 'main') || await getSettings();
  return D;
}
const studentLabel = s => `${s.name} (${s.grade} เลขที่ ${s.no})`;
const sortStudents = arr => [...arr].sort((a, b) => a.grade.localeCompare(b.grade, 'th') || num(a.no) - num(b.no));
const gradesOf = students => [...new Set(students.map(s => s.grade))].sort((a, b) => a.localeCompare(b, 'th'));

/* ตารางคะแนนของนักเรียน 1 คน (ใช้ทั้งหน้าผู้เรียนและผู้สอน) */
function studentScoreHTML(stu, D, view) {
  const subs = D.subjects.filter(s => s.grade === stu.grade);
  if (!subs.length) return '<p class="muted">ยังไม่มีรายวิชาสำหรับชั้นนี้</p>';
  const cell = (v, m) => v == null || v === '' ? '<span class="muted">–</span>' : `${v}/${m}`;
  if (view === 'lesson') return subs.map(sub => `<h3>${esc(sub.name)} · ภาค ${esc(sub.term)}/${esc(sub.year)}</h3><div class="tw"><table><tr><th class="l">บทเรียน</th><th>ก่อนเรียน</th><th>หลังเรียน</th><th>แบบฝึกหัด</th><th>ส่งงาน</th><th>คะแนนงาน</th><th>รวมเก็บ</th></tr>` +
    lessonsOf(sub).map(l => { const x = lessonRow(sub, l, stu.id, D.results); return `<tr><td class="l">${esc(l.title)}</td><td>${cell(x.pre, x.mx.pre)}</td><td>${cell(x.post, x.mx.post)}</td><td>${cell(x.ex, x.mx.ex)}</td><td>${x.mx.work ? (x.sent ? '<span class="pill p-ok">ส่งแล้ว</span>' : '<span class="pill p-bad">ยังไม่ส่ง</span>') : '–'}</td><td>${x.mx.work ? cell(x.work, x.mx.work) : '–'}</td><td><b>${r1(x.got)}/${x.max}</b></td></tr>`; }).join('') + '</table></div>').join('');
  if (view === 'unit') return subs.map(sub => { const S = subjectSummary(sub, stu.id, D); return `<h3>${esc(sub.name)}</h3><div class="tw"><table><tr><th class="l">หน่วยการเรียนรู้</th><th>คะแนนเก็บบทเรียน</th><th>จิตพิสัย</th><th>ส่งงาน</th><th>รวม</th><th>ร้อยละ</th><th class="l">ความก้าวหน้า</th></tr>` +
    S.units.map(u => { const p = pct(u.got, u.max); return `<tr><td class="l">${esc(u.unit.title)}</td><td>${r1(u.got - num(u.affScore))}/${u.max - u.affMax}</td><td>${cell(u.affScore, u.affMax)}</td><td>${u.sent}/${u.needWork}</td><td><b>${r1(u.got)}/${u.max}</b></td><td>${p}</td><td class="l"><div class="bar"><i style="width:${p}%"></i></div></td></tr>`; }).join('') + '</table></div>'; }).join('');
  if (view === 'term') return subs.map(sub => { const S = subjectSummary(sub, stu.id, D); return `<h3>${esc(sub.name)} · ภาคเรียนที่ ${esc(sub.term)}/${esc(sub.year)}</h3><div class="tw"><table><tr><th>คะแนนเก็บ (${S.wC})</th><th>กลางภาค (${S.wM})</th><th>ปลายภาค (${S.wF})</th><th>รวม (100)</th><th>ระดับผลการเรียน</th></tr><tr><td>${S.collect}</td><td>${S.midW}</td><td>${S.finW}</td><td><b>${S.total}</b></td><td><span class="pill ${+S.grade >= 1 ? 'p-ok' : 'p-bad'}">${S.grade}</span></td></tr></table></div>`; }).join('');
  if (view === 'year') {
    const years = [...new Set(subs.map(s => s.year))];
    return years.map(y => { const ss = subs.filter(s => s.year === y).map(s => subjectSummary(s, stu.id, D)); return `<h3>ปีการศึกษา ${esc(y)}</h3><div class="tw"><table><tr><th class="l">รายวิชา</th><th>ภาคเรียน</th><th>คะแนนรวม</th><th>ระดับผลการเรียน</th></tr>${ss.map(S => `<tr><td class="l">${esc(S.sub.name)}</td><td>${esc(S.sub.term)}</td><td>${S.total}</td><td>${S.grade}</td></tr>`).join('')}<tfoot><tr><td class="l">เฉลี่ยทั้งปี</td><td></td><td>${r1(avg(ss.map(s => s.total)))}</td><td>${r1(avg(ss.map(s => +s.grade))).toFixed(2)}</td></tr></tfoot></table></div>`; }).join('');
  }
  if (view === 'exam') return `<div class="tw"><table><tr><th class="l">รายวิชา</th><th>ภาคเรียน</th><th>สอบกลางภาค</th><th>สอบปลายภาค</th></tr>${subs.map(sub => { const S = subjectSummary(sub, stu.id, D); return `<tr><td class="l">${esc(sub.name)}</td><td>${esc(sub.term)}/${esc(sub.year)}</td><td>${cell(S.mid, sub.maxMid || 20)}</td><td>${cell(S.final, sub.maxFinal || 20)}</td></tr>`; }).join('')}</table></div>`;
  return '';
}

/* ---------- แบบประเมินความพึงพอใจ ---------- */
const SURVEY_ITEMS = [
  ['ด้านเนื้อหา', 'เนื้อหาบทเรียนภาษาจีนเหมาะสมกับระดับของผู้เรียน'],
  ['ด้านเนื้อหา', 'เนื้อหานำไปใช้ในชีวิตประจำวันได้'],
  ['ด้านการจัดกิจกรรม', 'กิจกรรมการเรียนรู้น่าสนใจ สนุก และหลากหลาย'],
  ['ด้านการจัดกิจกรรม', 'ผู้สอนอธิบายชัดเจน เปิดโอกาสให้ซักถาม'],
  ['ด้านสื่อและเทคโนโลยี', 'สื่อวิดีโอ/เกมช่วยให้เข้าใจบทเรียนมากขึ้น'],
  ['ด้านสื่อและเทคโนโลยี', 'แพลตฟอร์มออนไลน์ใช้งานง่าย สะดวก'],
  ['ด้านการวัดและประเมินผล', 'แบบฝึกหัดและแบบทดสอบสอดคล้องกับเนื้อหา'],
  ['ด้านการวัดและประเมินผล', 'การแจ้งคะแนนและผลการเรียนชัดเจน โปร่งใส'],
  ['ด้านผู้เรียน', 'ผู้เรียนมีความรู้และทักษะภาษาจีนเพิ่มขึ้น'],
  ['ด้านผู้เรียน', 'ผู้เรียนมีเจตคติที่ดีต่อการเรียนภาษาจีน']
];
const likertLevel = m => m >= 4.51 ? 'มากที่สุด' : m >= 3.51 ? 'มาก' : m >= 2.51 ? 'ปานกลาง' : m >= 1.51 ? 'น้อย' : 'น้อยที่สุด';

/* ---------- พิมพ์ / บันทึก PDF ---------- */
function printDoc(title, body) {
  const w = window.open('', '_blank');
  if (!w) { alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณาอนุญาต pop-up'); return; }
  const wordUrl = URL.createObjectURL(wordBlob(title, body));
  const fname = safeName(title);
  w.document.write(`<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&family=Noto+Sans+SC&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:2cm 2cm 2cm 2.5cm}body{font-family:'Sarabun','Noto Sans SC',sans-serif;font-size:16pt;line-height:1.5;color:#000}
${DOC_CSS}.cover{text-align:center;padding-top:30vh}.noprint{position:fixed;top:10px;right:10px;display:flex;gap:8px}.noprint a,.noprint button{padding:10px 18px;background:#F97316;color:#fff;border:0;border-radius:8px;font-size:15px;cursor:pointer;text-decoration:none;font-family:inherit}.noprint a{background:#fff;color:#EA580C;border:2px solid #F97316}@media print{.noprint{display:none}}
</style></head><body><div class="noprint"><a href="${wordUrl}" download="${fname}.doc">⬇ ดาวน์โหลด Word</a><button onclick="print()">🖨 พิมพ์ / บันทึกเป็น PDF</button></div>${body}</body></html>`);
  w.document.close();
}
const DOC_CSS = `h1{font-size:20pt;text-align:center;margin:0 0 6px}h2{font-size:17pt;margin:18px 0 6px}h3{font-size:16pt;margin:12px 0 4px}
.sub{text-align:center;margin-bottom:16px}table{border-collapse:collapse;width:100%;font-size:14pt;margin:6px 0}th,td{border:1px solid #000;padding:4px 6px;text-align:center}td.l,th.l{text-align:left}
th{background:#FFEDD5}.pre{white-space:pre-wrap}.sign{margin-top:40px;text-align:right;line-height:2}.pb{page-break-before:always}`;
const safeName = t => String(t).replace(/[^\u0E00-\u0E7Fa-zA-Z0-9 ._-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'document';

/* ไฟล์ Word (.doc) — เปิดแก้ไขต่อได้ใน Microsoft Word / Google Docs */
function wordBlob(title, body) {
  let b = body
    .replace(/<div class="pre">([\s\S]*?)<\/div>/g, (m, c) => '<p class="pre">' + c.replace(/\n/g, '<br>') + '</p>')
    .replace(/<div class="pb">/g, '<br clear="all" style="page-break-before:always"><div>')
    .replace(/<div class="cover">/g, '<div style="text-align:center;margin-top:180pt">')
    .replace(/(\d+)vh/g, (m, n) => (n * 7) + 'pt')
    .replace(/<div class="sign">([\s\S]*?)<\/div>/g, '<p class="sign">$1</p>')
    .replace(/<table>/g, '<table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;width:100%">')
    .replace(/<th( class="l")?( rowspan| colspan|>)/g, (m, c, r) => `<th${c || ''} style="background:#FFEDD5;border:1px solid #000"${r === '>' ? '>' : r}`)
    .replace(/<td( class="l")?>/g, (m, c) => `<td${c || ''} style="border:1px solid #000">`);
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(title)}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
<style>@page Section1{size:595.3pt 841.9pt;margin:56.7pt 56.7pt 56.7pt 70.9pt;mso-header-margin:35.4pt;mso-footer-margin:35.4pt}div.Section1{page:Section1}
body,p,td,th,div{font-family:'TH SarabunPSK','TH Sarabun New','Sarabun',sans-serif;font-size:16pt;line-height:1.3}${DOC_CSS}
p{margin:0 0 4pt}td,th{font-size:14pt}h1{font-size:20pt}.sign{margin-top:24pt}</style></head>
<body><div class="Section1">${b}</div></body></html>`;
  return new Blob(['\ufeff', html], { type: 'application/msword' });
}
function downloadWord(title, body) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(wordBlob(title, body)); a.download = safeName(title) + '.doc';
  document.body.appendChild(a); a.click(); a.remove(); toast('กำลังดาวน์โหลดไฟล์ Word');
}

/* ---------- คู่มือสอบแก้ตัว (ค่าเริ่มต้น แก้ได้ในหน้าผู้สอน) ---------- */
const DEFAULT_REMEDIAL = `คู่มือการสอบแก้ตัว แก้ "0" แก้ "ร" และแก้ "มส"

1) ผลการเรียน "0" (ไม่ผ่านเกณฑ์)
• ผู้เรียนยื่นคำร้องขอสอบแก้ตัวต่อครูประจำวิชา ภายในภาคเรียนถัดไป
• ครูจัดสอนซ่อมเสริมในจุดประสงค์ที่ยังไม่ผ่าน แล้วจัดสอบแก้ตัวได้ไม่เกิน 2 ครั้ง
• ถ้าสอบแก้ตัวผ่าน ได้ระดับผลการเรียนไม่เกิน "1"
• ถ้าสอบแก้ตัว 2 ครั้งแล้วยังไม่ผ่าน ต้องเรียนซ้ำรายวิชานั้น

2) ผลการเรียน "ร" (รอการตัดสิน)
• เกิดจากไม่ได้สอบ หรือส่งงานไม่ครบ
• ผู้เรียนต้องดำเนินการแก้ "ร" ให้เสร็จภายใน 2 สัปดาห์ของภาคเรียนถัดไป
• เมื่อแก้แล้ว ได้ระดับผลการเรียนตามคะแนนจริง (0–4)
• ถ้าพ้นกำหนดแล้วไม่ดำเนินการ จะถูกเปลี่ยนเป็น "0"

3) ผลการเรียน "มส" (ไม่มีสิทธิ์สอบ)
• เกิดจากเวลาเรียนไม่ถึงร้อยละ 80
• ผู้เรียนทำกิจกรรม/งานที่ครูมอบหมายชดเชยเวลาเรียนให้ครบ แล้วจึงสอบได้
• เมื่อแก้แล้ว ได้ระดับผลการเรียนไม่เกิน "1"

ขั้นตอน
① ตรวจสอบผลการเรียนของตนเองในเมนู "คะแนนของฉัน"
② ติดต่อครูประจำวิชาเพื่อรับแบบคำร้อง
③ ทำงาน/ติวซ่อมเสริมตามที่ครูมอบหมาย
④ สอบแก้ตัวตามวันเวลาที่ครูนัดหมาย
⑤ ติดตามผลการเรียนที่ปรับปรุงแล้วบนแพลตฟอร์ม`;

/* ---------- ข้อมูลตัวอย่าง ---------- */
async function seedDemo() {
  await DB.put('settings', { id: 'main', school: 'โรงเรียนนครวิทยาคม', year: '2569', term: '2', remedial: DEFAULT_REMEDIAL });
  const sub = {
    id: 'sub_demo', name: 'ภาษาจีนเพื่อการสื่อสาร', code: 'ต21201', grade: 'ม.1/1', teacher: 'ครูผู้สอนภาษาจีน', term: '2', year: '2569', credit: '1.0', hours: '40',
    desc: 'ศึกษาการออกเสียงพินอิน คำศัพท์ และประโยคพื้นฐานในการทักทาย แนะนำตนเอง ตัวเลข และครอบครัว ฝึกฟัง พูด อ่าน เขียน เพื่อสื่อสารในสถานการณ์ใกล้ตัว',
    standards: 'ต 1.1 เข้าใจและตีความเรื่องที่ฟังและอ่าน\nต 1.2 มีทักษะการสื่อสารทางภาษาในการแลกเปลี่ยนข้อมูล',
    wCollect: 60, wMid: 20, wFinal: 20, maxMid: 20, maxFinal: 20, affMax: 10,
    units: [
      { id: 'u1', title: 'หน่วยที่ 1 你好 สวัสดี', hours: '8', lessons: [
        { id: 'l1', title: 'บทที่ 1 การทักทาย 你好', objective: 'ทักทายและตอบรับคำทักทายเป็นภาษาจีนได้',
          content: '你好 (nǐ hǎo) = สวัสดี\n你们好 (nǐmen hǎo) = สวัสดีทุกคน\n老师好 (lǎoshī hǎo) = สวัสดีครับ/ค่ะ คุณครู\n谢谢 (xièxie) = ขอบคุณ\n不客气 (bú kèqi) = ไม่เป็นไร\n再见 (zàijiàn) = ลาก่อน',
          videoUrl: '', gameUrl: '', assignment: 'อัดคลิปวิดีโอทักทายเพื่อนเป็นภาษาจีน 30 วินาที อัปโหลดไว้ใน Google Drive แล้วส่งลิงก์', workMax: 10,
          pre: parseQuiz('"สวัสดี" ภาษาจีนพูดว่าอย่างไร\n*你好\n谢谢\n再见\n老师\n\n"谢谢" แปลว่าอะไร\nลาก่อน\n*ขอบคุณ\nไม่เป็นไร\nสวัสดี'),
          post: parseQuiz('"สวัสดี" ภาษาจีนพูดว่าอย่างไร\n*你好\n谢谢\n再见\n老师\n\n"谢谢" แปลว่าอะไร\nลาก่อน\n*ขอบคุณ\nไม่เป็นไร\nสวัสดี\n\nเมื่อมีคนพูดว่า 谢谢 ควรตอบว่าอะไร\n你好\n*不客气\n再见\n老师'),
          exercise: parseQuiz('再见 อ่านว่าอย่างไร\nnǐ hǎo\n*zàijiàn\nxièxie\nlǎoshī\n\n老师 แปลว่าอะไร\n*คุณครู\nนักเรียน\nเพื่อน\nพ่อ') },
        { id: 'l2', title: 'บทที่ 2 แนะนำตนเอง 我叫…', objective: 'แนะนำชื่อตนเองเป็นภาษาจีนได้',
          content: '我叫…… (wǒ jiào …) = ฉันชื่อ……\n你叫什么名字？(nǐ jiào shénme míngzi?) = คุณชื่ออะไร\n我是泰国人 (wǒ shì Tàiguó rén) = ฉันเป็นคนไทย',
          videoUrl: '', gameUrl: '', assignment: '', workMax: 0, pre: [],
          post: parseQuiz('"คุณชื่ออะไร" ภาษาจีนพูดว่าอย่างไร\n*你叫什么名字？\n我是泰国人\n你好\n再见'),
          exercise: parseQuiz('我 แปลว่าอะไร\n*ฉัน\nคุณ\nเขา\nพวกเรา') }
      ] }
    ]
  };
  await DB.put('subjects', sub);
  for (const [no, name] of [[1, 'ด.ช.สมชาย ใจดี'], [2, 'ด.ญ.มะลิ ทองคำ'], [3, 'ด.ช.อาทิตย์ แสงทอง']])
    await DB.put('students', { id: 'stu_' + no, name, grade: 'ม.1/1', no: String(no) });
  await DB.put('activities', { id: 'act_demo', title: 'เทศกาลตรุษจีน 春节', grade: '', content: 'ตรุษจีน (春节 Chūnjié) เป็นเทศกาลขึ้นปีใหม่ของชาวจีน นิยมให้อั่งเปา (红包 hóngbāo) และกล่าวคำอวยพร 新年快乐 (xīnnián kuàilè) แปลว่า สวัสดีปีใหม่', videoUrl: '', gameUrl: '',
    quiz: parseQuiz('ตรุษจีนภาษาจีนเรียกว่าอะไร\n*春节\n中秋节\n你好\n老师\n\n"新年快乐" แปลว่าอะไร\nขอบคุณ\n*สวัสดีปีใหม่\nลาก่อน\nยินดีที่ได้รู้จัก') });
}
