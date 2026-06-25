// Evexa Firebase & Database Service Wrapper
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut, 
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithCustomToken
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot,
  orderBy
} from 'firebase/firestore';
import { 
  getStorage, 
  ref, 
  uploadBytesResumable, 
  getDownloadURL 
} from 'firebase/storage';

// Check if we have Firebase Config from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isRealFirebase = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY";

let app, auth, db, storage;

if (isRealFirebase) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

// ==========================================
// LOCAL STORAGE MOCK SYSTEM (Fallback)
// ==========================================

const getLocalData = (key) => {
  const data = localStorage.getItem(`evexa_${key}`);
  return data ? JSON.parse(data) : null;
};

const setLocalData = (key, val) => {
  localStorage.setItem(`evexa_${key}`, JSON.stringify(val));
};

// Initialize Mock Database Tables
const initMockDB = () => {
  if (!getLocalData('initialized')) {
    // 1. Initial Events
    setLocalData('events', [
      {
        id: "AIW26",
        title: "AI INTELLI WEEK 2026",
        description: "An intensive 5-day workshop covering Generative AI, Neural Networks, and Large Language Models integration.",
        date: "2026-07-12",
        venue: "Main Auditorium",
        amount: 549,
        upiId: "evexalmcst@okicici",
        payeeName: "Evexa SB LMCST",
        eventCode: "AIW26",
        registrationOpen: true,
        type: "Workshop",
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
        fields: [
          { label: "Full Name", type: "text", required: true },
          { label: "College", type: "text", required: true },
          { label: "Department", type: "dropdown", options: ["CSE", "ECE", "EEE", "MECH", "CIVIL"], required: true },
          { label: "Membership Number (Optional)", type: "text", required: false },
          { label: "T-Shirt Size", type: "dropdown", options: ["S", "M", "L", "XL", "XXL"], required: true }
        ]
      },
      {
        id: "QCC24",
        title: "Quantum Computing Challenge 2024",
        description: "Join us for a 48-hour intensive hackathon focused on building next-generation quantum algorithms.",
        date: "2024-10-15",
        venue: "Main Innovation Lab",
        amount: 0,
        upiId: "evexaquantum@okaxis",
        payeeName: "Evexa Quantum SB",
        eventCode: "QCC24",
        registrationOpen: true,
        type: "Hackathon",
        image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=500",
        fields: [
          { label: "Team Name", type: "text", required: true },
          { label: "Team Size", type: "dropdown", options: ["1", "2", "3", "4"], required: true },
          { label: "GitHub Profile", type: "text", required: true }
        ]
      },
      {
        id: "EDG24",
        title: "Advanced AI Integration in Edge Devices",
        description: "Learn how to optimize neural networks and deploy them on microcontrollers and edge systems.",
        date: "2024-11-02",
        venue: "Virtual & Room 4B",
        amount: 199,
        upiId: "evexaedge@okicici",
        payeeName: "Evexa Computer Society",
        eventCode: "EDG24",
        registrationOpen: true,
        type: "Workshop",
        image: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500",
        fields: [
          { label: "Full Name", type: "text", required: true },
          { label: "Prior IoT Experience", type: "dropdown", options: ["None", "Beginner", "Advanced"], required: true }
        ]
      }
    ]);

    // 2. Initial Users
    setLocalData('users', {
      "mock-admin-uid": {
        uid: "mock-admin-uid",
        email: "anaswaraaanish25@gmail.com",
        role: "admin",
        status: "approved"
      },
      "mock-user-uid": {
        uid: "mock-user-uid",
        email: "participant@gmail.com",
        role: "participant",
        status: "approved",
        name: "Sarah Jenkins"
      }
    });

    // 3. Initial Registrations
    setLocalData('registrations', [
      {
        registrationId: "AIW26-0001",
        eventId: "AIW26",
        userId: "mock-user-uid",
        userEmail: "participant@gmail.com",
        userName: "Sarah Jenkins",
        status: "approved",
        paymentStatus: "verified",
        responses: {
          "Full Name": "Sarah Jenkins",
          "College": "Evexa Engineering College",
          "Department": "CSE",
          "T-Shirt Size": "M"
        },
        paymentProofUrl: "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?w=500",
        uploadedAt: new Date().toISOString(),
        ticketId: "AIW26-0001",
        attendance: true,
        checkedInAt: new Date().toISOString()
      },
      {
        registrationId: "EDG24-0002",
        eventId: "EDG24",
        userId: "mock-user-uid",
        userEmail: "participant@gmail.com",
        userName: "Sarah Jenkins",
        status: "pending",
        paymentStatus: "uploaded",
        responses: {
          "Full Name": "Sarah Jenkins",
          "Prior IoT Experience": "Beginner"
        },
        paymentProofUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500",
        uploadedAt: new Date().toISOString(),
        ticketId: "EDG24-0002",
        attendance: false
      }
    ]);

    // 4. Initial Tickets
    setLocalData('tickets', [
      {
        ticketId: "AIW26-0001",
        userId: "mock-user-uid",
        eventId: "AIW26",
        qrData: JSON.stringify({ ticketId: "AIW26-0001", userId: "mock-user-uid", eventId: "AIW26" }),
        status: "approved"
      },
      {
        ticketId: "EDG24-0002",
        userId: "mock-user-uid",
        eventId: "EDG24",
        qrData: JSON.stringify({ ticketId: "EDG24-0002", userId: "mock-user-uid", eventId: "EDG24" }),
        status: "pending"
      }
    ]);

    // 5. Initial Notifications
    setLocalData('notifications', [
      {
        id: "n1",
        userId: "mock-user-uid",
        title: "Registration Approved",
        message: "Your registration for AI INTELLI WEEK 2026 has been approved! Check your ticket.",
        read: false,
        createdAt: new Date().toISOString()
      }
    ]);

    setLocalData('initialized', true);
  }
};

