import { firebaseConfig, householdEmails } from "./firebase-config.js";

// Test mode: until firebase-config.js has real keys, everything saves on this device only.
const testMode = !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("PASTE");

function setWho(text) {
  const go = () => { const em = document.getElementById("who-email"); if (em) em.textContent = text; };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
}
function banner(text) {
  const go = () => {
    const b = document.createElement("div");
    b.textContent = text;
    b.style.cssText = "background:#fff4d6;color:#5a4300;font:14px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;text-align:center";
    const nav = document.querySelector(".appnav");
    if (nav) nav.after(b); else document.body.prepend(b);
    const so = document.getElementById("signout"); if (so) so.style.display = "none";
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
}

if (testMode) {
  const KEY = "hm-test-db";
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { store = {}; }
  const subs = new Set();
  const meta = { fromCache: false };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} subs.forEach(f => f()); };
  const copy = v => JSON.parse(JSON.stringify(v));
  const listen = f => { subs.add(f); setTimeout(f, 0); return () => subs.delete(f); };
  const db = {
    doc: p => ({
      set: d => { store[p] = copy(d); persist(); return Promise.resolve(); },
      delete: () => { delete store[p]; persist(); return Promise.resolve(); },
      onSnapshot: cb => listen(() => cb({ id: p.split("/").pop(), exists: p in store, data: () => store[p], metadata: meta }))
    }),
    collection: p => ({
      onSnapshot: cb => listen(() => {
        const pre = p + "/";
        const docs = Object.keys(store)
          .filter(k => k.startsWith(pre) && !k.slice(pre.length).includes("/"))
          .map(k => ({ id: k.slice(pre.length), exists: true, data: () => store[k], metadata: meta }));
        cb({ docs, metadata: meta });
      })
    })
  };
  setWho("Test mode");
  banner("Test mode: everything is saved on this phone only. Once Firebase is connected, it switches to the shared database.");
  window.__resolveApp({ db, user: { uid: "local", email: "test" } });
} else {
  const [{ initializeApp }, A, F] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  let fs;
  try { fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache() }); }
  catch (e) { fs = F.initializeFirestore(app, {}); }

  // One simple API for the pages: db.doc(path) and db.collection(path).
  const wrap = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata });
  const db = {
    doc: p => ({
      set: d => F.setDoc(F.doc(fs, p), d),
      delete: () => F.deleteDoc(F.doc(fs, p)),
      onSnapshot: (cb, err) => F.onSnapshot(F.doc(fs, p), { includeMetadataChanges: true }, s => cb(wrap(s)), err)
    }),
    collection: p => ({
      onSnapshot: (cb, err) => F.onSnapshot(F.collection(fs, p), { includeMetadataChanges: true }, s => cb({ docs: s.docs.map(wrap), metadata: s.metadata }), err)
    })
  };

  const gate = document.createElement("div");
  gate.id = "gate";
  gate.innerHTML = `<style>#gate{position:fixed;inset:0;z-index:50;background:var(--bg,#fff);color:var(--ink,#0b0b10);display:grid;place-items:center;padding:24px;font:16px/1.5 Inter,system-ui,sans-serif}#gate .box{max-width:380px;text-align:center;display:grid;gap:14px}#gate h1{font:500 34px/1.05 "Space Grotesk",Inter,sans-serif;margin:0}#gate p{margin:0;color:var(--mute,#5b6168)}#gate button{min-height:48px;border-radius:12px;border:0;background:#00a862;color:#04140c;font:600 16px Inter,sans-serif;cursor:pointer}#gate .err{color:#c62828;font-size:14px}</style>
<div class="box"><h1>Household money</h1><p>Sign in with your Google account to see the household plan and your accounts.</p><button type="button" id="gateBtn">Sign in with Google</button><div class="err" id="gateErr"></div></div>`;
  const showGate = on => { if (on && !gate.isConnected) document.body.appendChild(gate); if (!on) gate.remove(); };

  const provider = new A.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  document.addEventListener("click", async e => {
    if (e.target.closest("#gateBtn")) {
      document.getElementById("gateErr").textContent = "";
      try { await A.signInWithPopup(auth, provider); }
      catch (err) {
        if (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment") await A.signInWithRedirect(auth, provider);
        else if (err.code !== "auth/popup-closed-by-user") document.getElementById("gateErr").textContent = "Sign-in didn't work: " + (err.code || "try again");
      }
    }
    if (e.target.closest("#signout")) { await A.signOut(auth); location.reload(); }
  });
  A.getRedirectResult(auth).catch(() => {});

  let resolved = false;
  A.onAuthStateChanged(auth, user => {
    if (!user) { if (document.body) showGate(true); else addEventListener("DOMContentLoaded", () => showGate(true)); return; }
    showGate(false);
    setWho(user.email || "");
    const listed = householdEmails.map(x => x.toLowerCase()).includes((user.email || "").toLowerCase());
    if (!listed && location.pathname.endsWith("household.html")) {
      const st = document.getElementById("status");
      if (st) st.textContent = "This Google account isn't on the household list.";
    }
    if (!resolved) { resolved = true; window.__resolveApp({ db, user }); }
  });
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
