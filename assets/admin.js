/* ===== หน้าผู้สอน (admin) ===== */
let D = null, SUB = null, PAGE = 'dash', ARG = null;
function buildNav() {
  return [
    ...(isAdmin() ? [['ผู้ดูแลระบบ', [['teachers', '👤', '👩‍🏫 ครูผู้สอน'], ['terms', '📅', '📅 ปีการศึกษา / ภาคเรียน']]]] : []),
    ['จัดการรายวิชา', [
      ['dash', '★', '🏠 ภาพรวม' + (isAdmin() ? ' / ตั้งค่า' : '')],
      ['structure', '1', '🗂 โครงสร้างรายวิชา'],
      ['plans', '2', '📘 แผนการสอน'],
      ['notes', '3', '📝 สรุปการสอน · KPI · บันทึกหลังสอน'],
      ['students', '4', '👥 ชั้นเรียนและรายชื่อนักเรียน'],
      ['content', '5', '📚 เนื้อหาบทเรียน · สื่อ · แบบทดสอบ'],
      ['scores', '6', '📊 คะแนน · การส่งงาน · จิตพิสัย'],
      ['exams', '7', '🧾 คะแนนสอบกลาง/ปลายภาค'],
      ['remedial', '8', '📖 คู่มือสอบแก้ตัว'],
      ['extra', '9', '🎯 กิจกรรมเสริมการเรียนรู้'],
      ['survey', '10', '💬 ผลประเมินความพึงพอใจ'],
      ['analysis', '11', '📈 วิเคราะห์ภาพรวม']
    ]],
    ['รายงาน (Word / PDF)', REPORT_DEFS.map((r, i) => ['rep_' + r.key, String(12 + i), r.icon + ' ' + r.short])]
  ];
}

addEventListener('DOMContentLoaded', async function start() {
  await DB.init();
  D = await loadAll();
  $('#schoolName').textContent = D.settings.school + ' · ภาคเรียนที่ ' + D.settings.term + '/' + D.settings.year + (DB.mode === 'local' ? ' · โหมดทดลอง (เก็บในเครื่อง)' : ' · เชื่อมต่อ Firebase');
  const u = readSession();
  if (u && (u.role === 'admin' || D.teachers.some(t => t.id === u.id))) { USER = u; shell(); } else loginView();
});

/* แปลงตัวอักษรที่พิมพ์ขณะแป้นเป็นภาษาไทย (เกษมณี) และเลขไทย ให้เป็นแป้นภาษาอังกฤษ */
const TH_KEYS = { 'ๅ': '1', '/': '2', '-': '3', 'ภ': '4', 'ถ': '5', 'ุ': '6', 'ึ': '7', 'ค': '8', 'ต': '9', 'จ': '0', 'ข': '-', 'ช': '=',
  'ๆ': 'q', 'ไ': 'w', 'ำ': 'e', 'พ': 'r', 'ะ': 't', 'ั': 'y', 'ี': 'u', 'ร': 'i', 'น': 'o', 'ย': 'p', 'บ': '[', 'ล': ']',
  'ฟ': 'a', 'ห': 's', 'ก': 'd', 'ด': 'f', 'เ': 'g', '้': 'h', '่': 'j', 'า': 'k', 'ส': 'l', 'ว': ';', 'ง': "'",
  'ผ': 'z', 'ป': 'x', 'แ': 'c', 'อ': 'v', 'ิ': 'b', 'ื': 'n', 'ท': 'm', 'ม': ',', 'ใ': '.', 'ฝ': '/' };
const pinNorm = v => [...String(v ?? '').trim()].map(c => '๐๑๒๓๔๕๖๗๘๙'.includes(c) ? String('๐๑๒๓๔๕๖๗๘๙'.indexOf(c)) : (TH_KEYS[c] ?? c)).join('');

const EYE_OPEN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
function shell() {
  $('#logoutBtn').hidden = $('#subPick').hidden = $('#userChip').hidden = false;
  $('#userChip').textContent = isAdmin() ? '🛡 ผู้ดูแลระบบ' : '👩‍🏫 ' + (myTeacher()?.name || '');
  const NAV = buildNav();
  $('#logoutBtn').onclick = () => { sessionStorage.removeItem('cp_admin'); location.reload(); };
  $('#app').innerHTML = `<div class="layout"><aside class="side" id="side">${NAV.map(g => `<div class="grp">${g[0]}</div>` + g[1].map(n => `<button class="nav" data-p="${n[0]}"><span class="n">${n[1]}</span>${n[2]}</button>`).join('')).join('')}</aside><main id="main"></main></div>`;
  $$('.nav').forEach(b => b.onclick = () => go(b.dataset.p));
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  $('#subPick').onchange = e => { lsSet('cp_adm_sub', e.target.value); go(PAGE); };
  go(PAGE);
}
function fillSubPick() {
  const id = lsGet('cp_adm_sub');
  const cur = termKey(D.settings.year, D.settings.term);
  const subs = [...visibleSubjects()].sort((a, b) => (termKey(b.year, b.term) === cur) - (termKey(a.year, a.term) === cur) || String(b.year).localeCompare(String(a.year)) || String(a.term).localeCompare(String(b.term)) || levelOrder(a.grade) - levelOrder(b.grade));
  SUB = subs.find(s => s.id === id) || subs[0] || null;
  $('#subPick').innerHTML = subs.length ? subs.map(s => `<option value="${s.id}" ${SUB && s.id === SUB.id ? 'selected' : ''}>${esc(s.name)} · ${esc(s.grade)} · ภาค ${esc(s.term)}/${esc(s.year)}</option>`).join('') : '<option>— ยังไม่มีรายวิชา —</option>';
}
async function go(p, arg) {
  PAGE = p; ARG = arg; DB.refresh(); D = await loadAll(); fillSubPick();
  $$('.nav').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  $('#side')?.classList.remove('open');
  const m = $('#main'); m.innerHTML = '<p class="muted">กำลังโหลด…</p>'; window.scrollTo(0, 0);
  if (['teachers', 'terms'].includes(p) && !isAdmin()) return go('dash');
  const needSub = !['dash', 'students', 'remedial', 'structure', 'teachers', 'terms'].includes(p);
  if (needSub && !SUB) { m.innerHTML = '<div class="card"><h2>ยังไม่มีรายวิชา</h2><p>เริ่มจากสร้างรายวิชาในเมนู “โครงสร้างรายวิชา”</p><button class="btn" onclick="go(\'structure\',\'new\')">+ สร้างรายวิชา</button></div>'; return; }
  if (p.startsWith('rep_')) return reportView(m, p.slice(4));
  await V[p](m, arg);
}
const cls = sub => sortStudents(D.students.filter(s => s.grade === sub.grade));
const title = (t, extra = '') => `<div class="ptitle"><h2>${t}</h2><div class="sp"></div>${extra}</div>`;
const teacherName = () => isAdmin() ? '' : (myTeacher()?.name || '');
const subHead = () => `<p class="muted" style="margin:-10px 0 14px">${esc(SUB.name)} · ${esc(SUB.code || '')} · ชั้น ${esc(SUB.grade)} · ภาคเรียนที่ ${esc(SUB.term)}/${esc(SUB.year)} · ${esc(SUB.teacher || '')}</p>`;
async function saveSub() { await DB.put('subjects', SUB); toast('บันทึกแล้ว'); }

/* ---------- สถิติรายบทเรียน (ใช้หลายหน้า) ---------- */
function lessonStats(sub, l) {
  const st = cls(sub); const plan = D.plans.find(p => p.id === l.id) || {};
  const crit = num(plan.passPct || 60), target = num(plan.kpiTarget || 70);
  const rs = st.map(s => D.results.find(r => r.id === s.id + '_' + l.id) || {});
  const nPre = (l.pre || []).length, nPost = (l.post || []).length, nEx = (l.exercise || []).length;
  const pre = rs.filter(r => r.pre != null).map(r => pct(r.pre, nPre));
  const post = rs.filter(r => r.post != null).map(r => pct(r.post, nPost));
  const ex = rs.filter(r => r.ex != null).map(r => pct(r.ex, nEx));
  const sent = rs.filter(r => r.work && (r.work.link || r.work.note)).length;
  const pass = post.filter(p => p >= crit).length;
  const passPct = pct(pass, st.length);
  return { n: st.length, preAvg: r1(avg(pre)), postAvg: r1(avg(post)), exAvg: r1(avg(ex)), gain: r1(avg(post) - avg(pre)), sent, needWork: num(l.workMax) > 0,
    pass, passPct, crit, target, kpiMet: passPct >= target, doneN: post.length, kpi: plan.kpi || '' };
}
function surveyStats(sub) {
  const sv = D.surveys.filter(s => s.subjectId === sub.id);
  const items = SURVEY_ITEMS.map((it, i) => { const a = sv.map(s => s.answers[i]); return { side: it[0], text: it[1], mean: r1(avg(a) * 100) / 100, sd: Math.round(sd(a) * 100) / 100 }; });
  const all = sv.flatMap(s => s.answers);
  return { n: sv.length, items, mean: Math.round(avg(all) * 100) / 100, sd: Math.round(sd(all) * 100) / 100, comments: sv.map(s => s.comment).filter(Boolean) };
}
function classSummary(sub) {
  return cls(sub).map(s => ({ s, ...subjectSummary(sub, s.id, D) }));
}

