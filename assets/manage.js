/* ===== ผู้ใช้ (ผู้ดูแลระบบ / ครูผู้สอน) · ปีการศึกษา–ภาคเรียน · ชั้นเรียน · นำเข้ารายชื่อจาก Excel ===== */
let USER = { role: 'admin' };
const isAdmin = () => USER.role === 'admin';
const myTeacher = () => isAdmin() ? null : D.teachers.find(t => t.id === USER.id) || null;
const visibleSubjects = () => isAdmin() ? D.subjects : D.subjects.filter(s => s.teacherId === USER.id);

/* ---------- รหัสผ่าน: เก็บเป็นค่าแฮช ไม่เก็บรหัสจริง ---------- */
async function hashPin(pin) {
  const v = 'cp-salt|' + pinNorm(pin);
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
    return 'sha256:' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (const c of v) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return 'djb2:' + (h >>> 0).toString(16);
}

/* ---------- เข้าสู่ระบบ ---------- */
function readSession() {
  let s = null; try { s = sessionStorage.getItem('cp_admin'); } catch (e) { }
  if (s === '1') return { role: 'admin' };
  try { return JSON.parse(s); } catch (e) { return null; }
}
function saveSession(u) { try { sessionStorage.setItem('cp_admin', JSON.stringify(u)); } catch (e) { } }

