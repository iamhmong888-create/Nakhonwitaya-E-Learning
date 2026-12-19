// ================= ตั้งค่าแพลตฟอร์ม =================
// 1) รหัสผู้ดูแลระบบ — เก็บเป็นค่าแปลงรหัส (hash) ไม่ใช่รหัสจริง จึงปลอดภัยแม้ไฟล์นี้เปิดอ่านได้
//    ถ้าต้องการเปลี่ยนรหัส ให้ขอค่าใหม่จากผู้พัฒนา หรือใช้ window.ADMIN_PIN = "รหัสใหม่" ชั่วคราว
window.ADMIN_PIN_HASH = "sha256:99cb84094a511898414537eb3bd2ae86db2b9ca3b6d6d47514f22e7b95e25535";

// 2) ฐานข้อมูลออนไลน์ Firebase (Firestore) — โรงเรียนนครวิทยาคม
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCYg7QE6auQ32eyiehgkXGQgboGFE-cVrM",
  authDomain: "nakhonwitaya-e-learning.firebaseapp.com",
  projectId: "nakhonwitaya-e-learning",
  storageBucket: "nakhonwitaya-e-learning.firebasestorage.app",
  messagingSenderId: "429297271092",
  appId: "1:429297271092:web:8be731ab82a77b199de561",
  measurementId: "G-PTH13XM8LX"
};