const V = {
  /* ===== ภาพรวม / ตั้งค่า ===== */
  async dash(m) {
    const st = D.settings; const subs = visibleSubjects(); const me = myTeacher();
    const gradesMine = new Set(subs.map(s => s.grade));
    m.innerHTML = title(isAdmin() ? '🏠 ภาพรวมและการตั้งค่า' : `🏠 สวัสดี ${esc(me?.name || '')}`) + `
    <div class="grid g4"><div class="stat"><span>${isAdmin() ? 'รายวิชาทั้งหมด' : 'รายวิชาของฉัน'}</span><b>${subs.length}</b></div>
    <div class="stat"><span>${isAdmin() ? 'ครูผู้สอน' : 'ชั้นที่สอน'}</span><b>${isAdmin() ? D.teachers.length : gradesMine.size}</b></div>
    <div class="stat"><span>นักเรียน${isAdmin() ? 'ทั้งหมด' : 'ที่สอน'}</span><b>${isAdmin() ? D.students.length : D.students.filter(x => gradesMine.has(x.grade)).length}</b></div>
    <div class="stat"><span>งานรอตรวจ</span><b>${D.results.filter(r => r.work && r.work.at && r.workScore == null && subs.some(x => x.id === r.subjectId)).length}</b></div></div>
    <div class="card" style="margin-top:18px"><h2>${isAdmin() ? 'รายวิชาของครูแต่ละคน' : 'รายวิชาของฉัน'}</h2><div class="tw"><table><tr><th class="l">รายวิชา</th><th>รหัส</th><th>ชั้น</th><th>ภาค/ปี</th>${isAdmin() ? '<th class="l">ครูผู้สอน</th>' : ''}<th>หน่วย/บท</th><th></th></tr>
    ${subs.map(s => `<tr><td class="l">${esc(s.name)}</td><td>${esc(s.code || '')}</td><td>${esc(s.grade)}</td><td>${esc(s.term)}/${esc(s.year)}</td>${isAdmin() ? `<td class="l">${esc(s.teacher || '')}${s.teacherId ? '' : ' <span class="pill p-wait">ยังไม่กำหนดครู</span>'}</td>` : ''}<td>${(s.units || []).length}/${lessonsOf(s).length}</td><td><button class="btn s o" onclick="lsSet('cp_adm_sub','${s.id}');go('structure')">แก้ไข</button></td></tr>`).join('') || `<tr><td colspan="7" class="muted">ยังไม่มีรายวิชา</td></tr>`}</table></div>
    <div class="btns"><button class="btn" onclick="go('structure','new')">+ เพิ่มหน้ารายวิชาใหม่</button></div></div>
    ${isAdmin() ? `<div class="card"><h2>ตั้งค่าทั่วไป</h2><div class="row"><div><label>ชื่อสถานศึกษา</label><input type="text" id="sSchool" value="${esc(st.school)}"></div><div><label>ภาคเรียนปัจจุบัน</label><input type="text" value="ภาคเรียนที่ ${esc(st.term)}/${esc(st.year)}" disabled></div><div style="flex:0"><button class="btn o" onclick="go('terms')">📅 จัดการปีการศึกษา</button></div></div>
    <div class="row"><div><label>ผู้บริหาร (ลงนามรายงาน)</label><input type="text" id="sDir" value="${esc(st.director || '')}"></div><div><label>ตำแหน่งผู้บริหาร</label><input type="text" id="sDirPos" value="${esc(st.directorPos || 'ผู้อำนวยการ')}"></div></div>
    <div class="btns"><button class="btn" id="sSave">บันทึกการตั้งค่า</button></div></div>
    <div class="card"><h2>สำรอง / กู้คืนข้อมูล</h2><p class="small muted">ข้อมูลขณะนี้เก็บแบบ: <b>${DB.mode === 'local' ? 'ในเบราว์เซอร์เครื่องนี้ (โหมดทดลอง)' : 'Firebase Firestore (ออนไลน์)'}</b> — ควรสำรองไฟล์เป็นระยะ</p>
    <div class="btns"><button class="btn o" id="bk">⬇ ดาวน์โหลดไฟล์สำรอง (.json)</button><label class="btn o" style="margin:0">⬆ นำเข้าไฟล์สำรอง<input type="file" id="rs" accept=".json" hidden></label></div></div>`
    : `<div class="card"><h2>เปลี่ยนรหัสผ่านของฉัน</h2><div class="row"><div><label>รหัสผ่านเดิม</label><input type="text" class="pin-hide" id="op"></div><div><label>รหัสผ่านใหม่ (อย่างน้อย 4 ตัว)</label><input type="text" class="pin-hide" id="np"></div><div style="flex:0"><button class="btn" id="cp">เปลี่ยนรหัส</button></div></div></div>`}`;
    if (isAdmin()) {
      $('#sSave').onclick = async () => { await DB.put('settings', { ...st, id: 'main', school: $('#sSchool').value, director: $('#sDir').value, directorPos: $('#sDirPos').value }); toast('บันทึกแล้ว'); go('dash'); };
      $('#bk').onclick = async () => { const o = {}; for (const c of COLS) o[c] = await DB.list(c); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = 'backup-online-classroom-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); };
      $('#rs').onchange = async e => { const f = e.target.files[0]; if (!f || !confirm('นำเข้าข้อมูลจากไฟล์นี้? ข้อมูลที่ id ซ้ำจะถูกแทนที่')) return; const o = JSON.parse(await f.text()); for (const c of COLS) if (o[c]) await DB.putMany(c, o[c]); toast('นำเข้าเรียบร้อย'); go('dash'); };
    } else {
      $('#cp').onclick = async () => {
        if (me.pinHash !== await hashPin($('#op').value)) return toast('รหัสผ่านเดิมไม่ถูกต้อง');
        if (pinNorm($('#np').value).length < 4) return toast('รหัสผ่านใหม่อย่างน้อย 4 ตัว');
        await DB.put('teachers', { ...me, pinHash: await hashPin($('#np').value) }); toast('เปลี่ยนรหัสผ่านแล้ว'); $('#op').value = $('#np').value = '';
      };
    }
  },

  /* ===== 1 โครงสร้างรายวิชา ===== */
  async structure(m, arg) {
    if (arg === 'new') { SUB = { id: uid('sub'), name: 'ภาษาจีน', code: '', grade: '', teacherId: isAdmin() ? '' : USER.id, teacher: teacherName(), term: D.settings.term, year: D.settings.year, credit: '1.0', hours: '40', desc: '', standards: '', wCollect: 60, wMid: 20, wFinal: 20, maxMid: 20, maxFinal: 20, affMax: 10, units: [] }; }
    if (!SUB) return V.structure(m, 'new');
    const S = JSON.parse(JSON.stringify(SUB));
    const grades = classNames(); const terms = termList();
    const f = (k, lab, t = 'text') => `<div><label>${lab}</label><input type="${t}" data-k="${k}" value="${esc(S[k] ?? '')}"></div>`;
    const sel = (id, lab, opts, cur) => `<div><label>${lab}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
    const draw = () => {
      m.innerHTML = title('🗂 โครงสร้างรายวิชา', `<button class="btn o s" id="prt">🖨 พิมพ์โครงสร้าง</button>`) + `
      <div class="card"><h2>ข้อมูลรายวิชา ${arg === 'new' ? '<span class="badge">ใหม่</span>' : ''}</h2>
      <div class="row">${f('name', 'ชื่อรายวิชา')}${f('code', 'รหัสวิชา')}${sel('sGrade', 'ชั้น/ห้องที่สอน', [['', '— เลือกชั้น —'], ...grades.map(g => [g, g])], S.grade)}</div>
      <div class="row">${isAdmin() ? sel('sTeacher', 'ครูผู้สอน', [['', '— ยังไม่กำหนด —'], ...D.teachers.map(t => [t.id, t.name])], S.teacherId || '') : `<div><label>ครูผู้สอน</label><input type="text" value="${esc(S.teacher)}" disabled></div>`}
      ${sel('sTerm', 'ภาคเรียน / ปีการศึกษา', terms.map(t => [t.id, termLabel(t)]), termKey(S.year, S.term))}${f('credit', 'หน่วยกิต')}${f('hours', 'เวลาเรียน (ชม.)')}</div>
      ${grades.length ? '' : '<div class="note small">ยังไม่มีชั้นเรียน — เพิ่มได้ที่เมนู “ชั้นเรียนและรายชื่อนักเรียน”</div>'}
      <label>คำอธิบายรายวิชา</label><textarea data-k="desc">${esc(S.desc || '')}</textarea>
      <label>มาตรฐานการเรียนรู้ / ตัวชี้วัด / ผลการเรียนรู้</label><textarea data-k="standards">${esc(S.standards || '')}</textarea>
      <h3>สัดส่วนคะแนน</h3><div class="row">${f('wCollect', 'คะแนนเก็บ (%)', 'number')}${f('wMid', 'กลางภาค (%)', 'number')}${f('wFinal', 'ปลายภาค (%)', 'number')}${f('maxMid', 'คะแนนเต็มสอบกลางภาค', 'number')}${f('maxFinal', 'คะแนนเต็มสอบปลายภาค', 'number')}${f('affMax', 'จิตพิสัยเต็ม/หน่วย', 'number')}</div></div>
      <div class="card"><h2>หน่วยการเรียนรู้และบทเรียน</h2>
      ${S.units.map((u, i) => `<details class="acc" open><summary>${esc(u.title || 'หน่วยใหม่')}</summary><div>
        <div class="row"><div style="flex:3"><label>ชื่อหน่วย</label><input type="text" data-u="${i}" data-f="title" value="${esc(u.title)}"></div><div><label>เวลา (ชม.)</label><input type="text" data-u="${i}" data-f="hours" value="${esc(u.hours || '')}"></div>
        <div style="flex:0;display:flex;gap:6px"><button class="btn g s" data-mv="${i}|-1">▲</button><button class="btn g s" data-mv="${i}|1">▼</button><button class="btn red s" data-du="${i}">ลบหน่วย</button></div></div>
        <div class="tw" style="margin-top:10px"><table><tr><th>#</th><th class="l">ชื่อบทเรียน</th><th class="l">จุดประสงค์การเรียนรู้</th><th></th></tr>
        ${(u.lessons || []).map((l, j) => `<tr><td>${j + 1}</td><td class="l"><input type="text" style="width:100%!important;text-align:left" data-u="${i}" data-l="${j}" data-f="title" value="${esc(l.title)}"></td><td class="l"><input type="text" style="width:100%!important;text-align:left" data-u="${i}" data-l="${j}" data-f="objective" value="${esc(l.objective || '')}"></td><td><button class="btn red s" data-dl="${i}|${j}">ลบ</button></td></tr>`).join('')}</table></div>
        <div class="btns"><button class="btn o s" data-al="${i}">+ เพิ่มบทเรียน</button></div></div></details>`).join('') || '<p class="muted">ยังไม่มีหน่วยการเรียนรู้</p>'}
      <div class="btns"><button class="btn o" id="au">+ เพิ่มหน่วยการเรียนรู้</button></div></div>
      <div class="btns" style="position:sticky;bottom:10px"><button class="btn" id="sv">💾 บันทึกโครงสร้างรายวิชา</button>${arg !== 'new' ? '<button class="btn red" id="del">ลบรายวิชานี้</button>' : ''}<button class="btn o" onclick="go('structure','new')">+ สร้างรายวิชาใหม่</button></div>`;
      $$('[data-k]', m).forEach(e => e.oninput = () => S[e.dataset.k] = e.value);
      $('#sGrade').onchange = e => S.grade = e.target.value;
      $('#sTerm').onchange = e => { const t = terms.find(x => x.id === e.target.value); S.year = t.year; S.term = t.term; };
      if ($('#sTeacher')) $('#sTeacher').onchange = e => { const t = D.teachers.find(x => x.id === e.target.value); S.teacherId = t ? t.id : ''; S.teacher = t ? t.name : ''; };
      $$('[data-u][data-f]', m).forEach(e => e.oninput = () => { const u = S.units[e.dataset.u]; (e.dataset.l != null ? u.lessons[e.dataset.l] : u)[e.dataset.f] = e.value; });
      $('#au').onclick = () => { S.units.push({ id: uid('u'), title: `หน่วยที่ ${S.units.length + 1} `, hours: '', lessons: [] }); draw(); };
      $$('[data-al]', m).forEach(b => b.onclick = () => { const u = S.units[b.dataset.al]; u.lessons.push({ id: uid('l'), title: `บทที่ ${u.lessons.length + 1} `, objective: '', content: '', pre: [], post: [], exercise: [], workMax: 0 }); draw(); });
      $$('[data-du]', m).forEach(b => b.onclick = () => { if (confirm('ลบหน่วยนี้และบทเรียนทั้งหมดในหน่วย?')) { S.units.splice(b.dataset.du, 1); draw(); } });
      $$('[data-dl]', m).forEach(b => b.onclick = () => { const [i, j] = b.dataset.dl.split('|'); if (confirm('ลบบทเรียนนี้?')) { S.units[i].lessons.splice(j, 1); draw(); } });
      $$('[data-mv]', m).forEach(b => b.onclick = () => { const [i, d] = b.dataset.mv.split('|').map(Number); const k = i + d; if (k < 0 || k >= S.units.length) return; [S.units[i], S.units[k]] = [S.units[k], S.units[i]]; draw(); });
      $('#sv').onclick = async () => { if (!S.name || !S.grade) return toast('กรอกชื่อรายวิชาและชั้นก่อน'); SUB = S; await saveSub(); lsSet('cp_adm_sub', S.id); go('structure'); };
      if ($('#del')) $('#del').onclick = async () => { if (confirm('ลบรายวิชา "' + S.name + '" ? ข้อมูลคะแนนจะไม่ถูกแสดงอีก')) { await DB.remove('subjects', S.id); lsSet('cp_adm_sub', null); go('dash'); } };
      $('#prt').onclick = () => printDoc('โครงสร้างรายวิชา', `<h1>โครงสร้างรายวิชา${esc(S.name)}</h1><div class="sub">รหัสวิชา ${esc(S.code)} ชั้น ${esc(S.grade)} ภาคเรียนที่ ${esc(S.term)} ปีการศึกษา ${esc(S.year)}<br>${esc(S.credit)} หน่วยกิต เวลาเรียน ${esc(S.hours)} ชั่วโมง ครูผู้สอน ${esc(S.teacher)}</div>
        <h2>คำอธิบายรายวิชา</h2><div class="pre">${esc(S.desc)}</div><h2>มาตรฐาน/ตัวชี้วัด</h2><div class="pre">${esc(S.standards)}</div>
        <h2>โครงสร้างหน่วยการเรียนรู้</h2><table><tr><th>หน่วยที่</th><th class="l">ชื่อหน่วย / บทเรียน</th><th class="l">จุดประสงค์</th><th>เวลา (ชม.)</th></tr>${S.units.map((u, i) => `<tr><td>${i + 1}</td><td class="l"><b>${esc(u.title)}</b></td><td></td><td>${esc(u.hours)}</td></tr>${(u.lessons || []).map(l => `<tr><td></td><td class="l">&nbsp;&nbsp;${esc(l.title)}</td><td class="l">${esc(l.objective || '')}</td><td></td></tr>`).join('')}`).join('')}</table>
        <h2>อัตราส่วนคะแนน</h2><p>คะแนนเก็บ ${S.wCollect} : กลางภาค ${S.wMid} : ปลายภาค ${S.wFinal}</p>`);
    };
    draw();
  },

  /* ===== 2 แผนการสอน ===== */
  async plans(m, arg) {
    const ls = lessonsOf(SUB);
    const lid = arg || ls[0]?.id; const l = ls.find(x => x.id === lid);
    if (!l) { m.innerHTML = title('📘 แผนการสอน') + '<div class="card"><p class="muted">ยังไม่มีบทเรียนในรายวิชา</p></div>'; return; }
    const P = D.plans.find(p => p.id === l.id) || { id: l.id, subjectId: SUB.id, no: String(ls.indexOf(l) + 1), hours: '2', standard: '', concept: '', objK: l.objective || '', objP: '', objA: '', kpi: 'ผู้เรียนร้อยละ 70 ขึ้นไป ผ่านแบบทดสอบหลังเรียนตั้งแต่ร้อยละ 60', kpiTarget: 70, passPct: 60, scope: l.content || '', intro: '', teach: '', sum: '', media: 'แพลตฟอร์มห้องเรียนออนไลน์ ' + (l.videoUrl ? '/ คลิปวิดีโอ' : '') + (l.gameUrl ? ' / เกม' : ''), assess: 'แบบทดสอบก่อน-หลังเรียน, แบบฝึกหัด, ชิ้นงาน, แบบสังเกตพฤติกรรม (จิตพิสัย)' };
    const fld = [['no', 'แผนการสอนที่', 'i'], ['hours', 'เวลา (ชั่วโมง)', 'i'], ['standard', 'มาตรฐานการเรียนรู้ / ตัวชี้วัด'], ['concept', 'สาระสำคัญ'], ['objK', 'จุดประสงค์ด้านความรู้ (K)'], ['objP', 'จุดประสงค์ด้านทักษะกระบวนการ (P)'], ['objA', 'จุดประสงค์ด้านคุณลักษณะ (A)'], ['kpi', 'ตัวชี้วัดความสำเร็จ (KPI)'], ['kpiTarget', 'เป้าหมาย KPI: ร้อยละของผู้เรียนที่ผ่าน', 'n'], ['passPct', 'เกณฑ์ผ่านแบบทดสอบหลังเรียน (ร้อยละ)', 'n'], ['scope', 'สาระการเรียนรู้'], ['intro', 'กิจกรรม: ขั้นนำเข้าสู่บทเรียน'], ['teach', 'กิจกรรม: ขั้นสอน / ขั้นฝึก'], ['sum', 'กิจกรรม: ขั้นสรุปและประเมิน'], ['media', 'สื่อและแหล่งเรียนรู้'], ['assess', 'การวัดและประเมินผล']];
    m.innerHTML = title('📘 แผนการสอนรายบท', `<button class="btn o s" id="pAll">🖨 พิมพ์รูปเล่มแผนทั้งรายวิชา</button>`) + subHead() + `
      <div class="card"><label>เลือกบทเรียน</label><select id="lp">${(SUB.units || []).map(u => `<optgroup label="${esc(u.title)}">${(u.lessons || []).map(x => `<option value="${x.id}" ${x.id === l.id ? 'selected' : ''}>${esc(x.title)} ${D.plans.find(p => p.id === x.id) ? '✓' : ''}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div class="card"><h2>แผนการจัดการเรียนรู้: ${esc(l.title)}</h2><p class="muted small">${esc(l.unitTitle)}</p>
      ${fld.map(([k, lab, t]) => t ? `<div style="display:inline-block;width:48%;margin-right:2%"><label>${lab}</label><input type="${t === 'n' ? 'number' : 'text'}" data-k="${k}" value="${esc(P[k] ?? '')}"></div>` : `<label>${lab}</label><textarea data-k="${k}">${esc(P[k] ?? '')}</textarea>`).join('')}
      <div class="btns"><button class="btn" id="ps">💾 บันทึกแผน</button><button class="btn o" id="pp">🖨 PDF แผนนี้</button></div></div>`;
    $('#lp').onchange = e => go('plans', e.target.value);
    const read = () => { $$('[data-k]', m).forEach(e => P[e.dataset.k] = e.value); return P; };
    $('#ps').onclick = async () => { await DB.put('plans', read()); toast('บันทึกแผนแล้ว'); };
    $('#pp').onclick = () => printDoc('แผนการสอน ' + l.title, planHTML(read(), l));
    $('#pAll').onclick = () => {
      const pages = ls.map(x => { const p = D.plans.find(y => y.id === x.id); return p ? planHTML(p, x) : ''; }).filter(Boolean);
      if (!pages.length) return toast('ยังไม่มีแผนที่บันทึกไว้');
      printDoc('รูปเล่มแผนการสอน', `<div class="cover"><h1 style="font-size:28pt">แผนการจัดการเรียนรู้</h1><h1>รายวิชา${esc(SUB.name)} รหัสวิชา ${esc(SUB.code)}</h1><p style="font-size:18pt">ชั้น ${esc(SUB.grade)} ภาคเรียนที่ ${esc(SUB.term)} ปีการศึกษา ${esc(SUB.year)}</p><p style="font-size:18pt;margin-top:20vh">จัดทำโดย<br>${esc(SUB.teacher)}<br>${esc(D.settings.school)}</p></div>` + pages.map(p => `<div class="pb">${p}</div>`).join(''));
    };
  },

  /* ===== 3 สรุปการสอน / KPI / บันทึกหลังสอน ===== */
  async notes(m, arg) {
    const units = SUB.units || []; const u = units.find(x => x.id === arg) || units[0];
    if (!u) { m.innerHTML = title('📝 สรุปการสอน') + '<div class="card"><p class="muted">ยังไม่มีหน่วยการเรียนรู้</p></div>'; return; }
    const N = D.unitNotes.find(x => x.id === u.id) || { id: u.id, subjectId: SUB.id };
    const rows = (u.lessons || []).map(l => ({ l, ...lessonStats(SUB, l) }));
    const autoText = rows.map(r => `• ${r.l.title}: ทำแบบทดสอบหลังเรียน ${r.doneN}/${r.n} คน คะแนนเฉลี่ยก่อนเรียนร้อยละ ${r.preAvg} หลังเรียนร้อยละ ${r.postAvg} (เพิ่มขึ้น ${r.gain}) ผ่านเกณฑ์ร้อยละ ${r.crit} จำนวน ${r.pass} คน คิดเป็นร้อยละ ${r.passPct} ${r.kpiMet ? 'บรรลุ' : 'ยังไม่บรรลุ'}เป้าหมาย KPI (ร้อยละ ${r.target})${r.needWork ? ` ส่งงาน ${r.sent}/${r.n} คน` : ''}`).join('\n');
    m.innerHTML = title('📝 สรุปการสอนตามแผน · ประเมินตาม KPI · บันทึกหลังสอน') + subHead() + `
      <div class="card"><label>หน่วยการเรียนรู้</label><select id="up">${units.map(x => `<option value="${x.id}" ${x.id === u.id ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select></div>
      <div class="card"><h2>ผลจากกิจกรรมของนักเรียนบนแพลตฟอร์ม (คำนวณอัตโนมัติ)</h2><div class="tw"><table><tr><th class="l">บทเรียน</th><th>ทำแล้ว</th><th>ก่อนเรียน (%)</th><th>หลังเรียน (%)</th><th>พัฒนาการ</th><th>แบบฝึกหัด (%)</th><th>ส่งงาน</th><th>ผ่านเกณฑ์</th><th>KPI</th></tr>
      ${rows.map(r => `<tr><td class="l">${esc(r.l.title)}</td><td>${r.doneN}/${r.n}</td><td>${r.preAvg}</td><td>${r.postAvg}</td><td>${r.gain > 0 ? '+' : ''}${r.gain}</td><td>${r.exAvg}</td><td>${r.needWork ? r.sent + '/' + r.n : '–'}</td><td>${r.passPct}%</td><td><span class="pill ${r.kpiMet ? 'p-ok' : 'p-bad'}">${r.kpiMet ? 'บรรลุ' : 'ไม่บรรลุ'} (${r.target}%)</span></td></tr>`).join('')}</table></div>
      <p class="small muted">เกณฑ์ KPI และเกณฑ์ผ่าน ตั้งได้ในเมนู “แผนการสอน” ของแต่ละบท</p></div>
      <div class="card"><h2>บันทึกหลังการสอน — ${esc(u.title)}</h2>
      <label>สรุปผลการสอนตามแผน</label><textarea data-k="summary" style="min-height:140px">${esc(N.summary ?? autoText)}</textarea><button class="btn g s" id="fill">↻ เติมข้อความสรุปจากข้อมูลล่าสุด</button>
      <label>ผลการประเมินผู้เรียนตาม KPI</label><textarea data-k="kpiResult">${esc(N.kpiResult ?? rows.map(r => `${r.l.title}: ${r.kpiMet ? 'บรรลุ' : 'ไม่บรรลุ'} (ผ่าน ${r.passPct}% / เป้าหมาย ${r.target}%)`).join('\n'))}</textarea>
      <label>ปัญหา / อุปสรรค</label><textarea data-k="problem">${esc(N.problem || '')}</textarea>
      <label>แนวทางแก้ไข / พัฒนา</label><textarea data-k="solution">${esc(N.solution || '')}</textarea>
      <label>นักเรียนที่ต้องได้รับการช่วยเหลือ / สอนซ่อมเสริม</label><textarea data-k="help">${esc(N.help ?? weakStudents(u))}</textarea>
      <div class="row"><div><label>ผู้บันทึก</label><input type="text" data-k="by" value="${esc(N.by ?? SUB.teacher ?? '')}"></div><div><label>วันที่บันทึก</label><input type="date" data-k="date" value="${esc(N.date || new Date().toISOString().slice(0, 10))}"></div></div>
      <div class="btns"><button class="btn" id="ns">💾 บันทึก</button><button class="btn o" id="np">🖨 PDF บันทึกหลังสอน</button></div></div>`;
    $('#up').onchange = e => go('notes', e.target.value);
    $('#fill').onclick = () => { $('[data-k=summary]').value = autoText; };
    const read = () => { $$('[data-k]', m).forEach(e => N[e.dataset.k] = e.value); return N; };
    $('#ns').onclick = async () => { await DB.put('unitNotes', read()); toast('บันทึกแล้ว'); };
    $('#np').onclick = () => { const n = read(); printDoc('บันทึกหลังการสอน', `<h1>บันทึกหลังการสอน</h1><div class="sub">รายวิชา${esc(SUB.name)} ชั้น ${esc(SUB.grade)} — ${esc(u.title)}</div>
      <table><tr><th class="l">บทเรียน</th><th>ก่อนเรียน</th><th>หลังเรียน</th><th>พัฒนาการ</th><th>ผ่านเกณฑ์</th><th>KPI</th></tr>${rows.map(r => `<tr><td class="l">${esc(r.l.title)}</td><td>${r.preAvg}</td><td>${r.postAvg}</td><td>${r.gain}</td><td>${r.passPct}%</td><td>${r.kpiMet ? 'บรรลุ' : 'ไม่บรรลุ'}</td></tr>`).join('')}</table>
      ${[['summary', 'สรุปผลการสอนตามแผน'], ['kpiResult', 'ผลการประเมินผู้เรียนตาม KPI'], ['problem', 'ปัญหา/อุปสรรค'], ['solution', 'แนวทางแก้ไข/พัฒนา'], ['help', 'นักเรียนที่ต้องได้รับการช่วยเหลือ']].map(([k, t]) => `<h3>${t}</h3><div class="pre">${esc(n[k] || '-')}</div>`).join('')}
      <div class="sign">ลงชื่อ.......................................................ผู้สอน<br>(${esc(n.by || '')})<br>วันที่ ${n.date ? thaiDate(n.date) : ''}</div>
      <div class="sign">ความเห็นของผู้บริหาร ..............................................................................<br>ลงชื่อ.......................................................<br>(${esc(D.settings.director || '')})<br>${esc(D.settings.directorPos || 'ผู้อำนวยการ')}</div>`); };
  },

  /* ===== 4 รายชื่อนักเรียน ===== */
  async students(m, arg) {
    const grades = gradesOf(D.students); const g = arg || grades[0] || '';
    const list = sortStudents(D.students.filter(s => s.grade === g));
    m.innerHTML = title('👥 รายชื่อนักเรียน (ชื่อ ชั้น เลขที่)') + `
      <div class="card"><div class="tabs">${grades.map(x => `<button class="tab ${x === g ? 'on' : ''}" onclick="go('students','${esc(x)}')">${esc(x)} (${D.students.filter(s => s.grade === x).length})</button>`).join('')}</div>
      ${g ? `<div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ – สกุล</th><th>ชั้น</th><th></th></tr>${list.map(s => `<tr><td><input type="text" value="${esc(s.no)}" data-id="${s.id}" data-f="no"></td><td class="l"><input type="text" style="width:100%!important;text-align:left" value="${esc(s.name)}" data-id="${s.id}" data-f="name"></td><td><input type="text" value="${esc(s.grade)}" data-id="${s.id}" data-f="grade"></td><td><button class="btn red s" data-del="${s.id}">ลบ</button></td></tr>`).join('')}</table></div>
      <div class="btns"><button class="btn" id="saveAll">💾 บันทึกการแก้ไข</button></div>` : '<p class="muted">ยังไม่มีนักเรียน</p>'}</div>
      <div class="card"><h2>เพิ่มนักเรียน</h2><div class="row"><div><label>ชั้น/ห้อง</label><input type="text" id="ng" value="${esc(g)}" placeholder="ม.1/1"></div><div><label>เลขที่</label><input type="number" id="nn" value="${list.length + 1}"></div><div style="flex:3"><label>ชื่อ – สกุล</label><input type="text" id="nm"></div><div style="flex:0"><button class="btn" id="add">เพิ่ม</button></div></div>
      <h3>เพิ่มทีละหลายคน (วางจาก Excel)</h3><p class="small muted">หนึ่งบรรทัดต่อหนึ่งคน รูปแบบ: <b>เลขที่ [Tab] ชื่อ-สกุล</b> หรือ <b>เลขที่ ชื่อ-สกุล</b> — จะเพิ่มเข้าชั้นที่กรอกด้านบน</p>
      <textarea id="bulk" placeholder="1	ด.ช.สมชาย ใจดี&#10;2	ด.ญ.มะลิ ทองคำ"></textarea><div class="btns"><button class="btn o" id="addBulk">เพิ่มทั้งหมด</button></div></div>`;
    if ($('#saveAll')) $('#saveAll').onclick = async () => { const ch = {}; $$('[data-id]', m).forEach(e => { (ch[e.dataset.id] ||= {})[e.dataset.f] = e.value.trim(); }); for (const id in ch) { const s = D.students.find(x => x.id === id); await DB.put('students', { ...s, ...ch[id] }); } toast('บันทึกแล้ว'); go('students', g); };
    $$('[data-del]', m).forEach(b => b.onclick = async () => { if (confirm('ลบนักเรียนคนนี้?')) { await DB.remove('students', b.dataset.del); go('students', g); } });
    $('#add').onclick = async () => { const gr = $('#ng').value.trim(), nm = $('#nm').value.trim(); if (!gr || !nm) return toast('กรอกชั้นและชื่อ'); await DB.put('students', { id: uid('stu'), grade: gr, no: $('#nn').value, name: nm }); toast('เพิ่มแล้ว'); go('students', gr); };
    $('#addBulk').onclick = async () => { const gr = $('#ng').value.trim(); if (!gr) return toast('กรอกชั้นก่อน'); const lines = $('#bulk').value.split('\n').map(x => x.trim()).filter(Boolean); let n = 0; for (const ln of lines) { const mm = ln.match(/^(\d+)[\t ,]+(.+)$/); if (mm) { await DB.put('students', { id: uid('stu'), grade: gr, no: mm[1], name: mm[2].trim() }); n++; } } toast(`เพิ่ม ${n} คน`); go('students', gr); };
  },

  /* ===== 5 เนื้อหาบทเรียน ===== */
  async content(m, arg) {
    const ls = lessonsOf(SUB); const lid = arg || ls[0]?.id; const l0 = ls.find(x => x.id === lid);
    if (!l0) { m.innerHTML = title('📚 เนื้อหาบทเรียน') + '<div class="card"><p class="muted">สร้างหน่วยและบทเรียนในเมนู “โครงสร้างรายวิชา” ก่อน</p></div>'; return; }
    const u = SUB.units.find(x => x.id === l0.unitId); const L = u.lessons.find(x => x.id === lid);
    const qa = (k, lab, hint) => `<label>${lab} <span class="badge" id="c_${k}">${(L[k] || []).length} ข้อ</span></label><textarea data-q="${k}" style="min-height:150px" class="zh" placeholder="${hint}">${esc(quizToText(L[k]))}</textarea>`;
    m.innerHTML = title('📚 เนื้อหาบทเรียน · สื่อ · แบบฝึกหัด · แบบทดสอบ') + subHead() + `
      <div class="card"><label>เลือกบทเรียน</label><select id="lp">${SUB.units.map(x => `<optgroup label="${esc(x.title)}">${(x.lessons || []).map(y => `<option value="${y.id}" ${y.id === lid ? 'selected' : ''}>${esc(y.title)}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div class="card"><h2>${esc(L.title)}</h2>
      <label>จุดประสงค์การเรียนรู้</label><input type="text" data-k="objective" value="${esc(L.objective || '')}">
      <label>เนื้อหาบทเรียน (พิมพ์ภาษาจีน พินอิน และคำแปลได้)</label><textarea data-k="content" class="zh" style="min-height:200px">${esc(L.content || '')}</textarea>
      <div class="row"><div><label>ลิงก์วิดีโอ (YouTube / Google Drive)</label><input type="url" data-k="videoUrl" value="${esc(L.videoUrl || '')}"></div><div><label>ลิงก์เกม (Wordwall / Kahoot / Quizizz ฯลฯ)</label><input type="url" data-k="gameUrl" value="${esc(L.gameUrl || '')}"></div></div>
      <div class="row"><div style="flex:3"><label>ภาระงาน / ชิ้นงานที่ให้นักเรียนส่ง</label><input type="text" data-k="assignment" value="${esc(L.assignment || '')}"></div><div><label>คะแนนเต็มชิ้นงาน (0 = ไม่มีงาน)</label><input type="number" data-k="workMax" value="${esc(L.workMax ?? 0)}"></div></div></div>
      <div class="card"><h2>แบบฝึกหัดและแบบทดสอบ</h2><div class="note small">รูปแบบ: เว้นบรรทัดว่างระหว่างข้อ · บรรทัดแรกเป็นคำถาม · บรรทัดถัดไปเป็นตัวเลือก · ใส่ <b>*</b> หน้าตัวเลือกที่ถูก</div>
      ${qa('pre', 'แบบทดสอบก่อนเรียน', '你好 แปลว่าอะไร\n*สวัสดี\nขอบคุณ\nลาก่อน\nคุณครู')}${qa('exercise', 'แบบฝึกหัด', '')}${qa('post', 'แบบทดสอบหลังเรียน', '')}
      <div class="btns"><button class="btn" id="cs">💾 บันทึกบทเรียน</button><button class="btn o" id="copy">คัดลอกข้อสอบก่อนเรียน → หลังเรียน</button></div></div>`;
    $('#lp').onchange = e => go('content', e.target.value);
    $$('[data-q]', m).forEach(e => e.oninput = () => $('#c_' + e.dataset.q).textContent = parseQuiz(e.value).length + ' ข้อ');
    $('#copy').onclick = () => { $('[data-q=post]').value = $('[data-q=pre]').value; $('[data-q=post]').oninput(); };
    $('#cs').onclick = async () => { $$('[data-k]', m).forEach(e => L[e.dataset.k] = e.dataset.k === 'workMax' ? num(e.value) : e.value); $$('[data-q]', m).forEach(e => L[e.dataset.q] = parseQuiz(e.value)); await saveSub(); };
  },

  /* ===== 6 คะแนน ===== */
  async scores(m, arg) {
    const [view, sel] = (arg || 'lesson').split('|'); const st = cls(SUB);
    const tabs = [['lesson', 'รายบทเรียน + ตรวจงาน'], ['unit', 'รายหน่วย + จิตพิสัย'], ['term', 'รายภาคเรียน'], ['year', 'รายปี'], ['stu', 'รายบุคคล']];
    let body = '';
    if (view === 'lesson') {
      const ls = lessonsOf(SUB); const l = ls.find(x => x.id === sel) || ls[0];
      if (!l) body = '<p class="muted">ไม่มีบทเรียน</p>';
      else {
        const s0 = lessonStats(SUB, l);
        body = `<label>บทเรียน</label><select id="ls">${ls.map(x => `<option value="${x.id}" ${x.id === l.id ? 'selected' : ''}>${esc(x.unitTitle)} › ${esc(x.title)}</option>`).join('')}</select>
        <div class="grid g4" style="margin:12px 0"><div class="stat"><span>ก่อนเรียนเฉลี่ย</span><b>${s0.preAvg}%</b></div><div class="stat"><span>หลังเรียนเฉลี่ย</span><b>${s0.postAvg}%</b></div><div class="stat"><span>แบบฝึกหัดเฉลี่ย</span><b>${s0.exAvg}%</b></div><div class="stat"><span>ส่งงาน</span><b>${s0.needWork ? s0.sent + '/' + s0.n : '–'}</b></div></div>
        <div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th><th>ก่อนเรียน /${(l.pre || []).length}</th><th>หลังเรียน /${(l.post || []).length}</th><th>แบบฝึกหัด /${(l.exercise || []).length}</th><th class="l">ผลงานที่ส่ง</th><th>คะแนนงาน /${num(l.workMax)}</th></tr>
        ${st.map(s => { const x = lessonRow(SUB, l, s.id, D.results); const w = x.r.work || {}; return `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td><td>${x.pre ?? '–'}</td><td>${x.post ?? '–'}</td><td>${x.ex ?? '–'}</td><td class="l small">${w.at ? `${w.link ? `<a href="${esc(w.link)}" target="_blank" rel="noopener">เปิดผลงาน</a> ` : ''}${esc(w.note || '')} <span class="muted">(${thaiDate(w.at)})</span>` : '<span class="pill p-bad">ยังไม่ส่ง</span>'}</td><td>${num(l.workMax) ? `<input type="number" data-ws="${s.id}" value="${x.work ?? ''}" max="${num(l.workMax)}">` : '–'}</td></tr>`; }).join('')}</table></div>
        ${num(l.workMax) ? '<div class="btns"><button class="btn" id="wsv">💾 บันทึกคะแนนงาน</button></div>' : ''}`;
      }
    }
    if (view === 'unit') {
      const u = SUB.units.find(x => x.id === sel) || SUB.units[0];
      if (!u) body = '<p class="muted">ไม่มีหน่วย</p>';
      else body = `<label>หน่วยการเรียนรู้</label><select id="us">${SUB.units.map(x => `<option value="${x.id}" ${x.id === u.id ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select>
        <div class="tw" style="margin-top:12px"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th>${u.lessons.map(l => `<th title="${esc(l.title)}">${esc(l.title.split(' ').slice(0, 2).join(' '))}</th>`).join('')}<th>จิตพิสัย /${num(SUB.affMax || 10)}</th><th>ส่งงาน</th><th>รวม</th><th>%</th></tr>
        ${st.map(s => { const U = unitRow(SUB, u, s.id, D.results, D.affective); return `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td>${U.rows.map(x => `<td>${r1(x.got)}/${x.max}</td>`).join('')}<td><input type="number" data-af="${s.id}" value="${U.affScore ?? ''}"></td><td>${U.sent}/${U.needWork}</td><td><b>${r1(U.got)}/${U.max}</b></td><td>${pct(U.got, U.max)}</td></tr>`; }).join('')}</table></div>
        <p class="small muted">จิตพิสัย: ความรับผิดชอบ ความตั้งใจ การมีส่วนร่วม ความมีวินัย (กรอกคะแนนแล้วกดบันทึก)</p><div class="btns"><button class="btn" id="afsv">💾 บันทึกคะแนนจิตพิสัย</button></div>`;
    }
    if (view === 'term') {
      const cs = classSummary(SUB);
      body = `<div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th>${SUB.units.map((u, i) => `<th>หน่วย ${i + 1}</th>`).join('')}<th>เก็บ (${num(SUB.wCollect ?? 60)})</th><th>กลางภาค (${num(SUB.wMid ?? 20)})</th><th>ปลายภาค (${num(SUB.wFinal ?? 20)})</th><th>รวม</th><th>เกรด</th></tr>
        ${cs.map(c => `<tr><td>${esc(c.s.no)}</td><td class="l">${esc(c.s.name)}</td>${c.units.map(u => `<td>${pct(u.got, u.max)}%</td>`).join('')}<td>${c.collect}</td><td>${c.midW}</td><td>${c.finW}</td><td><b>${c.total}</b></td><td><span class="pill ${+c.grade >= 1 ? 'p-ok' : 'p-bad'}">${c.grade}</span></td></tr>`).join('')}
        <tfoot><tr><td></td><td class="l">เฉลี่ย</td>${SUB.units.map((u, i) => `<td>${r1(avg(cs.map(c => pct(c.units[i].got, c.units[i].max))))}%</td>`).join('')}<td>${r1(avg(cs.map(c => c.collect)))}</td><td>${r1(avg(cs.map(c => c.midW)))}</td><td>${r1(avg(cs.map(c => c.finW)))}</td><td>${r1(avg(cs.map(c => c.total)))}</td><td></td></tr></tfoot></table></div>
        <div class="btns"><button class="btn o" id="tprint">🖨 พิมพ์ตารางคะแนน</button></div>`;
    }
    if (view === 'year') {
      const subs = D.subjects.filter(s => s.grade === SUB.grade && s.year === SUB.year).sort((a, b) => a.term.localeCompare(b.term));
      body = `<p class="muted">ทุกรายวิชาของชั้น ${esc(SUB.grade)} ปีการศึกษา ${esc(SUB.year)}</p><div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th>${subs.map(s => `<th>${esc(s.name)}<br><small>ภาค ${esc(s.term)}</small></th>`).join('')}<th>เฉลี่ยทั้งปี</th><th>GPA</th></tr>
        ${st.map(s => { const ss = subs.map(x => subjectSummary(x, s.id, D)); return `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td>${ss.map(x => `<td>${x.total} <span class="muted">(${x.grade})</span></td>`).join('')}<td><b>${r1(avg(ss.map(x => x.total)))}</b></td><td>${avg(ss.map(x => +x.grade)).toFixed(2)}</td></tr>`; }).join('')}</table></div>`;
    }
    if (view === 'stu') {
      const s = st.find(x => x.id === sel) || st[0];
      body = s ? `<label>นักเรียน</label><select id="ss">${st.map(x => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(x.no)}. ${esc(x.name)}</option>`).join('')}</select>${['lesson', 'unit', 'term', 'year', 'exam'].map(v => studentScoreHTML(s, D, v)).join('')}` : '<p class="muted">ไม่มีนักเรียนในชั้นนี้</p>';
    }
    m.innerHTML = title('📊 ตารางสรุปคะแนน การส่งงาน และจิตพิสัย') + subHead() + `<div class="card"><div class="tabs">${tabs.map(t => `<button class="tab ${t[0] === view ? 'on' : ''}" onclick="go('scores','${t[0]}')">${t[1]}</button>`).join('')}</div>${body}</div>`;
    if ($('#ls')) $('#ls').onchange = e => go('scores', 'lesson|' + e.target.value);
    if ($('#us')) $('#us').onchange = e => go('scores', 'unit|' + e.target.value);
    if ($('#ss')) $('#ss').onchange = e => go('scores', 'stu|' + e.target.value);
    if ($('#wsv')) $('#wsv').onclick = async () => { const lid = $('#ls').value; for (const e of $$('[data-ws]')) { if (e.value === '') continue; const id = e.dataset.ws + '_' + lid; const cur = D.results.find(r => r.id === id) || { id, studentId: e.dataset.ws, lessonId: lid, subjectId: SUB.id }; await DB.put('results', { ...cur, workScore: num(e.value) }); } toast('บันทึกคะแนนงานแล้ว'); go('scores', 'lesson|' + lid); };
    if ($('#afsv')) $('#afsv').onclick = async () => { const unitId = $('#us').value; for (const e of $$('[data-af]')) { if (e.value === '') continue; await DB.put('affective', { id: e.dataset.af + '_' + unitId, studentId: e.dataset.af, unitId, subjectId: SUB.id, score: num(e.value) }); } toast('บันทึกจิตพิสัยแล้ว'); go('scores', 'unit|' + unitId); };
    if ($('#tprint')) $('#tprint').onclick = () => printDoc('ตารางคะแนน', `<h1>ตารางสรุปคะแนนรายภาคเรียน</h1><div class="sub">รายวิชา${esc(SUB.name)} ชั้น ${esc(SUB.grade)} ภาคเรียนที่ ${esc(SUB.term)}/${esc(SUB.year)}</div>` + $('#main .tw').innerHTML);
  },

  /* ===== 7 สอบกลาง/ปลายภาค ===== */
  async exams(m) {
    const st = cls(SUB);
    m.innerHTML = title('🧾 คะแนนผลสอบกลางภาคและปลายภาค') + subHead() + `<div class="card">
      <div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th><th>กลางภาค /${num(SUB.maxMid || 20)}</th><th>ปลายภาค /${num(SUB.maxFinal || 20)}</th><th>หมายเหตุ</th></tr>
      ${st.map(s => { const e = D.exams.find(x => x.id === s.id + '_' + SUB.id) || {}; return `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td><td><input type="number" data-mid="${s.id}" value="${e.mid ?? ''}"></td><td><input type="number" data-fin="${s.id}" value="${e.final ?? ''}"></td><td><input type="text" style="width:140px!important" data-rm="${s.id}" value="${esc(e.remark || '')}" placeholder="ขาดสอบ/ร"></td></tr>`; }).join('')}</table></div>
      <div class="btns"><button class="btn" id="esv">💾 บันทึกคะแนนสอบ</button></div><p class="small muted">คะแนนเต็มแก้ได้ที่เมนู “โครงสร้างรายวิชา”</p></div>`;
    $('#esv').onclick = async () => { for (const s of st) { const id = s.id + '_' + SUB.id; const cur = D.exams.find(x => x.id === id) || {}; const mid = $(`[data-mid="${s.id}"]`).value, fin = $(`[data-fin="${s.id}"]`).value, rm = $(`[data-rm="${s.id}"]`).value; if (mid === '' && fin === '' && !rm && !cur.id) continue; await DB.put('exams', { ...cur, id, studentId: s.id, subjectId: SUB.id, mid: mid === '' ? null : num(mid), final: fin === '' ? null : num(fin), remark: rm }); } toast('บันทึกแล้ว'); };
  },

  /* ===== 8 คู่มือสอบแก้ตัว ===== */
  async remedial(m) {
    m.innerHTML = title('📖 คู่มือการสอบแก้ตัว แก้ศูนย์ แก้รอ') + `<div class="card"><p class="small muted">ข้อความนี้จะแสดงในหน้าผู้เรียน เมนู 5</p><textarea id="rt" style="min-height:420px">${esc(D.settings.remedial || DEFAULT_REMEDIAL)}</textarea>
      <div class="btns"><button class="btn" id="rsv">💾 บันทึก</button><button class="btn g" id="rdf">คืนค่าเริ่มต้น</button><button class="btn o" id="rpr">🖨 พิมพ์คู่มือ</button></div></div>`;
    $('#rsv').onclick = async () => { await DB.put('settings', { ...D.settings, id: 'main', remedial: $('#rt').value }); toast('บันทึกแล้ว'); };
    $('#rdf').onclick = () => $('#rt').value = DEFAULT_REMEDIAL;
    $('#rpr').onclick = () => printDoc('คู่มือสอบแก้ตัว', `<div class="pre">${esc($('#rt').value)}</div>`);
  },

  /* ===== 9 กิจกรรมเสริม ===== */
  async extra(m, arg) {
    const acts = [...D.activities];
    if (arg) {
      const A = arg === 'new' ? { id: uid('act'), teacherId: isAdmin() ? '' : USER.id, title: '', grade: '', content: '', videoUrl: '', gameUrl: '', quiz: [] } : acts.find(a => a.id === arg);
      m.innerHTML = title(arg === 'new' ? '🎯 เพิ่มกิจกรรมเสริม' : '🎯 แก้ไขกิจกรรม', '<button class="btn g s" onclick="go(\'extra\')">← กลับ</button>') + `<div class="card">
        <div class="row"><div style="flex:3"><label>ชื่อกิจกรรม</label><input type="text" id="at" value="${esc(A.title)}"></div><div><label>สำหรับชั้น (เว้นว่าง = ทุกชั้น)</label><input type="text" id="ag" value="${esc(A.grade || '')}" list="gl2"><datalist id="gl2">${gradesOf(D.students).map(g => `<option>${esc(g)}</option>`).join('')}</datalist></div></div>
        <label>เนื้อหา / ความรู้</label><textarea id="ac" class="zh" style="min-height:160px">${esc(A.content)}</textarea>
        <div class="row"><div><label>ลิงก์วิดีโอ</label><input type="url" id="av" value="${esc(A.videoUrl || '')}"></div><div><label>ลิงก์เกม</label><input type="url" id="agm" value="${esc(A.gameUrl || '')}"></div></div>
        <label>แบบทดสอบ (รูปแบบเดียวกับบทเรียน: ใส่ * หน้าคำตอบที่ถูก)</label><textarea id="aq" class="zh" style="min-height:160px">${esc(quizToText(A.quiz))}</textarea>
        <div class="btns"><button class="btn" id="asv">💾 บันทึก</button>${arg !== 'new' ? '<button class="btn red" id="adl">ลบกิจกรรม</button>' : ''}</div></div>`;
      $('#asv').onclick = async () => { Object.assign(A, { title: $('#at').value, grade: $('#ag').value.trim(), content: $('#ac').value, videoUrl: $('#av').value, gameUrl: $('#agm').value, quiz: parseQuiz($('#aq').value) }); if (!A.title) return toast('ใส่ชื่อกิจกรรม'); await DB.put('activities', A); toast('บันทึกแล้ว'); go('extra'); };
      if ($('#adl')) $('#adl').onclick = async () => { if (confirm('ลบกิจกรรมนี้?')) { await DB.remove('activities', A.id); go('extra'); } };
      return;
    }
    if (!isAdmin()) acts.splice(0, acts.length, ...acts.filter(a => !a.teacherId || a.teacherId === USER.id));
    const st = cls(SUB); const ac = acts.filter(a => !a.grade || a.grade === SUB.grade);
    m.innerHTML = title('🎯 กิจกรรมส่งเสริมการเรียนรู้นอกบทเรียน', '<button class="btn s" onclick="go(\'extra\',\'new\')">+ เพิ่มกิจกรรม</button>') + `
      <div class="card"><h2>กิจกรรมทั้งหมด</h2><div class="grid g3">${acts.map(a => `<div class="tile" onclick="go('extra','${a.id}')"><h4>${esc(a.title)}</h4><p>${a.grade ? 'ชั้น ' + esc(a.grade) : 'ทุกชั้น'} · ${(a.quiz || []).length} ข้อ · ทำแล้ว ${D.actResults.filter(r => r.actId === a.id).length} คน</p></div>`).join('') || '<p class="muted">ยังไม่มีกิจกรรม</p>'}</div></div>
      <div class="card"><h2>สรุปคะแนนกิจกรรมเสริม · ชั้น ${esc(SUB.grade)}</h2><p class="small muted">แยกจากคะแนนบทเรียน ใช้ประกอบการพิจารณาตัดสินผลการเรียนรายภาค</p>
      <div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th>${ac.map(a => `<th>${esc(a.title)}</th>`).join('')}<th>ทำแล้ว</th><th>% เฉลี่ย</th></tr>
      ${st.map(s => { const rs = ac.map(a => D.actResults.find(r => r.id === s.id + '_' + a.id)); const ps = rs.filter(r => r && r.total).map(r => pct(r.score, r.total)); return `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td>${rs.map(r => `<td>${r ? (r.score != null ? r.score + '/' + r.total : '') + (r.game != null ? ` 🎮${r.game}` : '') : '–'}</td>`).join('')}<td>${rs.filter(Boolean).length}/${ac.length}</td><td>${r1(avg(ps))}</td></tr>`; }).join('')}</table></div>
      <div class="btns"><button class="btn o" id="xp">🖨 พิมพ์สรุปคะแนนกิจกรรมเสริม</button></div></div>`;
    $('#xp').onclick = () => printDoc('สรุปคะแนนกิจกรรมเสริม', `<h1>สรุปคะแนนกิจกรรมส่งเสริมการเรียนรู้นอกบทเรียน</h1><div class="sub">ชั้น ${esc(SUB.grade)} ภาคเรียนที่ ${esc(SUB.term)}/${esc(SUB.year)}</div>` + $$('#main .tw')[0].innerHTML);
  },

  /* ===== 10 ผลประเมินความพึงพอใจ ===== */
  async survey(m) {
    const S = surveyStats(SUB); const rep = D.reports.find(r => r.id === SUB.id + '_survey') || { id: SUB.id + '_survey', fields: {} };
    m.innerHTML = title('💬 สรุปผลการประเมินความพึงพอใจ') + subHead() + `
      <div class="grid g3"><div class="stat"><span>ผู้ตอบแบบประเมิน</span><b>${S.n}/${cls(SUB).length}</b></div><div class="stat"><span>ค่าเฉลี่ยรวม (x̄)</span><b>${S.n ? S.mean.toFixed(2) : '–'}</b></div><div class="stat"><span>ระดับความพึงพอใจ</span><b style="font-size:22px">${S.n ? likertLevel(S.mean) : '–'}</b></div></div>
      <div class="card" style="margin-top:18px"><div class="tw" id="svT">${surveyTable(S)}</div>
      <h3>ความคิดเห็นของผู้เรียน (${S.comments.length})</h3>${S.comments.map(c => `<div class="note">${esc(c)}</div>`).join('') || '<p class="muted">ยังไม่มี</p>'}
      <h3>แนวทางการปรับปรุงการจัดการเรียนรู้</h3><textarea id="imp" style="min-height:140px" placeholder="เช่น ข้อที่ได้คะแนนต่ำสุด… ครูจะปรับปรุงโดย…">${esc(rep.fields.improve ?? suggestImprove(S))}</textarea>
      <div class="btns"><button class="btn" id="isv">💾 บันทึก</button><button class="btn o" id="ipr">🖨 พิมพ์รายงาน</button></div></div>`;
    $('#isv').onclick = async () => { rep.fields.improve = $('#imp').value; await DB.put('reports', rep); toast('บันทึกแล้ว'); };
    $('#ipr').onclick = () => printDoc('ผลการประเมินความพึงพอใจ', `<h1>สรุปผลการประเมินความพึงพอใจต่อการจัดการเรียนการสอน</h1><div class="sub">รายวิชา${esc(SUB.name)} ชั้น ${esc(SUB.grade)} ภาคเรียนที่ ${esc(SUB.term)}/${esc(SUB.year)}<br>ผู้ตอบแบบประเมิน ${S.n} คน</div>${surveyTable(S)}<h3>ความคิดเห็นของผู้เรียน</h3><ul>${S.comments.map(c => `<li>${esc(c)}</li>`).join('')}</ul><h3>แนวทางการปรับปรุงการจัดการเรียนรู้</h3><div class="pre">${esc($('#imp').value)}</div><div class="sign">ลงชื่อ.......................................................ผู้สอน<br>(${esc(SUB.teacher || '')})</div>`);
  },

  /* ===== 11 วิเคราะห์ภาพรวม ===== */
  async analysis(m) {
    const A = analyze(SUB); const rep = D.reports.find(r => r.id === SUB.id + '_analysis') || { id: SUB.id + '_analysis', fields: {} };
    m.innerHTML = title('📈 วิเคราะห์และสรุปภาพรวม ความก้าวหน้าของผู้เรียน และประสิทธิภาพการสอน') + subHead() + `
      <div class="grid g4"><div class="stat"><span>นักเรียน</span><b>${A.n}</b></div><div class="stat"><span>ก่อนเรียนเฉลี่ย → หลังเรียนเฉลี่ย</span><b>${A.preAvg}% → ${A.postAvg}%</b></div><div class="stat"><span>บทเรียนที่บรรลุ KPI</span><b>${A.kpiMet}/${A.lessons.length}</b></div><div class="stat"><span>คะแนนรวมเฉลี่ย</span><b>${A.totalAvg}</b></div>
      <div class="stat"><span>อัตราการส่งงาน</span><b>${A.sendRate}%</b></div><div class="stat"><span>ผ่านเกณฑ์ (เกรด ≥1)</span><b>${A.passRate}%</b></div><div class="stat"><span>ความพึงพอใจ</span><b>${A.sv.n ? A.sv.mean.toFixed(2) : '–'}</b></div><div class="stat"><span>เข้าร่วมกิจกรรมเสริม</span><b>${A.extraRate}%</b></div></div>
      <div class="grid g2" style="margin-top:18px"><div class="card"><h2>ความก้าวหน้ารายบทเรียน (ก่อน/หลังเรียน %)</h2>${A.lessons.map(x => `<div class="small" style="margin-top:8px"><b>${esc(x.l.title)}</b></div>${(x.l.pre || []).length ? `<div class="hbar"><span class="muted small">ก่อนเรียน</span><div class="bar"><i style="width:${x.preAvg}%;background:#fdba74"></i></div><span>${x.preAvg}</span></div>` : ''}<div class="hbar"><span class="muted small">หลังเรียน</span><div class="bar"><i style="width:${x.postAvg}%"></i></div><span>${x.postAvg}</span></div>`).join('')}</div>
      <div class="card"><h2>การกระจายระดับผลการเรียน</h2>${GRADE_TABLE.map(g => g[1]).map(g => `<div class="hbar"><span>เกรด ${g}</span><div class="bar"><i style="width:${pct(A.dist[g] || 0, A.n)}%"></i></div><span>${A.dist[g] || 0} คน</span></div>`).join('')}
      <h3>นักเรียนที่ควรได้รับการช่วยเหลือ</h3>${A.risk.length ? `<ul>${A.risk.map(r => `<li>${esc(r.s.no)}. ${esc(r.s.name)} — คะแนนรวม ${r.total} ${r.miss ? `· ค้างงาน ${r.miss} ชิ้น` : ''}</li>`).join('')}</ul>` : '<p class="muted">ไม่มี</p>'}</div></div>
      <div class="card"><h2>สถิติเปรียบเทียบก่อน–หลังเรียน (t-test แบบไม่อิสระ)</h2>${tTestHTML(A)}</div>
      <div class="card"><h2>บทสรุปและข้อเสนอแนะของผู้สอน</h2><textarea id="an" style="min-height:200px">${esc(rep.fields.text ?? A.autoText)}</textarea>
      <div class="btns"><button class="btn" id="asv">💾 บันทึก</button><button class="btn g" id="afill">↻ สร้างบทสรุปจากข้อมูลล่าสุด</button><button class="btn o" id="apr">🖨 พิมพ์รายงานวิเคราะห์</button></div></div>`;
    $('#afill').onclick = () => $('#an').value = A.autoText;
    $('#asv').onclick = async () => { rep.fields.text = $('#an').value; await DB.put('reports', rep); toast('บันทึกแล้ว'); };
    $('#apr').onclick = () => printDoc('รายงานวิเคราะห์ภาพรวม', `<h1>รายงานการวิเคราะห์และสรุปภาพรวม</h1><div class="sub">ความก้าวหน้าของผู้เรียนและประสิทธิภาพการจัดการเรียนการสอน<br>รายวิชา${esc(SUB.name)} ชั้น ${esc(SUB.grade)} ภาคเรียนที่ ${esc(SUB.term)}/${esc(SUB.year)}</div>${analysisTables(A)}<h2>บทสรุปและข้อเสนอแนะ</h2><div class="pre">${esc($('#an').value)}</div><div class="sign">ลงชื่อ.......................................................ผู้สอน<br>(${esc(SUB.teacher || '')})</div>`);
  }
};

/* ---------- ฟังก์ชันช่วย ---------- */
function weakStudents(u) {
  return cls(SUB).map(s => ({ s, U: unitRow(SUB, u, s.id, D.results, D.affective) })).filter(x => pct(x.U.got, x.U.max) < 50 || x.U.sent < x.U.needWork).map(x => `${x.s.no}. ${x.s.name} (ร้อยละ ${pct(x.U.got, x.U.max)}${x.U.sent < x.U.needWork ? `, ค้างงาน ${x.U.needWork - x.U.sent} ชิ้น` : ''})`).join('\n') || 'ไม่มี';
}
function surveyTable(S) {
  return `<table><tr><th class="l">รายการประเมิน</th><th>x̄</th><th>S.D.</th><th>ระดับ</th></tr>${S.items.map((it, i) => `${i === 0 || S.items[i - 1].side !== it.side ? `<tr><td class="l" colspan="4"><b>${it.side}</b></td></tr>` : ''}<tr><td class="l">${i + 1}. ${it.text}</td><td>${S.n ? it.mean.toFixed(2) : '–'}</td><td>${S.n ? it.sd.toFixed(2) : '–'}</td><td>${S.n ? likertLevel(it.mean) : '–'}</td></tr>`).join('')}<tfoot><tr><td class="l">รวมเฉลี่ย</td><td>${S.n ? S.mean.toFixed(2) : '–'}</td><td>${S.n ? S.sd.toFixed(2) : '–'}</td><td>${S.n ? likertLevel(S.mean) : '–'}</td></tr></tfoot></table>`;
}
function suggestImprove(S) {
  if (!S.n) return '';
  const low = [...S.items].sort((a, b) => a.mean - b.mean).slice(0, 2), hi = [...S.items].sort((a, b) => b.mean - a.mean)[0];
  return `ผู้เรียนมีความพึงพอใจโดยรวมอยู่ในระดับ${likertLevel(S.mean)} (x̄ = ${S.mean.toFixed(2)})\nข้อที่ได้คะแนนสูงสุด: ${hi.text} (x̄ = ${hi.mean.toFixed(2)})\nข้อที่ควรปรับปรุง: ${low.map(x => `${x.text} (x̄ = ${x.mean.toFixed(2)})`).join(', ')}\n\nแนวทางการปรับปรุง:\n1. \n2. \n3. `;
}
function analyze(sub) {
  const ls = lessonsOf(sub).map(l => ({ l, ...lessonStats(sub, l) }));
  const cs = classSummary(sub); const n = cs.length;
  const dist = {}; cs.forEach(c => dist[c.grade] = (dist[c.grade] || 0) + 1);
  const workL = lessonsOf(sub).filter(l => num(l.workMax) > 0);
  const sentTot = workL.reduce((s, l) => s + lessonStats(sub, l).sent, 0);
  const sendRate = pct(sentTot, workL.length * n);
  const risk = cs.map(c => ({ s: c.s, total: c.total, miss: workL.filter(l => !lessonRow(sub, l, c.s.id, D.results).sent).length })).filter(x => x.total < 50 || x.miss > 0);
  const acts = D.activities.filter(a => !a.grade || a.grade === sub.grade);
  const extraRate = pct(cls(sub).reduce((s, st) => s + acts.filter(a => D.actResults.some(r => r.id === st.id + '_' + a.id)).length, 0), acts.length * n);
  // คะแนนก่อน-หลังเรียนรายคน (เฉพาะบทที่มีทั้งสองแบบทดสอบ)
  const both = lessonsOf(sub).filter(l => (l.pre || []).length && (l.post || []).length);
  const pairs = cls(sub).map(s => { let a = 0, b = 0, ma = 0, mb = 0, ok = true; both.forEach(l => { const r = D.results.find(x => x.id === s.id + '_' + l.id); if (!r || r.pre == null || r.post == null) { ok = false; return; } a += r.pre; b += r.post; ma += l.pre.length; mb += l.post.length; }); return ok && both.length ? [pct(a, ma), pct(b, mb)] : null; }).filter(Boolean);
  const sv = surveyStats(sub);
  const A = { n, lessons: ls, preAvg: r1(avg(ls.filter(x => x.preAvg).map(x => x.preAvg))), postAvg: r1(avg(ls.filter(x => x.postAvg).map(x => x.postAvg))), kpiMet: ls.filter(x => x.kpiMet).length,
    totalAvg: r1(avg(cs.map(c => c.total))), passRate: pct(cs.filter(c => +c.grade >= 1).length, n), dist, sendRate, risk, extraRate, sv, pairs, cs };
  A.t = pairedT(pairs);
  A.autoText = `1. ความก้าวหน้าของผู้เรียน\nผู้เรียนจำนวน ${n} คน มีคะแนนแบบทดสอบก่อนเรียนเฉลี่ยร้อยละ ${A.preAvg} และหลังเรียนเฉลี่ยร้อยละ ${A.postAvg} เพิ่มขึ้นร้อยละ ${r1(A.postAvg - A.preAvg)}${A.t ? ` ผลการทดสอบ t-test พบว่า t = ${A.t.t} ${A.t.sig ? 'คะแนนหลังเรียนสูงกว่าก่อนเรียนอย่างมีนัยสำคัญทางสถิติที่ระดับ .05' : 'ยังไม่พบความแตกต่างอย่างมีนัยสำคัญ'}` : ''}\nคะแนนรวมเฉลี่ย ${A.totalAvg} คะแนน ผ่านเกณฑ์ร้อยละ ${A.passRate} อัตราการส่งงานร้อยละ ${A.sendRate}\n\n2. ประสิทธิภาพการจัดการเรียนการสอน\nบทเรียนที่บรรลุเป้าหมาย KPI ${A.kpiMet} จาก ${ls.length} บท${ls.filter(x => !x.kpiMet).length ? ` บทที่ยังไม่บรรลุ ได้แก่ ${ls.filter(x => !x.kpiMet).map(x => x.l.title).join(', ')}` : ''}\nความพึงพอใจของผู้เรียนต่อการจัดการเรียนการสอน${sv.n ? `อยู่ในระดับ${likertLevel(sv.mean)} (x̄ = ${sv.mean.toFixed(2)})` : ' (ยังไม่มีข้อมูล)'}\nการเข้าร่วมกิจกรรมเสริมการเรียนรู้ร้อยละ ${extraRate}\n\n3. ข้อเสนอแนะ\n- นักเรียนที่ต้องสอนซ่อมเสริม ${risk.length} คน\n- `;
  return A;
}
function pairedT(pairs) {
  if (pairs.length < 2) return null;
  const d = pairs.map(p => p[1] - p[0]); const md = avg(d), s = sd(d);
  if (!s) return { t: '∞', df: pairs.length - 1, sig: md > 0, md: r1(md) };
  const t = md / (s / Math.sqrt(d.length)); const df = d.length - 1;
  const crit = [0, 6.314, 2.920, 2.353, 2.132, 2.015, 1.943, 1.895, 1.860, 1.833, 1.812, 1.796, 1.782, 1.771, 1.761, 1.753, 1.746, 1.740, 1.734, 1.729, 1.725, 1.721, 1.717, 1.714, 1.711, 1.708, 1.706, 1.703, 1.701, 1.699, 1.697][Math.min(df, 30)] || 1.684;
  return { t: Math.round(t * 100) / 100, df, sig: t > crit, crit, md: r1(md) };
}
function tTestHTML(A) {
  const p = A.pairs; if (p.length < 2) return '<p class="muted">ต้องมีนักเรียนอย่างน้อย 2 คนที่ทำแบบทดสอบทั้งก่อนและหลังเรียนครบทุกบท</p>';
  const pre = p.map(x => x[0]), post = p.map(x => x[1]);
  return `<table><tr><th>การทดสอบ</th><th>N</th><th>x̄ (%)</th><th>S.D.</th><th>t</th><th>df</th><th>ผล</th></tr><tr><td>ก่อนเรียน</td><td>${p.length}</td><td>${r1(avg(pre))}</td><td>${r1(sd(pre))}</td><td rowspan="2">${A.t.t}</td><td rowspan="2">${A.t.df}</td><td rowspan="2">${A.t.sig ? 'แตกต่างอย่างมีนัยสำคัญ (p < .05)' : 'ไม่แตกต่างอย่างมีนัยสำคัญ'}</td></tr><tr><td>หลังเรียน</td><td>${p.length}</td><td>${r1(avg(post))}</td><td>${r1(sd(post))}</td></tr></table><p class="small muted">ทดสอบทางเดียว ค่าวิกฤต t(.05, ${A.t.df}) ≈ ${A.t.crit || '-'}</p>`;
}
function analysisTables(A) {
  return `<h2>ผลการเรียนรู้รายบทเรียน</h2><table><tr><th class="l">บทเรียน</th><th>ก่อนเรียน (%)</th><th>หลังเรียน (%)</th><th>พัฒนาการ</th><th>ผ่านเกณฑ์</th><th>KPI</th></tr>${A.lessons.map(x => `<tr><td class="l">${esc(x.l.title)}</td><td>${x.preAvg}</td><td>${x.postAvg}</td><td>${x.gain}</td><td>${x.passPct}%</td><td>${x.kpiMet ? 'บรรลุ' : 'ไม่บรรลุ'}</td></tr>`).join('')}</table>
  <h2>การกระจายระดับผลการเรียน</h2><table><tr>${GRADE_TABLE.map(g => `<th>${g[1]}</th>`).join('')}<th>รวม</th></tr><tr>${GRADE_TABLE.map(g => `<td>${A.dist[g[1]] || 0}</td>`).join('')}<td>${A.n}</td></tr><tr>${GRADE_TABLE.map(g => `<td>${pct(A.dist[g[1]] || 0, A.n)}%</td>`).join('')}<td>100%</td></tr></table>
  <h2>เปรียบเทียบผลสัมฤทธิ์ก่อน–หลังเรียน</h2>${tTestHTML(A)}`;
}
function planHTML(P, l) {
  const sec = (t, v) => `<h3>${t}</h3><div class="pre">${esc(v || '-')}</div>`;
  return `<h1>แผนการจัดการเรียนรู้ที่ ${esc(P.no)}</h1><div class="sub">รายวิชา${esc(SUB.name)} รหัสวิชา ${esc(SUB.code)} ชั้น ${esc(SUB.grade)}<br>${esc(l.unitTitle)} เรื่อง ${esc(l.title)} เวลา ${esc(P.hours)} ชั่วโมง<br>ภาคเรียนที่ ${esc(SUB.term)} ปีการศึกษา ${esc(SUB.year)} ผู้สอน ${esc(SUB.teacher)}</div>
  ${sec('1. มาตรฐานการเรียนรู้/ตัวชี้วัด', P.standard)}${sec('2. สาระสำคัญ', P.concept)}<h3>3. จุดประสงค์การเรียนรู้</h3><div class="pre">ด้านความรู้ (K): ${esc(P.objK)}\nด้านทักษะกระบวนการ (P): ${esc(P.objP)}\nด้านคุณลักษณะ (A): ${esc(P.objA)}</div>
  ${sec('4. ตัวชี้วัดความสำเร็จ (KPI)', P.kpi + `\n(เป้าหมาย: ผู้เรียนร้อยละ ${P.kpiTarget} ผ่านเกณฑ์ร้อยละ ${P.passPct})`)}${sec('5. สาระการเรียนรู้', P.scope)}
  <h3>6. กิจกรรมการเรียนรู้</h3><div class="pre"><b>ขั้นนำเข้าสู่บทเรียน</b>\n${esc(P.intro)}\n\n<b>ขั้นสอน/ขั้นฝึก</b>\n${esc(P.teach)}\n\n<b>ขั้นสรุปและประเมิน</b>\n${esc(P.sum)}</div>
  ${sec('7. สื่อและแหล่งเรียนรู้', P.media)}${sec('8. การวัดและประเมินผล', P.assess)}
  <div class="sign">ลงชื่อ.......................................................ผู้สอน<br>(${esc(SUB.teacher)})</div>
  <div class="sign">ความเห็นของผู้บริหาร ..............................................................................<br>ลงชื่อ.......................................................<br>(${esc(D.settings.director || '')})<br>${esc(D.settings.directorPos || 'ผู้อำนวยการ')}</div>`;
}