initMockDB();

// Decode JWT client-side helper
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

// Mock Auth Observers
let authCallbacks = [];

// ==========================================
// EXPORTED SERVICES
// ==========================================

// Helper to attach authorization header if token exists
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// 1. AUTHENTICATION SERVICES
export const subscribeToAuth = (callback) => {
  if (isRealFirebase) {
    return firebaseOnAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let role = firebaseUser.email === "anaswaraaanish25@gmail.com" ? "admin" : "participant";
        let status = "approved";
        try {
          const docRef = doc(db, 'users', firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            role = data.role || role;
            status = data.status || status;
          } else {
            // Auto-create doc in Firestore if it doesn't exist
            await setDoc(docRef, {
              email: firebaseUser.email,
              role,
              status: "approved",
              createdAt: new Date().toISOString()
            });
          }
        } catch (e) {
          console.error("Error fetching user data from Firestore:", e);
        }
        
        const userObj = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          role,
          status
        };
        callback(userObj);
      } else {
        callback(null);
      }
    });
  } else {
    authCallbacks.push(callback);
    
    // Resolve current user from JWT token
    const token = localStorage.getItem('token');
    if (token) {
      let emailDecoded, roleDecoded;
      if (token.startsWith("mock_custom_token_")) {
        const payloadBase64 = token.substring("mock_custom_token_".length);
        try {
          const decodedPayload = JSON.parse(atob(payloadBase64));
          emailDecoded = decodedPayload.email;
          roleDecoded = decodedPayload.role;
        } catch (e) {}
      } else {
        const decoded = decodeJWT(token);
        if (decoded) {
          emailDecoded = decoded.email;
          roleDecoded = decoded.role;
        }
      }

      if (emailDecoded) {
        const mockUid = "uid-" + btoa(emailDecoded).replace(/=/g, '');
        const userObj = {
          uid: mockUid,
          email: emailDecoded,
          displayName: emailDecoded.split('@')[0],
          role: roleDecoded,
          status: "approved"
        };
        callback(userObj);
      } else {
        localStorage.removeItem('token');
        callback(null);
      }
    } else {
      callback(null);
    }

    return () => {
      authCallbacks = authCallbacks.filter(cb => cb !== callback);
    };
  }
};

