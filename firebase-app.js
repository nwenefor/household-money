import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, doc, collection, setDoc, deleteDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, householdEmails } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let fs;
try { fs = initializeFirestore(app, { localCache: persistentLocalCache() }); }
catch (e) { fs = initializeFirestore(app, {}); }

// Small wrapper so the pages use one simple API: db.doc(path) and db.collection(path).
const wrap = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata });
const db = {
  doc: p => ({
    set: d => setDoc(doc(fs, p), d),
    delete: () => deleteDoc(doc(fs, p)),
    onSnapshot: (cb, err) => onSnapshot(doc(fs, p), { includeMetadataChanges: true }, s => cb(wrap(s)), err)
  }),
  collection: p => ({
    onSnapshot: (cb, err) => onSnapshot(collection(fs, p), { includeMetadataChanges: true }, s => cb({ docs: s.docs.map(wrap), metadata: s.metadata }), err)
  })
};

// Sign-in screen
const gate = document.createElement("div");
gate.id = "gate";
gate.innerHTML = `<style>#gate{position:fixed;inset:0;z-index:50;background:var(--bg,#fff);color:var(--ink,#0b0b10);display:grid;place-items:center;padding:24px;font:16px/1.5 Inter,system-ui,sans-serif}#gate .box{max-width:380px;text-align:center;display:grid;gap:14px}#gate h1{font:500 34px/1.05 "Space Grotesk",Inter,sans-serif;margin:0}#gate p{margin:0;color:var(--mute,#5b6168)}#gate button{min-height:48px;border-radius:12px;border:0;background:#00a862;color:#04140c;font:600 16px Inter,sans-serif;cursor:pointer}#gate .err{color:#c62828;font-size:14px}</style>
<div class="box"><h1>Household money</h1><p>Sign in with your Google account to see the household plan and your accounts.</p><button type="button" id="gateBtn">Sign in with Google</button><div class="err" id="gateErr"></div></div>`;
const showGate = on => { if (on && !gate.isConnected) document.body.appendChild(gate); if (!on) gate.remove(); };

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });
document.addEventListener("click", async e => {
  if (e.target.closest("#gateBtn")) {
    document.getElementById("gateErr").textContent = "";
    try { await signInWithPopup(auth, provider); }
    catch (err) {
      if (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment") await signInWithRedirect(auth, provider);
      else if (err.code !== "auth/popup-closed-by-user") document.getElementById("gateErr").textContent = "Sign-in didn't work: " + (err.code || "try again");
    }
  }
  if (e.target.closest("#signout")) { await signOut(auth); location.reload(); }
});
getRedirectResult(auth).catch(() => {});

let resolved = false;
onAuthStateChanged(auth, user => {
  if (!user) { if (document.body) showGate(true); else addEventListener("DOMContentLoaded", () => showGate(true)); return; }
  showGate(false);
  const em = document.getElementById("who-email");
  if (em) em.textContent = user.email || "";
  const listed = householdEmails.map(x => x.toLowerCase()).includes((user.email || "").toLowerCase());
  if (!listed && location.pathname.endsWith("household.html")) {
    const st = document.getElementById("status");
    if (st) st.textContent = "This Google account isn't on the household list.";
  }
  if (!resolved) { resolved = true; window.__resolveApp({ db, user }); }
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