function loginView(tab) {
  const teachers = [...D.teachers].sort((a, b) => a.name.localeCompare(b.name, 'th'));
  tab = tab || (teachers.length ? 'teacher' : 'admin');
  $('#app').innerHTML = `<div class="login"><div class="card"><div class="hero-ic"><img src="assets/logo.png" alt="ตราโรงเรียนนครวิทยาคม"></div>
    <h2 class="center" style="margin:0 0 10px;color:var(--or-dd)">เข้าสู่ระบบ</h2>
    <div class="tabs" style="justify-content:center"><button class="tab ${tab === 'teacher' ? 'on' : ''}" data-tab="teacher">👩‍🏫 ครูผู้สอน</button><button class="tab ${tab === 'admin' ? 'on' : ''}" data-tab="admin">🛡 ผู้ดูแลระบบ</button></div>
    ${tab === 'teacher' ? (teachers.length ? `<label for="tSel">ชื่อครูผู้สอน</label><select id="tSel">${teachers.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select>` : '<div class="note small">ยังไม่มีบัญชีครู — ให้ผู้ดูแลระบบเพิ่มครูในเมนู “ครูผู้สอน” ก่อน</div>') : ''}
    <label for="pin">${tab === 'admin' ? 'รหัสผ่านผู้ดูแลระบบ' : 'รหัสผ่าน'}</label>
    <div class="pwbox"><input type="text" id="pin" class="pin-hide" placeholder="คลิกที่นี่แล้วพิมพ์รหัสผ่าน" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button id="eye" type="button" class="eye" title="แสดงรหัสผ่าน" aria-label="แสดงรหัสผ่าน">${EYE_OPEN}</button></div>
    <div class="btns"><button class="btn" id="go" style="width:100%;justify-content:center">เข้าสู่ระบบ</button></div>
    <div id="pinMsg"></div>
    ${tab === 'admin' && !window.ADMIN_PIN_HASH && window.ADMIN_PIN === '1234' ? '<div class="note small">รหัสผู้ดูแลระบบเริ่มต้นคือ 1234 — เปลี่ยนได้ในไฟล์ config.js</div>' : ''}</div></div>`;
  $$('[data-tab]').forEach(b => b.onclick = () => loginView(b.dataset.tab));
  const bad = msg => { $('#pinMsg').innerHTML = `<div class="note small" style="border-color:var(--bad)">${msg}</div>`; $('#pin').select(); };
  const ok = async () => {
    const v = $('#pin').value;
    if (tab === 'admin') {
      const okPin = window.ADMIN_PIN_HASH ? (await hashPin(v)) === window.ADMIN_PIN_HASH : window.ADMIN_PIN != null && (v === String(window.ADMIN_PIN) || pinNorm(v) === pinNorm(window.ADMIN_PIN));
      if (okPin) { USER = { role: 'admin' }; saveSession(USER); shell(); }
      else bad('รหัสไม่ถูกต้อง — กดรูปตาในช่องเพื่อดูสิ่งที่พิมพ์ และตรวจสอบรหัสในไฟล์ config.js');
    } else {
      const t = D.teachers.find(x => x.id === $('#tSel')?.value); if (!t) return;
      if (t.pinHash && t.pinHash === await hashPin(v)) { USER = { role: 'teacher', id: t.id }; saveSession(USER); lsSet('cp_adm_sub', null); shell(); }
      else bad('รหัสไม่ถูกต้อง — ถ้าลืมรหัส ให้ผู้ดูแลระบบตั้งรหัสใหม่ในเมนู “ครูผู้สอน”');
    }
  };
  $('#eye').onclick = () => { const i = $('#pin'), b = $('#eye'); const show = i.classList.toggle('pin-hide') === false;
    b.innerHTML = show ? EYE_OFF : EYE_OPEN; b.title = b.ariaLabel = show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'; i.focus(); };
  setTimeout(() => $('#pin') && $('#pin').focus(), 100);
  $('#go').onclick = ok; $('#pin').onkeydown = e => { if (e.key === 'Enter') ok(); };
}

/* ---------- ชั้นเรียน ---------- */
const LEVELS = ['อ.1', 'อ.2', 'อ.3', 'ป.1', 'ป.2', 'ป.3', 'ป.4', 'ป.5', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'];
function normClass(s) {
  s = String(s || '').trim().replace(/\s+/g, '');
  const m = s.match(/^(อ|ป|ม|ปวช|ปวส)\.?(\d+)[\/\-_.](\d+)$/);
  return m ? `${m[1]}.${m[2]}/${m[3]}` : s;
}
const levelOrder = n => { const m = String(n).match(/^(อ|ป|ม|ปวช|ปวส)\.(\d+)\/(\d+)$/); return m ? ['อ', 'ป', 'ม', 'ปวช', 'ปวส'].indexOf(m[1]) * 10000 + +m[2] * 100 + +m[3] : 999999; };
function classNames() {
  const set = new Set([...D.classes.map(c => c.name), ...D.students.map(s => s.grade), ...D.subjects.map(s => s.grade)].filter(Boolean));
  return [...set].sort((a, b) => levelOrder(a) - levelOrder(b) || a.localeCompare(b, 'th'));
}
async function ensureClass(name) {
  if (!name || D.classes.some(c => c.name === name)) return;
  const c = { id: uid('cls'), name }; await DB.put('classes', c); D.classes.push(c);
}

/* ---------- ปีการศึกษา / ภาคเรียน ---------- */
const termKey = (y, t) => `${y}-${t}`;
const termLabel = t => `ภาคเรียนที่ ${t.term}/${t.year}`;
function termList() {
  const arr = [...D.terms];
  const cur = termKey(D.settings.year, D.settings.term);
  if (!arr.some(t => t.id === cur)) arr.push({ id: cur, year: String(D.settings.year), term: String(D.settings.term) });
  D.subjects.forEach(s => { const k = termKey(s.year, s.term); if (s.year && !arr.some(t => t.id === k)) arr.push({ id: k, year: String(s.year), term: String(s.term) }); });
  return arr.sort((a, b) => b.year.localeCompare(a.year) || String(b.term).localeCompare(String(a.term)));
}

/* ---------- โหลดไลบรารีอ่าน/เขียน Excel (SheetJS) ---------- */
async function needXLSX() {
  if (window.XLSX) return window.XLSX;
  toast('กำลังเตรียมตัวอ่านไฟล์ Excel…');
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
  return window.XLSX;
}

/* อ่านรายชื่อจากไฟล์ Excel/CSV → [{grade, no, code, name}] */
function parseRoster(wb, fallbackClass) {
  const out = [];
  const sheetIsClass = n => /^(อ|ป|ม|ปวช|ปวส)\.?\s*\d+\s*[\/\-_.]\s*\d+$/.test(String(n).trim());
  const multi = wb.SheetNames.length > 1 && wb.SheetNames.some(sheetIsClass);
  for (const sn of (multi ? wb.SheetNames.filter(sheetIsClass) : [wb.SheetNames[0]])) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: false, defval: '' }).map(r => r.map(c => String(c ?? '').trim()));
    let h = rows.findIndex(r => r.some(c => /^(เลขที่|ที่|no\.?)$/i.test(c)) && r.some(c => /ชื่อ|name/i.test(c)));
    const H = h >= 0 ? rows[h] : [];
    const col = re => H.findIndex(c => re.test(c));
    const iNo = h >= 0 ? col(/^(เลขที่|ที่|no\.?)$/i) : 0;
    const iCode = col(/เลขประจำตัว|รหัส(นักเรียน)?|student\s*id/i);
    const iPre = col(/คำนำหน้า|prefix|title/i);
    const iFull = col(/ชื่อ\s*[-–]?\s*(นาม)?สกุล|ชื่อ\s*และ\s*(นาม)?สกุล|full\s*name/i);
    const iFirst = iFull >= 0 ? -1 : col(/^ชื่อ$|^first\s*name$|^name$/i);
    const iLast = iFull >= 0 ? -1 : col(/^(นาม)?สกุล$|last\s*name|surname/i);
    const iCls = col(/^(ชั้น|ห้อง|ชั้น\/ห้อง|ชั้นเรียน|class)$/i);
    const nameAt = r => {
      if (h < 0) return r[1] || '';
      if (iFull >= 0) return ((iPre >= 0 ? r[iPre] : '') + r[iFull]).trim();
      const first = iFirst >= 0 ? r[iFirst] : '', last = iLast >= 0 ? r[iLast] : '';
      return `${iPre >= 0 ? r[iPre] : ''}${first}${last ? ' ' + last : ''}`.trim();
    };
    const grade = multi ? normClass(sn) : null;
    rows.slice(h + 1).forEach((r, i) => {
      const name = nameAt(r).replace(/\s+/g, ' ');
      if (!name || /^(ชื่อ|รวม|หมายเหตุ)/.test(name)) return;
      const no = String(iNo >= 0 && r[iNo] ? r[iNo] : '').replace(/[^\d]/g, '') || String(i + 1);
      out.push({ grade: grade || (iCls >= 0 && r[iCls] ? normClass(r[iCls]) : fallbackClass), no, code: iCode >= 0 ? r[iCode] : '', name });
    });
  }
  return out;
}