const triggerAuthChange = (user) => {
  authCallbacks.forEach(cb => cb(user));
};

// Standard Authentication Functions (Modular SDK style)
export const signUp = async (email, password) => {
  const emailClean = email.toLowerCase().trim();
  const role = emailClean === "anaswaraaanish25@gmail.com" ? "admin" : "participant";
  const mockUid = "uid-" + btoa(emailClean).replace(/=/g, '');

  if (isRealFirebase) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userDoc = doc(db, 'users', userCredential.user.uid);
    await setDoc(userDoc, {
      email: emailClean,
      role,
      status: "approved",
      createdAt: new Date().toISOString()
    });
    return {
      uid: userCredential.user.uid,
      email: emailClean,
      displayName: emailClean.split('@')[0],
      role,
      status: "approved"
    };
  } else {
    const users = getLocalData('users') || {};
    const exists = Object.values(users).some(u => u.email === emailClean);
    if (exists) {
      throw new Error("auth/email-already-in-use");
    }

    const newUser = {
      uid: mockUid,
      email: emailClean,
      role,
      status: "approved",
      createdAt: new Date().toISOString()
    };
    users[mockUid] = newUser;
    setLocalData('users', users);

    const credentials = getLocalData('mock_credentials') || {};
    credentials[emailClean] = password;
    setLocalData('mock_credentials', credentials);

    const token = "mock_custom_token_" + btoa(JSON.stringify({ email: emailClean, role, isMock: true }));
    localStorage.setItem('token', token);

    triggerAuthChange(newUser);
    return newUser;
  }
};

