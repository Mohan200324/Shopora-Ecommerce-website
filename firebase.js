
const firebaseConfig = {
  apiKey: "AIzaSyCJIDPJ1PcSRD8i1UuDsk2PP210IsaPEFg",
  authDomain: "shopora-24.firebaseapp.com",
  projectId: "shopora-24",
  storageBucket: "shopora-24.firebasestorage.app",
  messagingSenderId: "61899208767",
  appId: "1:61899208767:web:19719804e45c6b2730a08a"
};

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();

console.log("SHOPORA Firebase Connected!");