/* ===== หน้า: ชั้นเรียนและรายชื่อนักเรียน ===== */
V.students = async function (m, arg) {
  const names = classNames(); const g = arg && names.includes(arg) ? arg : names[0] || '';
  const list = sortStudents(D.students.filter(s => s.grade === g));
  m.innerHTML = title('👥 ชั้นเรียนและรายชื่อนักเรียน') + `
  <div class="card"><h2>ชั้นเรียน / ห้องเรียน</h2>
    <div class="tabs">${names.map(x => `<button class="tab ${x === g ? 'on' : ''}" data-g="${esc(x)}">${esc(x)} <span class="muted">(${D.students.filter(s => s.grade === x).length})</span></button>`).join('') || '<p class="muted">ยังไม่มีชั้นเรียน</p>'}</div>
    <details class="acc"><summary>+ เพิ่มชั้นเรียน / ห้องเรียน</summary><div>
      <div class="row"><div><label>ระดับชั้น</label><select id="cLv">${LEVELS.map(l => `<option ${l === 'ม.1' ? 'selected' : ''}>${l}</option>`).join('')}<option value="__">อื่น ๆ (พิมพ์เอง)</option></select></div>
      <div id="cLvOtherBox" hidden><label>ระดับชั้น (พิมพ์เอง)</label><input type="text" id="cLvOther" placeholder="เช่น ปวช.1"></div>
      <div><label>ห้องที่</label><input type="number" id="cFrom" value="1" min="1"></div><div><label>ถึงห้องที่</label><input type="number" id="cTo" value="1" min="1"></div>
      <div style="flex:0"><button class="btn" id="cAdd">เพิ่ม</button></div></div>
      <p class="small muted">ตัวอย่าง: ม.1 ห้องที่ 1 ถึง 4 → สร้าง ม.1/1, ม.1/2, ม.1/3, ม.1/4</p></div></details>
  </div>
  ${g ? `<div class="card"><div class="ptitle" style="margin-bottom:10px"><h2 style="font-size:20px">ชั้น ${esc(g)} · ${list.length} คน</h2><div class="sp"></div>
      <label class="btn" style="margin:0">📥 นำเข้าจาก Excel<input type="file" id="xlsIn" accept=".xlsx,.xls,.csv" hidden></label>
      <button class="btn o" id="xlsTpl">⬇ แบบฟอร์ม Excel</button>
      <button class="btn red s" id="cDel">ลบชั้นนี้</button></div>
    <div id="imp"></div>
    ${list.length ? `<div class="tw"><table><tr><th>เลขที่</th><th>เลขประจำตัว</th><th class="l">ชื่อ – สกุล</th><th>ชั้น/ห้อง</th><th></th></tr>${list.map(s => `<tr><td><input type="text" value="${esc(s.no)}" data-id="${s.id}" data-f="no"></td><td><input type="text" style="width:110px!important" value="${esc(s.code || '')}" data-id="${s.id}" data-f="code"></td><td class="l"><input type="text" style="width:100%!important;text-align:left" value="${esc(s.name)}" data-id="${s.id}" data-f="name"></td><td><input type="text" value="${esc(s.grade)}" data-id="${s.id}" data-f="grade" list="clsList"></td><td><button class="btn red s" data-del="${s.id}">ลบ</button></td></tr>`).join('')}</table></div>
    <datalist id="clsList">${names.map(x => `<option>${esc(x)}</option>`).join('')}</datalist>
    <div class="btns"><button class="btn" id="saveAll">💾 บันทึกการแก้ไข</button></div>` : '<div class="note">ชั้นนี้ยังไม่มีรายชื่อ — กด “นำเข้าจาก Excel” หรือเพิ่มทีละคนด้านล่าง</div>'}
  </div>
  <div class="card"><h2>เพิ่มนักเรียนทีละคน</h2><div class="row"><div><label>เลขที่</label><input type="number" id="nn" value="${list.length + 1}"></div><div><label>เลขประจำตัว</label><input type="text" id="nc"></div><div style="flex:3"><label>ชื่อ – สกุล</label><input type="text" id="nm" placeholder="ด.ช.สมชาย ใจดี"></div><div style="flex:0"><button class="btn" id="add">เพิ่ม</button></div></div></div>
  <div class="card"><h2>วิธีนำเข้าจาก Excel</h2><div class="small">
    1) กด <b>⬇ แบบฟอร์ม Excel</b> แล้วกรอกรายชื่อ หรือใช้ไฟล์รายชื่อเดิมของโรงเรียนได้เลย ขอให้มีหัวคอลัมน์ <b>เลขที่</b> และ <b>ชื่อ</b> (จะแยก คำนำหน้า / ชื่อ / นามสกุล หรือรวมเป็นช่องเดียวก็ได้)<br>
    2) กด <b>📥 นำเข้าจาก Excel</b> เลือกไฟล์ ตรวจรายชื่อที่แสดง แล้วกดยืนยัน<br>
    3) นำเข้าหลายห้องในไฟล์เดียวได้: ตั้งชื่อแต่ละแผ่นงาน (sheet) เป็นชื่อห้อง เช่น <b>ม.1-1</b>, <b>ม.1-2</b> หรือเพิ่มคอลัมน์ <b>ชั้น</b></div></div>` : ''}`;
  $$('[data-g]', m).forEach(b => b.onclick = () => go('students', b.dataset.g));
  $('#cLv').onchange = e => $('#cLvOtherBox').hidden = e.target.value !== '__';
  $('#cAdd').onclick = async () => {
    const lv = $('#cLv').value === '__' ? $('#cLvOther').value.trim() : $('#cLv').value; if (!lv) return toast('ระบุระดับชั้น');
    const a = Math.max(1, num($('#cFrom').value)), b = Math.max(a, num($('#cTo').value)); let first = null;
    for (let r = a; r <= b; r++) { const n = `${lv}/${r}`; first = first || n; await ensureClass(n); }
    toast('เพิ่มชั้นเรียนแล้ว'); go('students', first);
  };
  if (!g) return;
  $('#cDel').onclick = async () => {
    if (!confirm(`ลบชั้น ${g}${list.length ? ` และรายชื่อนักเรียน ${list.length} คนในชั้นนี้` : ''}?`)) return;
    for (const s of list) await DB.remove('students', s.id);
    for (const c of D.classes.filter(c => c.name === g)) await DB.remove('classes', c.id);
    toast('ลบแล้ว'); go('students');
  };
  if ($('#saveAll')) $('#saveAll').onclick = async () => {
    const ch = {}; $$('[data-id]', m).forEach(e => { (ch[e.dataset.id] ||= {})[e.dataset.f] = e.dataset.f === 'grade' ? normClass(e.value) : e.value.trim(); });
    const arr = Object.keys(ch).map(id => ({ ...D.students.find(x => x.id === id), ...ch[id] }));
    for (const s of arr) await ensureClass(s.grade);
    await DB.putMany('students', arr); toast('บันทึกแล้ว'); go('students', g);
  };
  $$('[data-del]', m).forEach(b => b.onclick = async () => { if (confirm('ลบนักเรียนคนนี้?')) { await DB.remove('students', b.dataset.del); go('students', g); } });
  $('#add').onclick = async () => { const nm = $('#nm').value.trim(); if (!nm) return toast('กรอกชื่อ'); await ensureClass(g); await DB.put('students', { id: uid('stu'), grade: g, no: String(num($('#nn').value) || list.length + 1), code: $('#nc').value.trim(), name: nm }); toast('เพิ่มแล้ว'); go('students', g); };
  $('#xlsTpl').onclick = async () => {
    try { const X = await needXLSX(); const ws = X.utils.aoa_to_sheet([['เลขที่', 'เลขประจำตัวนักเรียน', 'คำนำหน้า', 'ชื่อ', 'นามสกุล']]); ws['!cols'] = [{ wch: 8 }, { wch: 20 }, { wch: 12 }, { wch: 22 }, { wch: 22 }];
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, g.replace(/\//g, '-')); X.writeFile(wb, `แบบฟอร์มรายชื่อนักเรียน ${g.replace(/\//g, '-')}.xlsx`); }
    catch (e) { console.error(e); toast('โหลดตัวสร้างไฟล์ Excel ไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต'); }
  };
  $('#xlsIn').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let rows;
    try { const X = await needXLSX(); const wb = X.read(await f.arrayBuffer(), { type: 'array' }); rows = parseRoster(wb, g); }
    catch (err) { console.error(err); return toast('อ่านไฟล์ไม่สำเร็จ — ใช้ไฟล์ .xlsx .xls หรือ .csv'); }
    if (!rows.length) return $('#imp').innerHTML = '<div class="note" style="border-color:var(--bad)">ไม่พบรายชื่อในไฟล์ — ตรวจสอบว่ามีคอลัมน์ “เลขที่” และ “ชื่อ”</div>';
    const byCls = {}; rows.forEach(r => (byCls[r.grade] ||= []).push(r));
    $('#imp').innerHTML = `<div class="card" style="border:2px solid var(--or);box-shadow:none"><h3 style="margin-top:0">ตรวจสอบก่อนนำเข้า: พบ ${rows.length} คน ใน ${Object.keys(byCls).length} ห้อง (ไฟล์ ${esc(f.name)})</h3>
      ${Object.entries(byCls).map(([c, rs]) => `<details class="acc" ${Object.keys(byCls).length === 1 ? 'open' : ''}><summary>ชั้น ${esc(c)} — ${rs.length} คน ${D.students.some(s => s.grade === c) ? `<span class="pill p-wait">มีรายชื่อเดิม ${D.students.filter(s => s.grade === c).length} คน</span>` : '<span class="pill p-ok">ห้องใหม่</span>'}</summary><div><div class="tw" style="max-height:300px"><table><tr><th>เลขที่</th><th>เลขประจำตัว</th><th class="l">ชื่อ – สกุล</th></tr>${rs.map(r => `<tr><td>${esc(r.no)}</td><td>${esc(r.code)}</td><td class="l">${esc(r.name)}</td></tr>`).join('')}</table></div></div></details>`).join('')}
      <label style="font-weight:400;display:flex;gap:8px;align-items:flex-start;margin-top:12px"><input type="radio" name="impMode" value="merge" checked style="margin-top:6px;accent-color:var(--or)"> <span><b>อัปเดตและเพิ่ม</b> — จับคู่ตามเลขที่ (หรือเลขประจำตัว) แก้ชื่อคนเดิม เพิ่มคนใหม่ <span class="muted">· คะแนนเดิมไม่หาย</span></span></label>
      <label style="font-weight:400;display:flex;gap:8px;align-items:flex-start"><input type="radio" name="impMode" value="replace" style="margin-top:6px;accent-color:var(--or)"> <span><b>ลบรายชื่อเดิมของห้องเหล่านี้แล้วนำเข้าใหม่</b> <span class="muted">· ใช้ตอนขึ้นปีการศึกษาใหม่</span></span></label>
      <div class="btns"><button class="btn" id="impGo">✅ ยืนยันนำเข้า ${rows.length} คน</button><button class="btn g" id="impNo">ยกเลิก</button></div></div>`;
    $('#impNo').onclick = () => $('#imp').innerHTML = '';
    $('#impGo').onclick = async () => {
      const mode = $('input[name=impMode]:checked').value;
      if (mode === 'replace' && !confirm('ลบรายชื่อเดิมของห้องที่นำเข้า แล้วใช้รายชื่อจากไฟล์แทน?')) return;
      $('#impGo').disabled = true; $('#impGo').textContent = 'กำลังนำเข้า…';
      const put = [];
      for (const [c, rs] of Object.entries(byCls)) {
        await ensureClass(c);
        const old = D.students.filter(s => s.grade === c);
        if (mode === 'replace') for (const s of old) await DB.remove('students', s.id);
        for (const r of rs) {
          const ex = mode === 'merge' && (old.find(s => r.code && s.code === r.code) || old.find(s => String(s.no) === String(r.no)));
          put.push(ex ? { ...ex, no: r.no, name: r.name, code: r.code || ex.code || '' } : { id: uid('stu'), grade: c, no: r.no, code: r.code, name: r.name });
        }
      }
      await DB.putMany('students', put);
      toast(`นำเข้าเรียบร้อย ${put.length} คน`); go('students', Object.keys(byCls)[0]);
    };
  };
};

