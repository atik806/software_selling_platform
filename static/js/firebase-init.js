// Firebase Configuration with Firestore
// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, deleteDoc, updateDoc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-analytics.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCimf6j_2e_krDky2MIeEbk2o2x_PgqPPY",
  authDomain: "softcompany-d905a.firebaseapp.com",
  projectId: "softcompany-d905a",
  storageBucket: "softcompany-d905a.firebasestorage.app",
  messagingSenderId: "749794751979",
  appId: "1:749794751979:web:6982215e4a34dae24295ae",
  measurementId: "G-S9N4985ZK6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const analytics = getAnalytics(app);

console.log("✅ Firebase initialized successfully!");

// Make utilities available globally
window.firebaseUtils = {
  db: db,

  // Add contact (Get In Touch form)
  addContact: async function (contactData) {
    try {
      const docRef = await addDoc(collection(db, 'contacts'), {
        name: contactData.name || '',
        email: contactData.email || '',
        phone: contactData.phone || '',
        company: contactData.company || '',
        subject: contactData.subject || '',
        message: contactData.message || '',
        timestamp: serverTimestamp(),
        status: 'new',
        type: 'contact'
      });
      console.log("✅ Contact added with ID:", docRef.id);
      return { success: true, id: docRef.id, message: 'Message sent successfully!' };
    } catch (error) {
      console.error("❌ Error adding contact:", error);
      return { success: false, message: error.message };
    }
  },

  // Add meeting
  addMeeting: async function (meetingData) {
    try {
      const docRef = await addDoc(collection(db, 'meetings'), {
        full_name: meetingData.full_name || '',
        company: meetingData.company || '',
        email: meetingData.email || '',
        phone: meetingData.phone || '',
        meeting_date: meetingData.meeting_date || '',
        meeting_time: meetingData.meeting_time || '',
        service_type: meetingData.service_type || '',
        project_details: meetingData.project_details || '',
        timestamp: serverTimestamp(),
        status: 'pending',
        type: 'meeting'
      });
      console.log("✅ Meeting added with ID:", docRef.id);
      return { success: true, id: docRef.id, message: 'Meeting scheduled successfully!' };
    } catch (error) {
      console.error("❌ Error adding meeting:", error);
      return { success: false, message: error.message };
    }
  },

  // Get all contacts
  getContacts: async function () {
    try {
      const querySnapshot = await getDocs(collection(db, 'contacts'));
      const contacts = [];
      querySnapshot.forEach((doc) => {
        contacts.push({ id: doc.id, ...doc.data() });
      });
      console.log("✅ Loaded", contacts.length, "contacts");
      return contacts;
    } catch (error) {
      console.error("❌ Error getting contacts:", error);
      return [];
    }
  },

  // Get all meetings
  getMeetings: async function () {
    try {
      const querySnapshot = await getDocs(collection(db, 'meetings'));
      const meetings = [];
      querySnapshot.forEach((doc) => {
        meetings.push({ id: doc.id, ...doc.data() });
      });
      console.log("✅ Loaded", meetings.length, "meetings");
      return meetings;
    } catch (error) {
      console.error("❌ Error getting meetings:", error);
      return [];
    }
  },

  // Delete contact
  deleteContact: async function (contactId) {
    try {
      await deleteDoc(doc(db, 'contacts', contactId));
      console.log("✅ Contact deleted:", contactId);
      return { success: true, message: 'Contact deleted successfully!' };
    } catch (error) {
      console.error("❌ Error deleting contact:", error);
      return { success: false, message: error.message };
    }
  },

  // Delete meeting
  deleteMeeting: async function (meetingId) {
    try {
      await deleteDoc(doc(db, 'meetings', meetingId));
      console.log("✅ Meeting deleted:", meetingId);
      return { success: true, message: 'Meeting deleted successfully!' };
    } catch (error) {
      console.error("❌ Error deleting meeting:", error);
      return { success: false, message: error.message };
    }
  },

  // Update contact status
  updateContactStatus: async function (contactId, status) {
    try {
      await updateDoc(doc(db, 'contacts', contactId), { status: status });
      console.log("✅ Contact status updated:", contactId, status);
      return { success: true, message: 'Status updated successfully!' };
    } catch (error) {
      console.error("❌ Error updating contact status:", error);
      return { success: false, message: error.message };
    }
  },

  // Update meeting status
  updateMeetingStatus: async function (meetingId, status) {
    try {
      await updateDoc(doc(db, 'meetings', meetingId), { status: status });
      console.log("✅ Meeting status updated:", meetingId, status);
      return { success: true, message: 'Status updated successfully!' };
    } catch (error) {
      console.error("❌ Error updating meeting status:", error);
      return { success: false, message: error.message };
    }
  },

  // Get settings
  getSettings: async function () {
    try {
      const docSnap = await getDoc(doc(db, 'settings', 'company'));
      if (docSnap.exists()) {
        return docSnap.data();
      }
      return null;
    } catch (error) {
      console.error("❌ Error getting settings:", error);
      return null;
    }
  },

  // Save settings
  saveSettings: async function (settingsData) {
    try {
      await setDoc(doc(db, 'settings', 'company'), {
        company_name: settingsData.company_name || '',
        address: settingsData.address || '',
        phone: settingsData.phone || '',
        email: settingsData.email || '',
        updated_at: serverTimestamp()
      });
      console.log("✅ Settings saved");
      return { success: true, message: 'Settings saved successfully!' };
    } catch (error) {
      console.error("❌ Error saving settings:", error);
      return { success: false, message: error.message };
    }
  },

  // Save admin credentials (for password update)
  saveAdminCredentials: async function (email, password) {
    try {
      await setDoc(doc(db, 'settings', 'admin'), {
        email: email,
        password: password, // In production, use proper hashing!
        updated_at: serverTimestamp()
      });
      console.log("✅ Admin credentials saved");
      return { success: true, message: 'Password updated successfully!' };
    } catch (error) {
      console.error("❌ Error saving admin credentials:", error);
      return { success: false, message: error.message };
    }
  },

  // Get admin credentials
  getAdminCredentials: async function () {
    try {
      const docSnap = await getDoc(doc(db, 'settings', 'admin'));
      if (docSnap.exists()) {
        return docSnap.data();
      }
      // Return default credentials if not set
      return { email: 'admin@softwarelagbe.com', password: 'admin123' };
    } catch (error) {
      console.error("❌ Error getting admin credentials:", error);
      return { email: 'admin@softwarelagbe.com', password: 'admin123' };
    }
  },

  // Add test data for debugging
  addTestData: async function () {
    try {
      // Add test contact
      await addDoc(collection(db, 'contacts'), {
        name: 'Test User',
        email: 'test@example.com',
        phone: '01234567890',
        company: 'Test Company',
        subject: 'Test Subject',
        message: 'This is a test message.',
        timestamp: serverTimestamp(),
        status: 'new',
        type: 'contact'
      });
      
      // Add test meeting
      await addDoc(collection(db, 'meetings'), {
        full_name: 'Test Client',
        company: 'Test Corp',
        email: 'client@test.com',
        phone: '09876543210',
        meeting_date: '2026-02-20',
        meeting_time: '10:00',
        service_type: 'web-development',
        project_details: 'Test project details',
        timestamp: serverTimestamp(),
        status: 'pending',
        type: 'meeting'
      });
      
      console.log("✅ Test data added successfully!");
      return { success: true, message: 'Test data added!' };
    } catch (error) {
      console.error("❌ Error adding test data:", error);
      return { success: false, message: error.message };
    }
  }
};
