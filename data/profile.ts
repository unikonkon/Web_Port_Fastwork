/** ข้อมูลเจ้าของเว็บทั้งหมดอยู่ที่ไฟล์นี้ไฟล์เดียว (ตอนนี้เป็นข้อมูลตัวอย่าง) — แก้ที่นี่แล้วทั้งเว็บเปลี่ยนตาม */
export const profile = {
  /** ชื่อสั้นสำหรับโลโก้ `<handle>.git` */
  handle: 'nat',
  nameTh: 'ณัฐ ตัวอย่าง',
  nameEn: 'Nat Example',
  role: 'Full Stack Developer',
  company: 'Example Tech Co., Ltd.',
  stackTagline: 'React · Next.js · Node.js',
  yearsOfExperience: '4+',
  email: 'hello@example.com',
  github: 'https://example.com/github',
  linkedin: 'https://example.com/linkedin',
  resume: { url: '/samples/resume-sample.pdf', fileName: 'Nat-Example-Resume.pdf' },
  photos: {
    portrait: { src: '/samples/photos/portrait.svg', width: 1054, height: 1200, alt: 'ภาพประกอบตัวอย่าง: นักพัฒนาใส่แว่นถือแล็ปท็อป' },
    presenting: { src: '/samples/photos/presenting.svg', width: 1600, height: 1200, alt: 'ภาพประกอบตัวอย่าง: นักพัฒนากำลังนำเสนองานหน้าจอ' },
    outdoor: { src: '/samples/photos/outdoor.svg', width: 936, height: 1100, alt: 'ภาพประกอบตัวอย่าง: นักพัฒนาสะพายเป้พร้อมออกเดินทาง' },
  },
  heroIntro: 'รากของผมคือวิทยาการคอมพิวเตอร์ ก่อนแตกกิ่งมาพัฒนาเว็บไซต์ แอปพลิเคชัน และระบบเบื้องหลัง ทุกบรรทัดที่ commit ทำให้ต้นไม้ต้นนี้โตขึ้นทีละนิด เลื่อนลงเพื่อดู git log ของผมไปด้วยกัน',
  onTheJob: 'นำเสนอสถาปัตยกรรม API และเดโมระบบให้ลูกค้า ตั้งแต่ออกแบบจนถึงส่งมอบ',
  motto: { line1: 'เข้าใจปัญหาให้ลึก', line2: 'แล้วค่อยสร้างสิ่งที่เรียบง่าย', note: 'เข้าใจผู้ใช้ · ออกแบบให้ชัดเจน · ทดสอบก่อนส่งมอบ' },
  contactIntro: 'ต้นไม้ต้นนี้ยังโตต่อ ผมกำลังเรียนรู้ AI, RAG และการออกแบบระบบ พร้อมเปิดรับโอกาสในสาย Frontend, Backend และ Full Stack หากทีมของคุณมีโจทย์ที่อยากแก้ หรือโปรเจกต์ที่อยากพัฒนาต่อ ยินดีคุยและเรียนรู้ไปด้วยกันครับ',
  /** release ของสายอาชีพ ติดเป็นป้าย tag บนลำต้น; `head` คืองานปัจจุบัน */
  careerTags: [
    { version: 'v1.0.0', short: '2020', year: '2016 — 2020', title: 'เริ่มต้นจากพื้นฐานการคำนวณ', place: 'วิทยาการคอมพิวเตอร์ · มหาวิทยาลัยตัวอย่าง', note: 'เรียนรู้โครงสร้างข้อมูล อัลกอริทึม และฐานข้อมูล พร้อมทำโปรเจกต์จบเป็นระบบจองห้องเรียนออนไลน์', color: '#e3b341', head: false },
    { version: 'v1.1.0', short: '2020', year: 'JUN 2020 — DEC 2021', title: 'Frontend Developer', place: 'Sample Studio', note: 'สร้างหน้าเว็บด้วย React และ Vue ตั้งแต่ responsive UI จนถึงระบบ design system ที่ใช้ร่วมกันหลายทีม', color: '#f0883e', head: false },
    { version: 'v2.0.0', short: '2022', year: 'JAN 2022 — PRESENT', title: 'Full Stack Developer', place: 'Example Tech Co., Ltd.', note: 'ดูแลตั้งแต่ frontend, API และฐานข้อมูล ไปจนถึง CI/CD และการส่งมอบงานให้ลูกค้า', color: '#3fb950', head: true },
  ],
  learning: ['AI & Code', 'System design', 'กระบวนการพัฒนาซอฟต์แวร์'],
};