/* ===== หน้า: ปีการศึกษาและภาคเรียน (ผู้ดูแลระบบ) ===== */
V.terms = async function (m) {
  const terms = termList(); const cur = termKey(D.settings.year, D.settings.term);
  m.innerHTML = title('📅 ปีการศึกษาและภาคเรียน') + `
  <div class="card"><h2>ภาคเรียนทั้งหมด</h2><div class="tw"><table><tr><th>ปีการศึกษา</th><th>ภาคเรียน</th><th>รายวิชา</th><th>สถานะ</th><th></th></tr>
  ${terms.map(t => { const n = D.subjects.filter(s => termKey(s.year, s.term) === t.id).length; return `<tr><td>${esc(t.year)}</td><td>${esc(t.term)}</td><td>${n}</td><td>${t.id === cur ? '<span class="pill p-ok">ภาคเรียนปัจจุบัน</span>' : `<button class="btn o s" data-cur="${t.id}">ตั้งเป็นภาคเรียนปัจจุบัน</button>`}</td><td>${t.id !== cur && !n ? `<button class="btn red s" data-tdel="${t.id}">ลบ</button>` : ''}</td></tr>`; }).join('')}</table></div>
  <p class="small muted">ภาคเรียนปัจจุบันจะแสดงที่หัวเว็บ และหน้าผู้เรียนจะแสดงรายวิชาของปีการศึกษาปัจจุบัน</p></div>
  <div class="card"><h2>เพิ่มปีการศึกษา / ภาคเรียน</h2><div class="row"><div><label>ปีการศึกษา (พ.ศ.)</label><input type="number" id="ty" value="${num(D.settings.year) + 1}"></div>
  <div><label>ภาคเรียน</label><select id="tt"><option value="1">1</option><option value="2">2</option><option value="ฤดูร้อน">ฤดูร้อน</option><option value="all">ภาค 1 และ 2</option></select></div><div style="flex:0"><button class="btn" id="tAdd">เพิ่ม</button></div></div></div>`;
  $('#tAdd').onclick = async () => {
    const y = String($('#ty').value).trim(); if (!/^\d{4}$/.test(y)) return toast('ใส่ปี พ.ศ. 4 หลัก');
    for (const t of ($('#tt').value === 'all' ? ['1', '2'] : [$('#tt').value])) await DB.put('terms', { id: termKey(y, t), year: y, term: t });
    toast('เพิ่มแล้ว'); go('terms');
  };
  $$('[data-cur]', m).forEach(b => b.onclick = async () => { const t = terms.find(x => x.id === b.dataset.cur); if (!D.terms.some(x => x.id === t.id)) await DB.put('terms', t); await DB.put('settings', { ...D.settings, id: 'main', year: t.year, term: t.term }); toast('ตั้งเป็น' + termLabel(t) + 'แล้ว'); location.reload(); });
  $$('[data-tdel]', m).forEach(b => b.onclick = async () => { if (confirm('ลบภาคเรียนนี้?')) { await DB.remove('terms', b.dataset.tdel); go('terms'); } });
};