export const signIn = async (email, password) => {
  const emailClean = email.toLowerCase().trim();
  const role = emailClean === "anaswaraaanish25@gmail.com" ? "admin" : "participant";
  const mockUid = "uid-" + btoa(emailClean).replace(/=/g, '');

  if (isRealFirebase) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    let actualRole = role;
    let status = "approved";
    try {
      const docRef = doc(db, 'users', userCredential.user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        actualRole = data.role || role;
        status = data.status || status;
      } else {
        await setDoc(docRef, {
          email: emailClean,
          role,
          status: "approved",
          createdAt: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error("Firestore fetch error on signin:", e);
    }

    return {
      uid: userCredential.user.uid,
      email: emailClean,
      displayName: userCredential.user.displayName || emailClean.split('@')[0],
      role: actualRole,
      status
    };
  } else {
    const credentials = getLocalData('mock_credentials') || {};
    const users = getLocalData('users') || {};
    
    const registeredUser = Object.values(users).find(u => u.email === emailClean);
    
    if (registeredUser) {
      const savedPass = credentials[emailClean];
      if (savedPass && savedPass !== password) {
        throw new Error("auth/wrong-password");
      }
    } else {
      // Auto-register mock user for convenience
      return await signUp(email, password);
    }

    const matchedUser = registeredUser || {
      uid: mockUid,
      email: emailClean,
      role,
      status: "approved"
    };

    const token = "mock_custom_token_" + btoa(JSON.stringify({ email: emailClean, role: matchedUser.role, isMock: true }));
    localStorage.setItem('token', token);

    triggerAuthChange(matchedUser);
    return matchedUser;
  }
};

export const signOut = async () => {
  if (isRealFirebase) {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.error("Firebase SignOut error:", e);
    }
  }
  localStorage.removeItem('token');
  triggerAuthChange(null);
};

export const signInWithGoogle = async () => {
  if (isRealFirebase) {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const emailClean = userCredential.user.email.toLowerCase().trim();
    const role = emailClean === "anaswaraaanish25@gmail.com" ? "admin" : "participant";
    
    const docRef = doc(db, 'users', userCredential.user.uid);
    const docSnap = await getDoc(docRef);
    let actualRole = role;
    let status = "approved";
    if (!docSnap.exists()) {
      await setDoc(docRef, {
        email: emailClean,
        role,
        status: "approved",
        createdAt: new Date().toISOString()
      });
    } else {
      const data = docSnap.data();
      actualRole = data.role || role;
      status = data.status || status;
    }
    
    return {
      uid: userCredential.user.uid,
      email: emailClean,
      displayName: userCredential.user.displayName || emailClean.split('@')[0],
      role: actualRole,
      status
    };
  } else {
    const email = prompt("Enter email to continue with Google simulation (use 'anaswaraaanish25@gmail.com' for Admin, any other for Participant):", "anaswaraaanish25@gmail.com");
    if (!email) return null;
    
    const emailClean = email.toLowerCase().trim();
    const role = emailClean === "anaswaraaanish25@gmail.com" ? "admin" : "participant";
    const mockUid = "uid-" + btoa(emailClean).replace(/=/g, '');
    
    const users = getLocalData('users') || {};
    if (!users[mockUid]) {
      users[mockUid] = {
        uid: mockUid,
        email: emailClean,
        role,
        status: "approved",
        createdAt: new Date().toISOString()
      };
      setLocalData('users', users);
    }
    
    const matchedUser = users[mockUid];
    const token = "mock_custom_token_" + btoa(JSON.stringify({ email: emailClean, role: matchedUser.role, isMock: true }));
    localStorage.setItem('token', token);
    
    triggerAuthChange(matchedUser);
    return matchedUser;
  }
};

export const onAuthStateChanged = (callback) => {
  return subscribeToAuth(callback);
};

// OTP Auth Endpoints Integration
export const sendOTP = async (email) => {
  const response = await fetch('/sendOTP', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to send OTP');
  }
  return await response.json();
};

export const verifyOTP = async (email, otp) => {
  const response = await fetch('/verifyOTP', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp })
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to verify OTP');
  }
  
  const data = await response.json();
  
  if (isRealFirebase) {
    if (!data.token.startsWith("mock_custom_token_")) {
      const userCredential = await signInWithCustomToken(auth, data.token);
      const idToken = await userCredential.user.getIdToken();
      localStorage.setItem('token', idToken);
      
      const role = email.toLowerCase().trim() === "anaswaraaanish25@gmail.com" ? "admin" : "participant";
      const userObj = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName || userCredential.user.email.split('@')[0],
        role,
        status: "approved"
      };
      return userObj;
    }
  }
  
  localStorage.setItem('token', data.token);
  
  let emailDecoded, roleDecoded;
  if (data.token.startsWith("mock_custom_token_")) {
    const payloadBase64 = data.token.substring("mock_custom_token_".length);
    try {
      const decodedPayload = JSON.parse(atob(payloadBase64));
      emailDecoded = decodedPayload.email;
      roleDecoded = decodedPayload.role;
    } catch (e) {}
  } else {
    const decoded = decodeJWT(data.token);
    if (decoded) {
      emailDecoded = decoded.email;
      roleDecoded = decoded.role;
    }
  }
  
  const emailClean = (emailDecoded || email).toLowerCase().trim();
  const roleClean = roleDecoded || (emailClean === "anaswaraaanish25@gmail.com" ? "admin" : "participant");
  
  const mockUid = "uid-" + btoa(emailClean).replace(/=/g, '');
  const userObj = {
    uid: mockUid,
    email: emailClean,
    displayName: emailClean.split('@')[0],
    role: roleClean,
    status: "approved"
  };
  
  triggerAuthChange(userObj);
  return userObj;
};

// Aliases for compatibility
export const loginWithEmail = signIn;
export const registerWithEmail = signUp;
export const logoutUser = signOut;
export const loginWithGoogle = signInWithGoogle;

export { auth, db as firestore, db, storage };

