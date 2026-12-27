// 1) Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web app).
//    These values are safe to put on GitHub: the security rules in firestore.rules protect the data.
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};

// 2) The two Google accounts allowed into the shared Household data.
//    Put the same two emails in firestore.rules: the rules are what actually lock the data.
export const householdEmails = [
  "your.email@gmail.com",
  "wife.email@gmail.com"
];
