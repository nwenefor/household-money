// Firebase web app config. These values are meant to be public:
// the security rules in firestore.rules are what protect the data.
export const firebaseConfig = {
  apiKey: "AIzaSyDxZpvAl_2QuH-gvX2hUG-rkwOo9Ca9wqk",
  authDomain: "household-money-3d1a4.firebaseapp.com",
  projectId: "household-money-3d1a4",
  storageBucket: "household-money-3d1a4.firebasestorage.app",
  messagingSenderId: "53633147864",
  appId: "1:53633147864:web:bf45522e2f65ddfc9548ad"
};

// Google accounts allowed into the shared Household data.
// Add your wife's email here AND in the Firestore rules when you invite her.
export const householdEmails = [
  "brandonmediagroupllc@gmail.com"
];