// 2. EVENTS SERVICE
export const getEvents = async () => {
  if (isRealFirebase) {
    const snap = await getDocs(collection(db, 'events'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } else {
    return getLocalData('events') || [];
  }
};

export const getEvent = async (eventId) => {
  if (isRealFirebase) {
    const d = await getDoc(doc(db, 'events', eventId));
    return d.exists() ? { id: d.id, ...d.data() } : null;
  } else {
    const events = getLocalData('events') || [];
    return events.find(e => e.id === eventId) || null;
  }
};

export const createEvent = async (eventData) => {
  if (isRealFirebase) {
    const docRef = await addDoc(collection(db, 'events'), eventData);
    await updateDoc(docRef, { id: docRef.id });
    return docRef.id;
  } else {
    const events = getLocalData('events') || [];
    const id = eventData.eventCode || "EVT-" + Math.floor(Math.random() * 1000);
    const newEvent = { id, ...eventData };
    events.push(newEvent);
    setLocalData('events', events);
    return id;
  }
};

export const updateEvent = async (eventId, eventData) => {
  if (isRealFirebase) {
    await setDoc(doc(db, 'events', eventId), eventData, { merge: true });
  } else {
    const events = getLocalData('events') || [];
    const idx = events.findIndex(e => e.id === eventId);
    if (idx !== -1) {
      events[idx] = { ...events[idx], ...eventData };
      setLocalData('events', events);
    }
  }
};

export const deleteEvent = async (eventId) => {
  if (isRealFirebase) {
    await deleteDoc(doc(db, 'events', eventId));
  } else {
    const events = getLocalData('events') || [];
    const filtered = events.filter(e => e.id !== eventId);
    setLocalData('events', filtered);
  }
};

// 3. REGISTRATIONS & TICKETS SERVICES
export const registerForEvent = async (eventId, userId, userEmail, userName, responses) => {
  const event = await getEvent(eventId);
  if (!event) throw new Error("Event not found");

  const registrations = getLocalData('registrations') || [];
  const eventRegs = registrations.filter(r => r.eventId === eventId);
  const serial = String(eventRegs.length + 1).padStart(4, '0');
  const registrationId = `${event.eventCode}-${serial}`;

  const regObj = {
    registrationId,
    eventId,
    userId,
    userEmail,
    userName: userName || userEmail.split('@')[0],
    status: "pending",
    paymentStatus: event.amount === 0 ? "verified" : "pending",
    responses,
    uploadedAt: null,
    paymentProofUrl: null,
    ticketId: registrationId,
    attendance: false,
    checkedInAt: null
  };

  const ticketObj = {
    ticketId: registrationId,
    userId,
    eventId,
    qrData: JSON.stringify({ ticketId: registrationId, userId, eventId }),
    status: event.amount === 0 ? "approved" : "pending"
  };

  // If free event, registration status is automatically approved
  if (event.amount === 0) {
    regObj.status = "approved";
  }

  if (isRealFirebase) {
    await setDoc(doc(db, 'registrations', registrationId), regObj);
    await setDoc(doc(db, 'tickets', registrationId), ticketObj);
    
    if (event.amount === 0) {
      await createNotification(userId, "Registration Confirmed", `Your registration for ${event.title} is successful!`);
    }
  } else {
    // Save to Local DB
    registrations.push(regObj);
    setLocalData('registrations', registrations);

    const tickets = getLocalData('tickets') || [];
    tickets.push(ticketObj);
    setLocalData('tickets', tickets);

    if (event.amount === 0) {
      createNotification(userId, "Registration Confirmed", `Your registration for ${event.title} is successful!`);
    }
  }

  return registrationId;
};

export const getRegistration = async (registrationId) => {
  if (isRealFirebase) {
    const d = await getDoc(doc(db, 'registrations', registrationId));
    return d.exists() ? d.data() : null;
  } else {
    const regs = getLocalData('registrations') || [];
    return regs.find(r => r.registrationId === registrationId) || null;
  }
};

export const getRegistrations = async (eventId = null) => {
  if (isRealFirebase) {
    const q = eventId 
      ? query(collection(db, 'registrations'), where('eventId', '==', eventId))
      : collection(db, 'registrations');
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data());
  } else {
    const regs = getLocalData('registrations') || [];
    return eventId ? regs.filter(r => r.eventId === eventId) : regs;
  }
};

export const getParticipantRegistrations = async (userId) => {
  if (isRealFirebase) {
    const q = query(collection(db, 'registrations'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data());
  } else {
    const regs = getLocalData('registrations') || [];
    return regs.filter(r => r.userId === userId);
  }
};

export const getTickets = async (userId = null) => {
  if (isRealFirebase) {
    const q = userId
      ? query(collection(db, 'tickets'), where('userId', '==', userId))
      : collection(db, 'tickets');
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data());
  } else {
    const tickets = getLocalData('tickets') || [];
    return userId ? tickets.filter(t => t.userId === userId) : tickets;
  }
};

// 4. UPLOAD PAYMENT PROOF
export const uploadPaymentProof = async (registrationId, fileOrBase64, ocrResults = null) => {
  let downloadUrl = "";

  if (isRealFirebase && fileOrBase64 instanceof File) {
    const storageRef = ref(storage, `payment-proofs/${registrationId}`);
    const uploadTask = await uploadBytesResumable(storageRef, fileOrBase64);
    downloadUrl = await getDownloadURL(uploadTask.ref);
  } else {
    downloadUrl = typeof fileOrBase64 === 'string' && fileOrBase64.startsWith('data:')
      ? fileOrBase64
      : "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?w=500";
  }

  // Update registration
  const regs = getLocalData('registrations') || [];
  const idx = regs.findIndex(r => r.registrationId === registrationId);
  
  const updates = {
    paymentStatus: "uploaded",
    paymentProofUrl: downloadUrl,
    uploadedAt: new Date().toISOString(),
    ocrStatus: ocrResults ? ocrResults.status : "pending",
    ocrData: ocrResults
  };

  if (isRealFirebase) {
    await updateDoc(doc(db, 'registrations', registrationId), updates);
  } else {
    if (idx !== -1) {
      regs[idx] = { ...regs[idx], ...updates };
      setLocalData('registrations', regs);
    }
  }

  return downloadUrl;
};

// 5. ADMIN VERIFICATION & APPROVAL FLOW
export const verifyRegistration = async (registrationId, approveStatus, rejectionReason = "") => {
  const regs = getLocalData('registrations') || [];
  const regIdx = regs.findIndex(r => r.registrationId === registrationId);
  if (regIdx === -1) throw new Error("Registration not found");

  const reg = regs[regIdx];
  const event = await getEvent(reg.eventId);

  const regUpdates = {
    status: approveStatus,
    paymentStatus: approveStatus === "approved" ? "verified" : "rejected",
    rejectionReason: approveStatus === "rejected" ? rejectionReason : ""
  };

  const ticketUpdates = {
    status: approveStatus
  };

  if (isRealFirebase) {
    await updateDoc(doc(db, 'registrations', registrationId), regUpdates);
    await updateDoc(doc(db, 'tickets', registrationId), ticketUpdates);
    await updateDoc(doc(db, 'users', reg.userId), { status: approveStatus });
  } else {
    regs[regIdx] = { ...reg, ...regUpdates };
    setLocalData('registrations', regs);

    const tickets = getLocalData('tickets') || [];
    const tIdx = tickets.findIndex(t => t.ticketId === registrationId);
    if (tIdx !== -1) {
      tickets[tIdx] = { ...tickets[tIdx], ...ticketUpdates };
      setLocalData('tickets', tickets);
    }

    const users = getLocalData('users') || {};
    if (users[reg.userId]) {
      users[reg.userId].status = approveStatus;
      setLocalData('users', users);
    }
  }

  // Send Notification
  const title = approveStatus === "approved" ? "Registration Approved" : "Registration Rejected";
  const message = approveStatus === "approved" 
    ? `Your registration for ${event.title} was approved! Access your ticket.`
    : `Your registration for ${event.title} was rejected. Reason: ${rejectionReason}`;
  await createNotification(reg.userId, title, message);
};

// 6. ATTENDANCE SCANNER
export const markAttendance = async (ticketId) => {
  const regs = getLocalData('registrations') || [];
  const idx = regs.findIndex(r => r.registrationId === ticketId);
  if (idx === -1) throw new Error("Invalid ticket ID");

  const reg = regs[idx];
  if (reg.status !== "approved") {
    throw new Error("Ticket is not approved yet!");
  }

  const updates = {
    attendance: true,
    checkedInAt: new Date().toISOString()
  };

  if (isRealFirebase) {
    await updateDoc(doc(db, 'registrations', ticketId), updates);
  } else {
    regs[idx] = { ...reg, ...updates };
    setLocalData('registrations', regs);
  }

  await createNotification(reg.userId, "Attendance Checked In", `You have checked into the event. Your certificate will be available after completion.`);
  return reg;
};

// 7. NOTIFICATIONS
export const getNotifications = async (userId) => {
  if (isRealFirebase) {
    const q = query(
      collection(db, 'notifications'), 
      where('userId', '==', userId), 
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } else {
    const notifications = getLocalData('notifications') || [];
    return notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
};

export const createNotification = async (userId, title, message) => {
  const notifObj = {
    userId,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString()
  };

  if (isRealFirebase) {
    await addDoc(collection(db, 'notifications'), notifObj);
  } else {
    const notifications = getLocalData('notifications') || [];
    notifObj.id = "mock-notif-" + Math.floor(Math.random() * 10000);
    notifications.push(notifObj);
    setLocalData('notifications', notifications);
  }
};

export const markNotificationRead = async (notificationId) => {
  if (isRealFirebase) {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } else {
    const notifications = getLocalData('notifications') || [];
    const idx = notifications.findIndex(n => n.id === notificationId);
    if (idx !== -1) {
      notifications[idx].read = true;
      setLocalData('notifications', notifications);
    }
  }
};

// 8. ANNOUNCEMENTS
export const sendAnnouncement = async (title, message) => {
  if (isRealFirebase) {
    const snap = await getDocs(collection(db, 'users'));
    const userIds = snap.docs.map(d => d.id);
    for (const uid of userIds) {
      await createNotification(uid, `ANNOUNCEMENT: ${title}`, message);
    }
  } else {
    const users = getLocalData('users') || {};
    const uids = Object.keys(users);
    uids.forEach(uid => {
      createNotification(uid, `ANNOUNCEMENT: ${title}`, message);
    });
  }
};

// 9. ANALYTICS
export const getAnalytics = async () => {
  const regs = await getRegistrations();
  const events = await getEvents();

  const totalRegistrations = regs.length;
  const approved = regs.filter(r => r.status === 'approved').length;
  const pending = regs.filter(r => r.status === 'pending').length;
  const rejected = regs.filter(r => r.status === 'rejected').length;
  
  const checkedIn = regs.filter(r => r.attendance === true).length;
  const attendanceRate = approved > 0 ? ((checkedIn / approved) * 100).toFixed(1) : "0";

  // Calculate Revenue per event
  const revenuePerEvent = {};
  let totalRevenue = 0;

  events.forEach(evt => {
    const eventRegs = regs.filter(r => r.eventId === evt.id && r.paymentStatus === "verified");
    const amount = eventRegs.length * (evt.amount || 0);
    revenuePerEvent[evt.title] = amount;
    totalRevenue += amount;
  });

  return {
    totalRegistrations,
    approved,
    pending,
    rejected,
    checkedIn,
    attendanceRate,
    totalRevenue,
    revenuePerEvent
  };
};