/* ===== หน้า: ครูผู้สอน (ผู้ดูแลระบบ) ===== */
V.teachers = async function (m) {
  const ts = [...D.teachers].sort((a, b) => a.name.localeCompare(b.name, 'th'));
  m.innerHTML = title('👩‍🏫 ครูผู้สอน') + `
  <div class="card"><h2>บัญชีครูผู้สอน (${ts.length} คน)</h2><p class="small muted">ครูแต่ละคนเข้าสู่ระบบด้วยชื่อและรหัสผ่านของตนเอง และเห็นเฉพาะรายวิชาของตนเอง</p>
  <div class="tw"><table><tr><th class="l">ชื่อ – สกุล</th><th class="l">ตำแหน่ง</th><th class="l">กลุ่มสาระ</th><th>รายวิชา</th><th></th></tr>
  ${ts.map(t => `<tr><td class="l"><input type="text" style="width:100%!important;text-align:left" value="${esc(t.name)}" data-tid="${t.id}" data-f="name"></td><td class="l"><input type="text" style="width:140px!important;text-align:left" value="${esc(t.position || '')}" data-tid="${t.id}" data-f="position"></td><td class="l"><input type="text" style="width:160px!important;text-align:left" value="${esc(t.dept || '')}" data-tid="${t.id}" data-f="dept"></td><td>${D.subjects.filter(s => s.teacherId === t.id).length}</td>
    <td style="white-space:nowrap"><button class="btn o s" data-reset="${t.id}">ตั้งรหัสใหม่</button> <button class="btn red s" data-tdel="${t.id}">ลบ</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">ยังไม่มีครู</td></tr>'}</table></div>
  ${ts.length ? '<div class="btns"><button class="btn" id="tSave">💾 บันทึกการแก้ไข</button></div>' : ''}</div>
  <div class="card"><h2>เพิ่มครูผู้สอน</h2><div class="row"><div style="flex:2"><label>ชื่อ – สกุล</label><input type="text" id="tn" placeholder="นางสาว..."></div><div><label>ตำแหน่ง/วิทยฐานะ</label><input type="text" id="tp" placeholder="ครู คศ.1"></div><div><label>กลุ่มสาระการเรียนรู้</label><input type="text" id="td" placeholder="ภาษาต่างประเทศ"></div></div>
  <div class="row"><div><label>รหัสผ่านเริ่มต้น (อย่างน้อย 4 ตัว)</label><input type="text" id="tpin" placeholder="เช่น 2569"></div><div style="flex:0"><button class="btn" id="tAdd">+ เพิ่มครู</button></div></div>
  <p class="small muted">แจ้งรหัสให้ครูแต่ละคน ครูเปลี่ยนรหัสเองได้ที่หน้า “ภาพรวม” หลังเข้าสู่ระบบ</p></div>
  <div class="card"><h2>กำหนดครูผู้สอนให้รายวิชาเดิม</h2><div class="tw"><table><tr><th class="l">รายวิชา</th><th>ชั้น</th><th>ภาค/ปี</th><th class="l">ครูผู้สอน</th></tr>
  ${D.subjects.map(s => `<tr><td class="l">${esc(s.name)}</td><td>${esc(s.grade)}</td><td>${esc(s.term)}/${esc(s.year)}</td><td class="l"><select data-assign="${s.id}" style="width:auto"><option value="">— ยังไม่กำหนด —</option>${ts.map(t => `<option value="${t.id}" ${s.teacherId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></td></tr>`).join('')}</table></div></div>`;
  $('#tAdd').onclick = async () => {
    const name = $('#tn').value.trim(), pin = $('#tpin').value.trim();
    if (!name) return toast('กรอกชื่อครู'); if (pinNorm(pin).length < 4) return toast('รหัสผ่านอย่างน้อย 4 ตัว');
    await DB.put('teachers', { id: uid('tch'), name, position: $('#tp').value.trim(), dept: $('#td').value.trim(), pinHash: await hashPin(pin) });
    toast('เพิ่มครูแล้ว'); go('teachers');
  };
  if ($('#tSave')) $('#tSave').onclick = async () => {
    const ch = {}; $$('[data-tid]', m).forEach(e => (ch[e.dataset.tid] ||= {})[e.dataset.f] = e.value.trim());
    for (const id in ch) { const t = { ...D.teachers.find(x => x.id === id), ...ch[id] }; await DB.put('teachers', t);
      for (const s of D.subjects.filter(s => s.teacherId === id && s.teacher !== t.name)) await DB.put('subjects', { ...s, teacher: t.name }); }
    toast('บันทึกแล้ว'); go('teachers');
  };
  $$('[data-reset]', m).forEach(b => b.onclick = async () => { const t = D.teachers.find(x => x.id === b.dataset.reset); const p = prompt(`ตั้งรหัสผ่านใหม่ให้ ${t.name} (อย่างน้อย 4 ตัว)`); if (p == null) return; if (pinNorm(p).length < 4) return toast('รหัสผ่านอย่างน้อย 4 ตัว'); await DB.put('teachers', { ...t, pinHash: await hashPin(p) }); toast('ตั้งรหัสใหม่แล้ว'); });
  $$('[data-tdel]', m).forEach(b => b.onclick = async () => { const t = D.teachers.find(x => x.id === b.dataset.tdel); if (!confirm(`ลบบัญชี ${t.name}? (รายวิชาของครูจะยังอยู่ ผู้ดูแลระบบกำหนดครูใหม่ได้)`)) return; await DB.remove('teachers', t.id); go('teachers'); });
  $$('[data-assign]', m).forEach(e => e.onchange = async () => { const s = D.subjects.find(x => x.id === e.dataset.assign); const t = D.teachers.find(x => x.id === e.value); await DB.put('subjects', { ...s, teacherId: t ? t.id : '', teacher: t ? t.name : s.teacher }); toast('บันทึกแล้ว'); });
};
