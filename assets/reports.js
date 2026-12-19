/* ===== รายงาน 12–20: แม่แบบ + ข้อมูลอัตโนมัติ + พิมพ์ PDF ===== */
const REPORT_DEFS = [
  { key: 'wpa', icon: '📑', short: 'รายงาน วPA', title: 'รายงานผลการปฏิบัติงานตามข้อตกลงในการพัฒนางาน (วPA)',
    auto: () => resultSummaryHTML(),
    sections: [
      ['load', 'ส่วนที่ 1 ข้อตกลงในการพัฒนางาน: 1.1 ภาระงาน (ชั่วโมงสอน / งานส่งเสริม / งานสนับสนุน / งานตอบสนองนโยบาย)', 'ชั่วโมงสอนตามตารางสอน ... ชั่วโมง/สัปดาห์\nงานส่งเสริมและสนับสนุนการจัดการเรียนรู้ ... ชั่วโมง/สัปดาห์\nงานพัฒนาคุณภาพการจัดการศึกษาของสถานศึกษา ... ชั่วโมง/สัปดาห์\nงานตอบสนองนโยบายและจุดเน้น ... ชั่วโมง/สัปดาห์'],
      ['tasks', '1.2 งานที่จะปฏิบัติตามมาตรฐานตำแหน่ง (ด้านการจัดการเรียนรู้ / ด้านการส่งเสริมและสนับสนุน / ด้านการพัฒนาตนเองและวิชาชีพ)', ''],
      ['challenge', 'ส่วนที่ 2 ประเด็นท้าทายในการพัฒนาผลลัพธ์การเรียนรู้ของผู้เรียน', 'การพัฒนาทักษะการสื่อสารภาษาจีนของผู้เรียน โดยใช้แพลตฟอร์มการเรียนรู้ออนไลน์'],
      ['problem', '2.1 สภาพปัญหาของผู้เรียนและการจัดการเรียนรู้', ''],
      ['method', '2.2 วิธีการดำเนินการให้บรรลุผล', '1. วิเคราะห์หลักสูตรและผู้เรียน\n2. ออกแบบหน่วยการเรียนรู้และแผนการสอนบนแพลตฟอร์ม\n3. จัดการเรียนรู้ด้วยสื่อวิดีโอ เกม แบบฝึกหัดออนไลน์\n4. วัดและประเมินผลก่อน–หลังเรียน\n5. ร่วม PLC สะท้อนผลและปรับปรุง'],
      ['quant', '2.3 ผลลัพธ์การพัฒนาที่คาดหวัง: เชิงปริมาณ', '@quant'],
      ['qual', '2.3 ผลลัพธ์การพัฒนาที่คาดหวัง: เชิงคุณภาพ', 'ผู้เรียนสามารถสื่อสารภาษาจีนในสถานการณ์ใกล้ตัวได้ มีเจตคติที่ดีต่อการเรียนภาษาจีน'],
      ['outcome', 'ผลการดำเนินงาน (ผลที่เกิดขึ้นจริง)', '@auto'],
      ['evidence', 'ร่องรอย / หลักฐานประกอบ', 'แผนการจัดการเรียนรู้, ผลการทดสอบก่อน–หลังเรียนบนแพลตฟอร์ม, ชิ้นงานนักเรียน, บันทึกหลังสอน, ภาพกิจกรรม']
    ] },
  { key: 'sar', icon: '🧑‍🏫', short: 'SAR รายบุคคล', title: 'รายงานผลการประเมินตนเองของครู (Self-Assessment Report : SAR รายบุคคล)',
    auto: () => resultSummaryHTML(),
    sections: [
      ['profile', 'ส่วนที่ 1 ข้อมูลพื้นฐาน (ประวัติ วุฒิการศึกษา ตำแหน่ง หน้าที่ที่ได้รับมอบหมาย)', ''],
      ['teach', 'ส่วนที่ 2 ผลการปฏิบัติงาน: ด้านการจัดการเรียนรู้ (หลักสูตร การออกแบบ การจัดกิจกรรม สื่อ การวัดผล)', ''],
      ['support', 'ด้านการส่งเสริมและสนับสนุนการจัดการเรียนรู้', ''],
      ['develop', 'ด้านการพัฒนาตนเองและวิชาชีพ', ''],
      ['result', 'ผลสัมฤทธิ์ของผู้เรียน', '@auto'],
      ['strength', 'จุดเด่น', ''],
      ['weak', 'จุดที่ควรพัฒนา', ''],
      ['plan', 'แนวทางการพัฒนาในปีต่อไป', '']
    ] },
  { key: 'pp5', icon: '📋', short: 'ปพ.5 / ปพ.6', title: 'รายงานผลสัมฤทธิ์ทางการเรียน (ปพ.5 / ปพ.6)',
    auto: () => pp5HTML(), pp6: true,
    sections: [['note', 'สรุปผลและข้อสังเกต', '@auto'], ['approve', 'ความเห็นของคณะกรรมการ / ฝ่ายวัดผล', '']] },
  { key: 'car', icon: '🔬', short: 'วิจัยในชั้นเรียน', title: 'รายงานวิจัยในชั้นเรียน (Classroom Action Research)',
    auto: () => carHTML(),
    sections: [
      ['topic', 'ชื่อเรื่องวิจัย', 'การพัฒนาผลสัมฤทธิ์ทางการเรียนวิชาภาษาจีนโดยใช้แพลตฟอร์มการเรียนรู้ออนไลน์'],
      ['bg', 'บทที่ 1 ความเป็นมาและความสำคัญของปัญหา', ''],
      ['obj', 'วัตถุประสงค์ของการวิจัย', '1. เพื่อเปรียบเทียบผลสัมฤทธิ์ทางการเรียนก่อนและหลังเรียนด้วยแพลตฟอร์มการเรียนรู้ออนไลน์\n2. เพื่อศึกษาความพึงพอใจของผู้เรียนที่มีต่อการเรียนด้วยแพลตฟอร์มการเรียนรู้ออนไลน์'],
      ['hyp', 'สมมติฐานการวิจัย', 'ผลสัมฤทธิ์ทางการเรียนหลังเรียนสูงกว่าก่อนเรียน'],
      ['scope', 'ขอบเขตการวิจัย (ประชากร/กลุ่มตัวอย่าง ตัวแปร ระยะเวลา)', '@scope'],
      ['lit', 'บทที่ 2 เอกสารและงานวิจัยที่เกี่ยวข้อง', ''],
      ['method', 'บทที่ 3 วิธีดำเนินการวิจัย (เครื่องมือ การเก็บข้อมูล การวิเคราะห์ข้อมูล)', 'เครื่องมือ: 1) แผนการจัดการเรียนรู้ 2) แบบทดสอบก่อน–หลังเรียน 3) แบบประเมินความพึงพอใจ\nการวิเคราะห์ข้อมูล: ค่าเฉลี่ย (x̄) ส่วนเบี่ยงเบนมาตรฐาน (S.D.) และ t-test แบบไม่อิสระ (Dependent samples)'],
      ['result', 'บทที่ 4 ผลการวิเคราะห์ข้อมูล', '@auto'],
      ['discuss', 'บทที่ 5 สรุป อภิปรายผล', ''],
      ['suggest', 'ข้อเสนอแนะ', '']
    ] },
  { key: 'media', icon: '💡', short: 'สื่อ นวัตกรรม เทคโนโลยี', title: 'รายงานการใช้สื่อ นวัตกรรม และเทคโนโลยีทางการศึกษา',
    auto: () => mediaHTML(),
    sections: [
      ['name', 'ชื่อสื่อ/นวัตกรรม', 'แพลตฟอร์มห้องเรียนออนไลน์'],
      ['type', 'ประเภทของสื่อ/นวัตกรรม', 'สื่อเทคโนโลยีดิจิทัล (เว็บแอปพลิเคชันการเรียนรู้)'],
      ['why', 'ความเป็นมาและเหตุผลในการพัฒนา/ใช้', ''],
      ['obj', 'วัตถุประสงค์', ''],
      ['how', 'วิธีการใช้ / ขั้นตอนการนำไปใช้', '1. นักเรียนเข้าสู่ระบบด้วยชั้นและเลขที่\n2. ทำแบบทดสอบก่อนเรียน\n3. ศึกษาเนื้อหา สื่อวิดีโอ เกม\n4. ทำแบบฝึกหัดและส่งผลงานออนไลน์\n5. ทำแบบทดสอบหลังเรียน และติดตามคะแนนของตนเอง'],
      ['result', 'ผลการใช้', '@auto'],
      ['problem', 'ปัญหา อุปสรรค และแนวทางพัฒนา', '']
    ] },
  { key: 'plc', icon: '🤝', short: 'นิเทศการสอน / PLC', title: 'รายงานผลการนิเทศการสอน / ชุมชนแห่งการเรียนรู้ทางวิชาชีพ (PLC)',
    stuCols: null, logCols: [['date', 'วันที่', 'date'], ['topic', 'ประเด็น/กิจกรรม', 'text'], ['who', 'ผู้ร่วม/ผู้นิเทศ', 'text'], ['hours', 'ชั่วโมง', 'number'], ['result', 'ผลที่ได้', 'text']],
    sections: [
      ['team', 'ชื่อกลุ่ม PLC / สมาชิกและบทบาท (Model Teacher, Buddy, Mentor, Expert, Administrator)', ''],
      ['issue', 'ประเด็นปัญหา / ประเด็นการพัฒนา', ''],
      ['plan', 'แนวทางการแก้ไข (Plan)', ''],
      ['do', 'การนำไปปฏิบัติ / การเปิดชั้นเรียน (Do & See)', ''],
      ['reflect', 'การสะท้อนคิด (Reflect)', ''],
      ['supervise', 'ผลการนิเทศการสอน (ข้อค้นพบ / ข้อเสนอแนะของผู้นิเทศ)', ''],
      ['result', 'ผลที่เกิดกับผู้เรียนและผู้สอน', '@auto']
    ] },
  { key: 'sdq', icon: '🏡', short: 'เยี่ยมบ้าน / SDQ', title: 'รายงานผลการเยี่ยมบ้านนักเรียนและการคัดกรองนักเรียน (SDQ)',
    auto: () => sdqSummaryHTML(),
    stuCols: [['visit', 'วันที่เยี่ยมบ้าน', 'date'], ['sdq', 'ผล SDQ', 'select', ['', 'ปกติ', 'เสี่ยง', 'มีปัญหา']], ['eco', 'ฐานะครอบครัว', 'select', ['', 'ปกติ', 'ยากจน', 'ยากจนพิเศษ']], ['help', 'การช่วยเหลือ/หมายเหตุ', 'text']],
    sections: [['obj', 'วัตถุประสงค์', 'เพื่อรู้จักนักเรียนเป็นรายบุคคล คัดกรองและส่งเสริม ป้องกัน แก้ไขปัญหานักเรียน ตามระบบดูแลช่วยเหลือนักเรียน'], ['summary', 'สรุปผลการเยี่ยมบ้านและคัดกรอง', '@auto'], ['suggest', 'ปัญหา/ข้อเสนอแนะ', '']] },
  { key: 'project', icon: '🎯', short: 'SAR โครงการ', title: 'รายงานผลโครงการหรือกิจกรรมตามแผนปฏิบัติการประจำปี (SAR โครงการ)',
    sections: [
      ['name', 'ชื่อโครงการ/กิจกรรม', 'โครงการส่งเสริมการเรียนรู้ภาษาจีน'],
      ['resp', 'ผู้รับผิดชอบ / ลักษณะโครงการ / ระยะเวลา', ''],
      ['link', 'ความสอดคล้องกับมาตรฐานการศึกษาและยุทธศาสตร์ของสถานศึกษา', ''],
      ['why', 'หลักการและเหตุผล', ''],
      ['obj', 'วัตถุประสงค์', ''],
      ['target', 'เป้าหมาย (เชิงปริมาณ / เชิงคุณภาพ)', ''],
      ['budget', 'งบประมาณ (ที่ได้รับ / ใช้จริง)', ''],
      ['result', 'ผลการดำเนินงาน (เทียบกับเป้าหมาย)', '@auto'],
      ['pdca', 'การประเมิน PDCA / ปัญหาอุปสรรค', ''],
      ['suggest', 'ข้อเสนอแนะ', '']
    ] },
  { key: 'idplan', icon: '🌱', short: 'ID Plan พัฒนาตนเอง', title: 'รายงานการพัฒนาตนเอง (ID Plan)',
    logCols: [['date', 'วันที่', 'date'], ['course', 'หลักสูตร/กิจกรรมพัฒนา', 'text'], ['org', 'หน่วยงานที่จัด', 'text'], ['hours', 'ชั่วโมง', 'number'], ['apply', 'การนำไปใช้', 'text']],
    sections: [
      ['self', 'ส่วนที่ 1 การวิเคราะห์ตนเอง (จุดเด่น / จุดที่ต้องพัฒนา)', ''],
      ['need', 'ส่วนที่ 2 สมรรถนะ/ความรู้ที่ต้องการพัฒนา', 'ทักษะการใช้เทคโนโลยีดิจิทัลในการจัดการเรียนรู้ภาษาจีน'],
      ['plan', 'ส่วนที่ 3 แผนการพัฒนาตนเอง (วิธีการ ระยะเวลา)', ''],
      ['result', 'ส่วนที่ 4 ผลการพัฒนาและการนำไปใช้ในการจัดการเรียนรู้', '@auto'],
      ['next', 'แผนพัฒนาในปีต่อไป', '']
    ] }
];

