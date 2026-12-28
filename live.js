import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  get,
  push,
  update,
  onValue,
  onDisconnect,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyABoU8Yv2WJjuaZ2u2j7DJOIPwbH6YTMMU",
  authDomain: "concept-clash-65600.firebaseapp.com",
  databaseURL: "https://concept-clash-65600-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "concept-clash-65600",
  storageBucket: "concept-clash-65600.firebasestorage.app",
  messagingSenderId: "150159739971",
  appId: "1:150159739971:web:90601be90b10044ad998f6",
  measurementId: "G-ZDVP77478N"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

function chatIdWith(otherUid) {
  const myUid = auth.currentUser?.uid;
  if (!myUid) throw new Error("Not signed in");
  return [myUid, otherUid].sort().join("_");
}

function setOnlinePresence(user) {
  const pRef = ref(db, `presence/${user.uid}`);
  const data = {
    uid: user.uid,
    name: user.displayName || user.email?.split("@")[0] || "Student",
    online: true,
    lastSeen: serverTimestamp()
  };
  onDisconnect(pRef).update({ online: false, lastSeen: serverTimestamp() });
  return update(pRef, data);
}

window.Live = {
  get user() { return auth.currentUser; },

  // --- Auth ---
  async signUp(email, password, name) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setOnlinePresence(cred.user);
    return cred.user;
  },

  async signIn(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await setOnlinePresence(cred.user);
    return cred.user;
  },

  resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  },

  async logout() {
    if (auth.currentUser) {
      await update(ref(db, `presence/${auth.currentUser.uid}`), {
        online: false,
        lastSeen: serverTimestamp()
      });
    }
    return signOut(auth);
  },

  onAuth(callback) {
    return onAuthStateChanged(auth, (user) => {
      if (user) setOnlinePresence(user);
      callback(user);
    });
  },

  // --- Students / Online List ---
  watchStudents(callback) {
    return onValue(ref(db, "presence"), (snap) => {
      const val = snap.val() || {};
      callback(Object.values(val));
    });
  },

  // --- 1v1 Live Chat ---
  async sendMessage(otherUid, text, extra = {}) {
    const user = auth.currentUser;
    if (!user) throw new Error("Not signed in");
    const cid = chatIdWith(otherUid);
    const msgRef = push(ref(db, `chats/${cid}/messages`));
    await set(msgRef, {
      senderId: user.uid,
      senderName: user.displayName || "Student",
      text: text.trim().slice(0, 500),
      createdAt: serverTimestamp(),
      ...extra
    });
  },

  watchChat(otherUid, callback) {
    const cid = chatIdWith(otherUid);
    return onValue(ref(db, `chats/${cid}/messages`), (snap) => {
      const val = snap.val() || {};
      const list = Object.entries(val)
        .map(([id, m]) => ({ id, ...m }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      callback(list);
    });
  },

  // --- Live 1v1 Battles ---
  async createBattle(roomCode, questionIds, meta = {}) {
    const user = auth.currentUser;
    if (!user) throw new Error("Not signed in");
    const code = roomCode.toUpperCase();
    await set(ref(db, `battles/${code}`), {
      code,
      status: "waiting",
      questionIds,
      meta,
      createdAt: serverTimestamp(),
      players: {
        [user.uid]: {
          uid: user.uid,
          name: user.displayName || "Player 1",
          score: 0,
          progress: 0,
          done: false
        }
      }
    });
    return code;
  },

  async joinBattle(roomCode) {
    const user = auth.currentUser;
    if (!user) throw new Error("Not signed in");
    const code = roomCode.toUpperCase();
    const bRef = ref(db, `battles/${code}`);
    const snap = await get(bRef);
    if (!snap.exists()) throw new Error("Room code not found");
    const data = snap.val();
    const playerIds = Object.keys(data.players || {});
    if (playerIds.length >= 2 && !data.players[user.uid]) {
      throw new Error("Room is already full");
    }
    await update(ref(db, `battles/${code}/players/${user.uid}`), {
      uid: user.uid,
      name: user.displayName || "Player 2",
      score: 0,
      progress: 0,
      done: false
    });
    await update(bRef, { status: "active", startedAt: serverTimestamp() });
    return { ...data, code };
  },

  watchBattle(roomCode, callback) {
    return onValue(ref(db, `battles/${roomCode.toUpperCase()}`), (snap) => {
      callback(snap.exists() ? snap.val() : null);
    });
  },

  updateScore(roomCode, score, progress, done = false) {
    const user = auth.currentUser;
    if (!user) return;
    return update(ref(db, `battles/${roomCode.toUpperCase()}/players/${user.uid}`), {
      score,
      progress,
      done
    });
  },

  finishBattle(roomCode) {
    return update(ref(db, `battles/${roomCode.toUpperCase()}`), {
      status: "finished",
      endedAt: serverTimestamp()
    });
  }
};

window.dispatchEvent(new Event("live-ready"));