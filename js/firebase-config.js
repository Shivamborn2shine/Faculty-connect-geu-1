// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDGoq--d_3dvnau-MqWMbl0ppaUT3-o_XQ",
    authDomain: "faculty-connect-geu.firebaseapp.com",
    projectId: "faculty-connect-geu",
    storageBucket: "faculty-connect-geu.firebasestorage.app",
    messagingSenderId: "76807481085",
    appId: "1:76807481085:web:a404f33591a17903398094",
    measurementId: "G-287KP71G7R"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

console.log('Firebase initialized successfully');