/* ---------- ข้อมูลอัตโนมัติ ---------- */
function resultSummaryHTML() {
  const A = analyze(SUB);
  return `<table><tr><th class="l">ตัวชี้วัด</th><th>ผล</th></tr>
  <tr><td class="l">จำนวนผู้เรียน</td><td>${A.n} คน</td></tr><tr><td class="l">คะแนนทดสอบก่อนเรียนเฉลี่ย</td><td>ร้อยละ ${A.preAvg}</td></tr><tr><td class="l">คะแนนทดสอบหลังเรียนเฉลี่ย</td><td>ร้อยละ ${A.postAvg}</td></tr>
  <tr><td class="l">ร้อยละความก้าวหน้า</td><td>${r1(A.postAvg - A.preAvg)}</td></tr><tr><td class="l">บทเรียนที่บรรลุ KPI</td><td>${A.kpiMet}/${A.lessons.length}</td></tr><tr><td class="l">ผู้เรียนผ่านเกณฑ์ (ระดับ 1 ขึ้นไป)</td><td>ร้อยละ ${A.passRate}</td></tr>
  <tr><td class="l">ผู้เรียนได้ระดับ 3 ขึ้นไป</td><td>ร้อยละ ${pct(A.cs.filter(c => +c.grade >= 3).length, A.n)}</td></tr><tr><td class="l">อัตราการส่งงาน</td><td>ร้อยละ ${A.sendRate}</td></tr><tr><td class="l">ความพึงพอใจของผู้เรียน</td><td>${A.sv.n ? `x̄ = ${A.sv.mean.toFixed(2)} (${likertLevel(A.sv.mean)})` : '–'}</td></tr></table>`;
}
function autoText(key) {
  const A = analyze(SUB);
  const base = `ผู้เรียนชั้น ${SUB.grade} จำนวน ${A.n} คน มีคะแนนเฉลี่ยก่อนเรียนร้อยละ ${A.preAvg} หลังเรียนร้อยละ ${A.postAvg} (เพิ่มขึ้น ${r1(A.postAvg - A.preAvg)}) ผ่านเกณฑ์ร้อยละ ${A.passRate} ได้ระดับ 3 ขึ้นไปร้อยละ ${pct(A.cs.filter(c => +c.grade >= 3).length, A.n)} บทเรียนบรรลุ KPI ${A.kpiMet}/${A.lessons.length} บท${A.sv.n ? ` ความพึงพอใจระดับ${likertLevel(A.sv.mean)} (x̄ = ${A.sv.mean.toFixed(2)})` : ''}`;
  if (key === 'quant') return `ผู้เรียนร้อยละ 70 ขึ้นไป มีผลสัมฤทธิ์ทางการเรียนผ่านเกณฑ์ร้อยละ 60\nผู้เรียนร้อยละ 80 มีคะแนนหลังเรียนสูงกว่าก่อนเรียน`;
  if (key === 'scope') return `ประชากร/กลุ่มเป้าหมาย: นักเรียนชั้น ${SUB.grade} จำนวน ${A.n} คน\nตัวแปรต้น: การจัดการเรียนรู้ด้วยแพลตฟอร์มการเรียนรู้ออนไลน์\nตัวแปรตาม: ผลสัมฤทธิ์ทางการเรียน และความพึงพอใจ\nระยะเวลา: ภาคเรียนที่ ${SUB.term} ปีการศึกษา ${SUB.year}`;
  if (key === 'pp5') { const d = A.dist; return `ผลการเรียนรายวิชา${SUB.name} นักเรียน ${A.n} คน ได้ระดับ 4 = ${d['4'] || 0} คน, 3.5 = ${d['3.5'] || 0}, 3 = ${d['3'] || 0}, 2.5 = ${d['2.5'] || 0}, 2 = ${d['2'] || 0}, 1.5 = ${d['1.5'] || 0}, 1 = ${d['1'] || 0}, 0 = ${d['0'] || 0} คน คะแนนเฉลี่ย ${A.totalAvg}`; }
  if (key === 'car') return base + (A.t ? `\nผลการเปรียบเทียบด้วย t-test (dependent) ได้ค่า t = ${A.t.t} df = ${A.t.df} ${A.t.sig ? 'แสดงว่าผลสัมฤทธิ์หลังเรียนสูงกว่าก่อนเรียนอย่างมีนัยสำคัญทางสถิติที่ระดับ .05 ซึ่งเป็นไปตามสมมติฐาน' : 'ยังไม่พบความแตกต่างอย่างมีนัยสำคัญ'}` : '');
  if (key === 'sdq') { const rep = D.reports.find(r => r.id === SUB.id + '_sdq') || {}; const rows = Object.values(rep.rows || {}); const c = v => rows.filter(r => r.sdq === v).length; return `เยี่ยมบ้านแล้ว ${rows.filter(r => r.visit).length}/${A.n} คน ผลคัดกรอง SDQ: ปกติ ${c('ปกติ')} คน เสี่ยง ${c('เสี่ยง')} คน มีปัญหา ${c('มีปัญหา')} คน`; }
  return base;
}
function pp5HTML() {
  const cs = classSummary(SUB); const wC = SUB.wCollect ?? 60, wM = SUB.wMid ?? 20, wF = SUB.wFinal ?? 20;
  const cnt = g => cs.filter(c => c.gradeShow === g).length;
  const cols = [...GRADE_TABLE.map(g => g[1]), 'ร', 'มส'];
  return `<table><tr><th rowspan="2">เลขที่</th><th rowspan="2" class="l">ชื่อ – สกุล</th><th colspan="${SUB.units.length + 1}">คะแนนเก็บระหว่างภาค</th><th rowspan="2">สอบ<br>กลางภาค<br>(${wM})</th><th rowspan="2">สอบ<br>ปลายภาค<br>(${wF})</th><th rowspan="2">รวม<br>(100)</th><th rowspan="2">ระดับ<br>ผลการเรียน</th><th rowspan="2">หมายเหตุ</th></tr>
  <tr>${SUB.units.map((u, i) => `<th>หน่วย ${i + 1}</th>`).join('')}<th>รวมเก็บ<br>(${wC})</th></tr>
  ${cs.map(c => `<tr><td>${esc(c.s.no)}</td><td class="l">${esc(c.s.name)}</td>${c.units.map(u => `<td>${pct(u.got, u.max)}%</td>`).join('')}<td><b>${c.collect}</b></td><td>${c.mid == null || c.mid === '' ? '–' : c.midW}</td><td>${c.final == null || c.final === '' ? '–' : c.finW}</td><td><b>${c.total}</b></td><td><b>${c.gradeShow}</b></td><td>${esc(c.remark && c.remark !== c.gradeShow ? c.remark : '')}</td></tr>`).join('')}
  <tr><td></td><td class="l"><b>เฉลี่ย</b></td>${SUB.units.map((u, i) => `<td>${r1(avg(cs.map(c => pct(c.units[i].got, c.units[i].max))))}%</td>`).join('')}<td>${r1(avg(cs.map(c => c.collect)))}</td><td>${r1(avg(cs.map(c => c.midW)))}</td><td>${r1(avg(cs.map(c => c.finW)))}</td><td>${r1(avg(cs.map(c => c.total)))}</td><td></td><td></td></tr></table>
  <h3>สรุปผลการเรียน</h3><table><tr><th class="l">ระดับผลการเรียน</th>${cols.map(g => `<th>${g}</th>`).join('')}<th>รวม</th></tr><tr><td class="l">จำนวน (คน)</td>${cols.map(g => `<td>${cnt(g)}</td>`).join('')}<td>${cs.length}</td></tr><tr><td class="l">ร้อยละ</td>${cols.map(g => `<td>${pct(cnt(g), cs.length)}</td>`).join('')}<td>100</td></tr></table>
  <p>ผู้เรียนได้ระดับ 3 ขึ้นไป ${cs.filter(c => +c.gradeShow >= 3).length} คน คิดเป็นร้อยละ ${pct(cs.filter(c => +c.gradeShow >= 3).length, cs.length)} · ผ่านเกณฑ์ (ระดับ 1 ขึ้นไป) ร้อยละ ${pct(cs.filter(c => +c.gradeShow >= 1).length, cs.length)}</p>
  <p class="small">คะแนนเก็บรายหน่วยแสดงเป็นร้อยละ (แบบฝึกหัด + ทดสอบหลังเรียน + ชิ้นงาน + จิตพิสัย) รวมเก็บคิดเป็น ${wC} คะแนน · กลางภาค/ปลายภาค แปลงจากคะแนนสอบจริงเป็น ${wM}/${wF} คะแนน</p>`;
}
function pp5Print(R) {
  const f = R.fields || {}; const st = D.settings;
  const line = (t, n) => `<td style="border:0;text-align:center;width:50%;padding-top:30px">ลงชื่อ........................................<br>(${esc(n || '........................................')})<br>${t}</td>`;
  return `<h1>แบบรายงานผลการพัฒนาคุณภาพผู้เรียน (ปพ.5)</h1><div class="sub">${esc(st.school)}</div>
  <table><tr><td class="l">รายวิชา ${esc(SUB.name)}</td><td class="l">รหัสวิชา ${esc(SUB.code || '-')}</td><td class="l">ชั้น ${esc(SUB.grade)}</td></tr>
  <tr><td class="l">ภาคเรียนที่ ${esc(SUB.term)} ปีการศึกษา ${esc(SUB.year)}</td><td class="l">${esc(SUB.credit || '-')} หน่วยกิต · ${esc(SUB.hours || '-')} ชั่วโมง</td><td class="l">ครูผู้สอน ${esc(SUB.teacher || '-')}</td></tr></table>
  <h3>อัตราส่วนคะแนน เก็บ : กลางภาค : ปลายภาค = ${SUB.wCollect ?? 60} : ${SUB.wMid ?? 20} : ${SUB.wFinal ?? 20}</h3>
  ${pp5HTML()}
  ${f.note ? `<h3>สรุปผลและข้อสังเกต</h3><div class="pre">${esc(f.note)}</div>` : ''}${f.approve ? `<h3>ความเห็นของคณะกรรมการ / ฝ่ายวัดผล</h3><div class="pre">${esc(f.approve)}</div>` : ''}
  <table style="margin-top:20px"><tr>${line('ครูผู้สอน', f._name || SUB.teacher)}${line('หัวหน้ากลุ่มสาระการเรียนรู้', '')}</tr><tr>${line('หัวหน้างานวัดผล', '')}${line('รองผู้อำนวยการฝ่ายวิชาการ', '')}</tr></table>
  <p style="margin-top:20px">☐ อนุมัติ &nbsp;&nbsp; ☐ ไม่อนุมัติ</p><table><tr>${line(esc(st.directorPos || 'ผู้อำนวยการ') + esc(st.school), st.director)}<td style="border:0"></td></tr></table>`;
}
function pp6HTML() {
  return cls(SUB).map((s, i) => { const subs = D.subjects.filter(x => x.grade === s.grade && x.year === SUB.year).sort((a, b) => String(a.term).localeCompare(String(b.term))); const ss = subs.map(x => subjectSummary(x, s.id, D));
    const num6 = ss.filter(x => !isNaN(+x.gradeShow));
    return `<div class="${i ? 'pb' : ''}"><h1>แบบรายงานประจำตัวนักเรียน (ปพ.6)</h1><div class="sub">${esc(D.settings.school)} · ปีการศึกษา ${esc(SUB.year)}</div>
    <p>ชื่อ – สกุล <b>${esc(s.name)}</b> &nbsp; ชั้น <b>${esc(s.grade)}</b> &nbsp; เลขที่ <b>${esc(s.no)}</b></p>
    <table><tr><th class="l">รหัสวิชา / รายวิชา</th><th>ภาค</th><th>หน่วยกิต</th><th>คะแนนเก็บ<br>(${ss[0]?.wC ?? 60})</th><th>กลางภาค<br>(${ss[0]?.wM ?? 20})</th><th>ปลายภาค<br>(${ss[0]?.wF ?? 20})</th><th>รวม<br>(100)</th><th>ระดับ<br>ผลการเรียน</th></tr>
    ${ss.map(x => `<tr><td class="l">${esc(x.sub.code || '')} ${esc(x.sub.name)}</td><td>${esc(x.sub.term)}</td><td>${esc(x.sub.credit || '')}</td><td>${x.collect}</td><td>${x.mid == null || x.mid === '' ? '–' : x.midW}</td><td>${x.final == null || x.final === '' ? '–' : x.finW}</td><td>${x.total}</td><td><b>${x.gradeShow}</b></td></tr>`).join('')}
    <tr><td class="l" colspan="6"><b>ผลการเรียนเฉลี่ย</b></td><td>${r1(avg(ss.map(x => x.total)))}</td><td><b>${avg(num6.map(x => +x.gradeShow)).toFixed(2)}</b></td></tr></table>
    <table style="margin-top:30px"><tr><td style="border:0">ลงชื่อ........................................ครูผู้สอน<br>(${esc(SUB.teacher || '')})</td><td style="border:0">ลงชื่อ........................................ผู้ปกครอง<br>(........................................)</td></tr></table></div>`; }).join('');
}
function carHTML() {
  const A = analyze(SUB); const sv = A.sv;
  return `<h3>ตอนที่ 1 ผลการเปรียบเทียบผลสัมฤทธิ์ทางการเรียนก่อนและหลังเรียน</h3>${tTestHTML(A)}
  <h3>ตอนที่ 2 ผลการเรียนรู้รายบทเรียน</h3><table><tr><th class="l">บทเรียน</th><th>ก่อนเรียน (%)</th><th>หลังเรียน (%)</th><th>พัฒนาการ</th></tr>${A.lessons.map(x => `<tr><td class="l">${esc(x.l.title)}</td><td>${x.preAvg}</td><td>${x.postAvg}</td><td>${x.gain}</td></tr>`).join('')}</table>
  <h3>ตอนที่ 3 ความพึงพอใจของผู้เรียน (n = ${sv.n})</h3>${surveyTable(sv)}`;
}
function mediaHTML() {
  const ls = lessonsOf(SUB); const A = analyze(SUB);
  return `<table><tr><th class="l">รายการ</th><th>จำนวน</th></tr><tr><td class="l">บทเรียนบนแพลตฟอร์ม</td><td>${ls.length} บท</td></tr><tr><td class="l">สื่อวิดีโอ</td><td>${ls.filter(l => l.videoUrl).length} รายการ</td></tr><tr><td class="l">เกมทบทวนบทเรียน</td><td>${ls.filter(l => l.gameUrl).length} รายการ</td></tr>
  <tr><td class="l">แบบฝึกหัด/แบบทดสอบออนไลน์ (ข้อ)</td><td>${ls.reduce((s, l) => s + (l.pre || []).length + (l.post || []).length + (l.exercise || []).length, 0)}</td></tr><tr><td class="l">กิจกรรมเสริมนอกบทเรียน</td><td>${D.activities.filter(a => !a.grade || a.grade === SUB.grade).length} กิจกรรม</td></tr>
  <tr><td class="l">อัตราการส่งงานออนไลน์</td><td>ร้อยละ ${A.sendRate}</td></tr><tr><td class="l">การเข้าร่วมกิจกรรมเสริม</td><td>ร้อยละ ${A.extraRate}</td></tr><tr><td class="l">คะแนนก่อน → หลังเรียนเฉลี่ย</td><td>${A.preAvg}% → ${A.postAvg}%</td></tr>
  <tr><td class="l">ความพึงพอใจด้านสื่อและเทคโนโลยี</td><td>${A.sv.n ? avg(A.sv.items.filter(i => i.side.includes('สื่อ')).map(i => i.mean)).toFixed(2) : '–'}</td></tr></table>`;
}
function sdqSummaryHTML() {
  const rep = D.reports.find(r => r.id === SUB.id + '_sdq') || {}; const rows = Object.values(rep.rows || {}); const n = cls(SUB).length;
  const c = (k, v) => rows.filter(r => r[k] === v).length;
  return `<table><tr><th>เยี่ยมบ้านแล้ว</th><th>SDQ ปกติ</th><th>SDQ เสี่ยง</th><th>SDQ มีปัญหา</th><th>ยากจน</th><th>ยากจนพิเศษ</th></tr><tr><td>${rows.filter(r => r.visit).length}/${n}</td><td>${c('sdq', 'ปกติ')}</td><td>${c('sdq', 'เสี่ยง')}</td><td>${c('sdq', 'มีปัญหา')}</td><td>${c('eco', 'ยากจน')}</td><td>${c('eco', 'ยากจนพิเศษ')}</td></tr></table>`;
}

