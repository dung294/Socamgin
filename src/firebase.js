import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

// Cấu hình Firebase chuẩn của dự án Webcam
const firebaseConfig = {
  apiKey: "AIzaSyD8rmIx8rtTFY1beBlPTjuny449XLWyEu0",
  authDomain: "quanly-cam-grin.firebaseapp.com",
  projectId: "quanly-cam-grin",
  storageBucket: "quanly-cam-grin.firebasestorage.app",
  messagingSenderId: "293375157552",
  appId: "1:293375157552:web:2af55335577cbb073e14f5",
  measurementId: "G-KTV4DG6R3Y"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// // Bật tính năng Offline: Mất mạng vẫn lưu được cám!
// enableIndexedDbPersistence(db).catch((err) => {
//     console.log("Lỗi offline: ", err.message);
// });