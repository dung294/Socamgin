import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

// Cấu hình Firebase chuẩn của dự án Webcam
const firebaseConfig = {
  apiKey: "AIzaSyCN7hNSABH88fZM49-KBnH8J3md3nLkUdo",
  authDomain: "webcam-cbd3a.firebaseapp.com",
  projectId: "webcam-cbd3a",
  storageBucket: "webcam-cbd3a.firebasestorage.app",
  messagingSenderId: "662527714475",
  appId: "1:662527714475:web:9d93e1b37362da65b243ee",
  measurementId: "G-F2NZXHJ5W7"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Bật tính năng Offline: Mất mạng vẫn lưu được cám!
enableIndexedDbPersistence(db).catch((err) => {
    console.log("Lỗi offline: ", err.message);
});