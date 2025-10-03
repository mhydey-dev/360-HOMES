import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyBvpGxHETlj65YJ3BaGfplH2hIUr2ngzGQ",
  authDomain: "homes-6aa87.firebaseapp.com",
  projectId: "homes-6aa87",
  storageBucket: "homes-6aa87.firebasestorage.app",
  messagingSenderId: "827450988217",
  appId: "1:827450988217:web:64253cc61626a5d2586d68",
  measurementId: "G-H8T09TRWBE",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
