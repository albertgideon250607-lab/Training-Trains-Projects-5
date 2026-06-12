const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let app = null;
let db = null;
let ordersCollection = null;

export let isFirebaseReady = false;
export let addDoc = async () => {
  throw new Error("Firebase is not configured.");
};
export let deleteDoc = async () => {
  throw new Error("Firebase is not configured.");
};
export let doc = null;
export let onSnapshot = null;
export let orderBy = null;
export let query = null;
export let serverTimestamp = null;
export let updateDoc = async () => {
  throw new Error("Firebase is not configured.");
};
export { db, ordersCollection };

try {
  const firebaseAppModule = await import("https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js");
  const firebaseFirestoreModule = await import("https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js");

  const { initializeApp } = firebaseAppModule;
  const {
    addDoc: firebaseAddDoc,
    collection,
    deleteDoc: firebaseDeleteDoc,
    doc: firebaseDoc,
    getFirestore,
    onSnapshot: firebaseOnSnapshot,
    orderBy: firebaseOrderBy,
    query: firebaseQuery,
    serverTimestamp: firebaseServerTimestamp,
    updateDoc: firebaseUpdateDoc
  } = firebaseFirestoreModule;

  const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY" && firebaseConfig.projectId && firebaseConfig.projectId !== "YOUR_PROJECT_ID");

  if (isConfigured) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    ordersCollection = collection(db, "orders");

    isFirebaseReady = true;
    addDoc = firebaseAddDoc;
    deleteDoc = firebaseDeleteDoc;
    doc = firebaseDoc;
    onSnapshot = firebaseOnSnapshot;
    orderBy = firebaseOrderBy;
    query = firebaseQuery;
    serverTimestamp = firebaseServerTimestamp;
    updateDoc = firebaseUpdateDoc;
  }
} catch (error) {
  console.warn("Firebase SDK unavailable or not configured. Running in local mode.", error);
}