/* ---------- หน้าจอรายงาน ---------- */
async function reportView(m, key) {
  const def = REPORT_DEFS.find(r => r.key === key);
  const id = SUB.id + '_' + key;
  const R = D.reports.find(r => r.id === id) || { id, subjectId: SUB.id, key, fields: {}, rows: {}, log: [] };
  R.fields ||= {}; R.rows ||= {}; R.log ||= [];
  const dv = (k, d) => R.fields[k] ?? (d === '@auto' ? autoText(key) : d === '@quant' ? autoText('quant') : d === '@scope' ? autoText('scope') : d);
  const st = cls(SUB);
  const draw = () => {
    m.innerHTML = `<div class="ptitle"><h2>${def.icon} ${def.title}</h2></div>${subHead()}
    <div class="card"><h2>ข้อมูลผู้รายงาน</h2><div class="row"><div><label>ชื่อผู้รายงาน</label><input type="text" data-f="_name" value="${esc(R.fields._name ?? SUB.teacher ?? '')}"></div><div><label>ตำแหน่ง/วิทยฐานะ</label><input type="text" data-f="_pos" value="${esc(R.fields._pos ?? 'ครู')}"></div><div><label>รอบการรายงาน</label><input type="text" data-f="_period" value="${esc(R.fields._period ?? `ภาคเรียนที่ ${SUB.term} ปีการศึกษา ${SUB.year}`)}"></div></div></div>
    ${def.auto ? `<div class="card"><h2>ข้อมูลจากแพลตฟอร์ม (อัปเดตอัตโนมัติ)</h2><div class="tw">${def.auto()}</div></div>` : ''}
    ${def.stuCols ? `<div class="card"><h2>ข้อมูลรายบุคคล</h2><div class="tw"><table><tr><th>เลขที่</th><th class="l">ชื่อ</th>${def.stuCols.map(c => `<th>${c[1]}</th>`).join('')}</tr>${st.map(s => `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td>${def.stuCols.map(c => { const v = (R.rows[s.id] || {})[c[0]] ?? ''; return `<td>${c[2] === 'select' ? `<select data-r="${s.id}|${c[0]}" style="width:auto">${c[3].map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input type="${c[2]}" data-r="${s.id}|${c[0]}" value="${esc(v)}" style="width:${c[2] === 'text' ? '200' : '140'}px!important">`}</td>`; }).join('')}</tr>`).join('')}</table></div></div>` : ''}
    ${def.logCols ? `<div class="card"><h2>บันทึกรายการ</h2><div class="tw"><table><tr><th>#</th>${def.logCols.map(c => `<th>${c[1]}</th>`).join('')}<th></th></tr>${R.log.map((row, i) => `<tr><td>${i + 1}</td>${def.logCols.map(c => `<td><input type="${c[2]}" data-lg="${i}|${c[0]}" value="${esc(row[c[0]] ?? '')}" style="width:${c[2] === 'text' ? '200' : '130'}px!important"></td>`).join('')}<td><button class="btn red s" data-dlg="${i}">ลบ</button></td></tr>`).join('')}${def.logCols.some(c => c[0] === 'hours') ? `<tfoot><tr><td></td>${def.logCols.map(c => `<td>${c[0] === 'hours' ? 'รวม ' + R.log.reduce((s, r) => s + num(r.hours), 0) + ' ชม.' : ''}</td>`).join('')}<td></td></tr></tfoot>` : ''}</table></div><div class="btns"><button class="btn o s" id="addLog">+ เพิ่มรายการ</button></div></div>` : ''}
    <div class="card"><h2>เนื้อหารายงาน</h2>${def.sections.map(([k, lab, d]) => `<label>${lab}</label><textarea data-f="${k}" style="min-height:${d && d.startsWith('@') ? 130 : 100}px">${esc(dv(k, d))}</textarea>${d === '@auto' ? `<button class="btn g s" data-re="${k}">↻ เติมจากข้อมูลล่าสุด</button>` : ''}`).join('')}
    <div class="btns"><button class="btn" id="rsv">💾 บันทึกรายงาน</button><button class="btn o" id="rpr">🖨 PDF</button><button class="btn o" id="rwd">⬇ Word</button>${def.pp6 ? '<button class="btn o" id="pp6">🖨 ปพ.6 รายบุคคล (PDF)</button><button class="btn o" id="pp6w">⬇ ปพ.6 รายบุคคล (Word)</button>' : ''}</div></div>`;
    $$('[data-re]', m).forEach(b => b.onclick = () => $(`[data-f="${b.dataset.re}"]`).value = autoText(key));
    if ($('#addLog')) $('#addLog').onclick = () => { read(); R.log.push({}); draw(); };
    $$('[data-dlg]', m).forEach(b => b.onclick = () => { read(); R.log.splice(+b.dataset.dlg, 1); draw(); });
    $('#rsv').onclick = async () => { read(); await DB.put('reports', R); toast('บันทึกรายงานแล้ว'); };
    const docOf = () => { read(); return def.key === 'pp5' ? pp5Print(R) : reportPrint(def, R); };
    const nm = () => (def.key === 'pp5' ? 'ปพ.5 ' : def.short + ' ') + SUB.name + ' ' + SUB.grade + ' ' + SUB.term + '-' + SUB.year;
    $('#rpr').onclick = () => printDoc(nm(), docOf());
    $('#rwd').onclick = () => downloadWord(nm(), docOf());
    if ($('#pp6')) { $('#pp6').onclick = () => printDoc('ปพ.6 ' + SUB.grade + ' ' + SUB.year, pp6HTML()); $('#pp6w').onclick = () => downloadWord('ปพ.6 ' + SUB.grade + ' ' + SUB.year, pp6HTML()); }
  };
  const read = () => {
    $$('[data-f]', m).forEach(e => R.fields[e.dataset.f] = e.value);
    $$('[data-r]', m).forEach(e => { const [s, k] = e.dataset.r.split('|'); (R.rows[s] ||= {})[k] = e.value; });
    $$('[data-lg]', m).forEach(e => { const [i, k] = e.dataset.lg.split('|'); R.log[i][k] = e.value; });
  };
  draw();
}
function reportPrint(def, R) {
  const f = R.fields; const st = cls(SUB);
  return `<div class="cover"><h1 style="font-size:24pt">${esc(def.title)}</h1><p style="font-size:18pt">${esc(f._period || '')}</p><p style="font-size:18pt;margin-top:22vh">${esc(f._name || '')}<br>ตำแหน่ง ${esc(f._pos || '')}<br>${esc(D.settings.school)}</p></div>
  <div class="pb"><h1>${esc(def.title)}</h1><div class="sub">รายวิชา${esc(SUB.name)} ชั้น ${esc(SUB.grade)} · ${esc(f._period || '')}</div>
  ${def.sections.filter(([k]) => k !== 'result' && k !== 'note' && k !== 'summary').map(([k, lab]) => `<h3>${lab}</h3><div class="pre">${esc(f[k] || '-')}</div>`).join('')}
  ${def.auto ? `<h3>ข้อมูลผลการดำเนินงานจากแพลตฟอร์ม</h3>${def.auto()}` : ''}
  ${def.stuCols ? `<h3>ข้อมูลรายบุคคล</h3><table><tr><th>เลขที่</th><th class="l">ชื่อ</th>${def.stuCols.map(c => `<th>${c[1]}</th>`).join('')}</tr>${st.map(s => `<tr><td>${esc(s.no)}</td><td class="l">${esc(s.name)}</td>${def.stuCols.map(c => `<td>${esc(c[2] === 'date' && (R.rows[s.id] || {})[c[0]] ? thaiDate(R.rows[s.id][c[0]]) : (R.rows[s.id] || {})[c[0]] || '')}</td>`).join('')}</tr>`).join('')}</table>` : ''}
  ${def.logCols && R.log.length ? `<h3>บันทึกรายการ</h3><table><tr><th>#</th>${def.logCols.map(c => `<th>${c[1]}</th>`).join('')}</tr>${R.log.map((r, i) => `<tr><td>${i + 1}</td>${def.logCols.map(c => `<td class="${c[2] === 'text' ? 'l' : ''}">${esc(c[2] === 'date' && r[c[0]] ? thaiDate(r[c[0]]) : r[c[0]] || '')}</td>`).join('')}</tr>`).join('')}</table>` : ''}
  ${def.sections.filter(([k]) => k === 'result' || k === 'note' || k === 'summary').map(([k, lab]) => `<h3>${lab}</h3><div class="pre">${esc(f[k] || '-')}</div>`).join('')}
  <div class="sign">ลงชื่อ.......................................................ผู้รายงาน<br>(${esc(f._name || '')})<br>ตำแหน่ง ${esc(f._pos || '')}</div>
  <div class="sign">ความเห็นของผู้บริหาร ..............................................................................<br>ลงชื่อ.......................................................<br>(${esc(D.settings.director || '')})<br>${esc(D.settings.directorPos || 'ผู้อำนวยการ')}</div></div>`;
}
