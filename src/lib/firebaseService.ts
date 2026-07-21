import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc,
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  Firestore 
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  updatePassword as firebaseUpdatePassword,
  Auth,
  User
} from 'firebase/auth';
import { JournalPost, Book, SiteSettings, ContactMessage } from '../types';
import { INITIAL_POSTS, INITIAL_BOOKS } from '../data';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

// Load config from localStorage
export function getSavedFirebaseConfig(): FirebaseConfig | null {
  const configStr = localStorage.getItem('ashvi_firebase_config');
  if (configStr) {
    try {
      return JSON.parse(configStr);
    } catch {
      return null;
    }
  }
  return null;
}

// Initialize dynamic Firebase
export function initFirebase(): boolean {
  const config = getSavedFirebaseConfig();
  if (!config || !config.apiKey || !config.projectId) {
    // Reset instances if config removed
    app = null;
    db = null;
    auth = null;
    return false;
  }

  try {
    if (getApps().length > 0) {
      app = getApp();
    } else {
      app = initializeApp(config);
    }
    db = getFirestore(app);
    auth = getAuth(app);
    return true;
  } catch (error) {
    console.error('Failed to initialize Firebase with user config:', error);
    app = null;
    db = null;
    auth = null;
    return false;
  }
}

// Check if Firebase is currently active
export function isFirebaseConnected(): boolean {
  if (!app || !db || !auth) {
    return initFirebase();
  }
  return true;
}

// Local Storage Fallback Helpers
const LOCAL_POSTS_KEY = 'ashvi_posts';
const LOCAL_BOOKS_KEY = 'ashvi_books';
const LOCAL_SETTINGS_KEY = 'ashvi_settings';
const LOCAL_MESSAGES_KEY = 'ashvi_messages';
const LOCAL_MEDIA_KEY = 'ashvi_media_library';

function getLocalData<T>(key: string, defaults: T): T {
  const data = localStorage.getItem(key);
  if (data) {
    try {
      return JSON.parse(data);
    } catch {
      return defaults;
    }
  }
  return defaults;
}

function setLocalData<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// --- AUTHENTICATION API ---

export interface AuthState {
  user: User | { email: string } | null;
  loading: boolean;
  isFirebase: boolean;
}

export function subscribeToAuth(callback: (state: AuthState) => void): () => void {
  if (isFirebaseConnected() && auth) {
    return onAuthStateChanged(auth, (user) => {
      callback({
        user,
        loading: false,
        isFirebase: true
      });
    });
  } else {
    // Local offline simulation
    const localUserStr = localStorage.getItem('ashvi_local_user');
    const localUser = localUserStr ? JSON.parse(localUserStr) : null;
    callback({
      user: localUser,
      loading: false,
      isFirebase: false
    });
    // Return empty unsubscribe function
    return () => {};
  }
}

export async function fetchAdminEmail(): Promise<string | null> {
  if (isFirebaseConnected() && db) {
    try {
      const docRef = doc(db, 'settings', 'admin_email');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data().value || null;
      }
      return null;
    } catch (e) {
      console.error('Error fetching admin email from Firestore:', e);
      return localStorage.getItem('ashvi_local_admin_email');
    }
  } else {
    return localStorage.getItem('ashvi_local_admin_email');
  }
}

export async function loginAdmin(email: string, password: string): Promise<any> {
  const adminEmail = await fetchAdminEmail();
  
  if (isFirebaseConnected() && auth) {
    // If an admin is configured, only allow that admin to sign in
    if (adminEmail && email.toLowerCase().trim() !== adminEmail.toLowerCase().trim()) {
      throw new Error('Unauthorized. This admin portal is restricted to the authorized master administrator.');
    }
    const creds = await signInWithEmailAndPassword(auth, email.trim(), password);
    return creds.user;
  } else {
    // Local simulated auth
    if (adminEmail && email.toLowerCase().trim() !== adminEmail.toLowerCase().trim()) {
      throw new Error('Unauthorized. This admin portal is restricted to the authorized master administrator.');
    }
    const savedPass = localStorage.getItem('ashvi_local_admin_password');
    if (!savedPass) {
      throw new Error('No master admin registered. Please complete first-time setup registration.');
    }
    if (password === savedPass) {
      const mockUser = { email };
      localStorage.setItem('ashvi_local_user', JSON.stringify(mockUser));
      return mockUser;
    } else {
      throw new Error('Invalid password. (Offline mode active)');
    }
  }
}

export async function registerAdmin(email: string, password: string): Promise<any> {
  const existingAdmin = await fetchAdminEmail();
  if (existingAdmin) {
    throw new Error('A master admin account has already been registered. Only one admin is allowed.');
  }

  if (isFirebaseConnected() && auth && db) {
    // 1. Create in Firebase Auth
    const creds = await createUserWithEmailAndPassword(auth, email.trim(), password);
    // 2. Set admin_email in Firestore settings doc
    await setDoc(doc(db, 'settings', 'admin_email'), { value: email.trim() });
    return creds.user;
  } else {
    // Save locally
    localStorage.setItem('ashvi_local_admin_email', email.trim());
    localStorage.setItem('ashvi_local_admin_password', password);
    const mockUser = { email: email.trim() };
    localStorage.setItem('ashvi_local_user', JSON.stringify(mockUser));
    return mockUser;
  }
}

export async function logoutAdmin(): Promise<void> {
  if (isFirebaseConnected() && auth) {
    await firebaseSignOut(auth);
  } else {
    localStorage.removeItem('ashvi_local_user');
  }
}

export async function changePassword(newPass: string): Promise<void> {
  if (isFirebaseConnected() && auth && auth.currentUser) {
    await firebaseUpdatePassword(auth.currentUser, newPass);
  } else {
    localStorage.setItem('ashvi_local_admin_password', newPass);
  }
}

// --- POSTS OPERATIONS ---

export async function fetchAllPosts(): Promise<JournalPost[]> {
  if (isFirebaseConnected() && db) {
    try {
      const q = query(collection(db, 'posts'));
      const querySnapshot = await getDocs(q);
      const posts: JournalPost[] = [];
      querySnapshot.forEach((docSnap) => {
        posts.push({ id: docSnap.id, ...docSnap.data() } as JournalPost);
      });
      // Sort posts by date descending
      return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (e) {
      console.error('Error fetching posts from Firestore:', e);
      return getLocalData<JournalPost[]>(LOCAL_POSTS_KEY, INITIAL_POSTS);
    }
  } else {
    return getLocalData<JournalPost[]>(LOCAL_POSTS_KEY, INITIAL_POSTS);
  }
}

export async function savePost(post: JournalPost): Promise<void> {
  if (isFirebaseConnected() && db) {
    await setDoc(doc(db, 'posts', post.id), post);
  } else {
    const posts = getLocalData<JournalPost[]>(LOCAL_POSTS_KEY, INITIAL_POSTS);
    const existingIndex = posts.findIndex((p) => p.id === post.id);
    if (existingIndex > -1) {
      posts[existingIndex] = post;
    } else {
      posts.unshift(post);
    }
    setLocalData(LOCAL_POSTS_KEY, posts);
  }
}

export async function deletePost(postId: string): Promise<void> {
  if (isFirebaseConnected() && db) {
    await deleteDoc(doc(db, 'posts', postId));
  } else {
    const posts = getLocalData<JournalPost[]>(LOCAL_POSTS_KEY, INITIAL_POSTS);
    const updated = posts.filter((p) => p.id !== postId);
    setLocalData(LOCAL_POSTS_KEY, updated);
  }
}

// --- BOOKS OPERATIONS ---

export async function fetchAllBooks(): Promise<Book[]> {
  if (isFirebaseConnected() && db) {
    try {
      const q = query(collection(db, 'books'));
      const querySnapshot = await getDocs(q);
      const books: Book[] = [];
      querySnapshot.forEach((docSnap) => {
        books.push({ id: docSnap.id, ...docSnap.data() } as Book);
      });
      return books;
    } catch (e) {
      console.error('Error fetching books from Firestore:', e);
      return getLocalData<Book[]>(LOCAL_BOOKS_KEY, INITIAL_BOOKS);
    }
  } else {
    return getLocalData<Book[]>(LOCAL_BOOKS_KEY, INITIAL_BOOKS);
  }
}

export async function saveBook(book: Book): Promise<void> {
  if (isFirebaseConnected() && db) {
    await setDoc(doc(db, 'books', book.id), book);
  } else {
    const books = getLocalData<Book[]>(LOCAL_BOOKS_KEY, INITIAL_BOOKS);
    const existingIndex = books.findIndex((b) => b.id === book.id);
    if (existingIndex > -1) {
      books[existingIndex] = book;
    } else {
      books.unshift(book);
    }
    setLocalData(LOCAL_BOOKS_KEY, books);
  }
}

export async function deleteBook(bookId: string): Promise<void> {
  if (isFirebaseConnected() && db) {
    await deleteDoc(doc(db, 'books', bookId));
  } else {
    const books = getLocalData<Book[]>(LOCAL_BOOKS_KEY, INITIAL_BOOKS);
    const updated = books.filter((b) => b.id !== bookId);
    setLocalData(LOCAL_BOOKS_KEY, updated);
  }
}

// --- SITE SETTINGS ---

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isFirebaseConnected() && db) {
    try {
      const q = query(collection(db, 'settings'));
      const querySnapshot = await getDocs(q);
      const settings: SiteSettings = {};
      querySnapshot.forEach((docSnap) => {
        settings[docSnap.id as keyof SiteSettings] = docSnap.data().value;
      });
      return settings;
    } catch (e) {
      console.error('Error fetching settings from Firestore:', e);
      return getLocalData<SiteSettings>(LOCAL_SETTINGS_KEY, {});
    }
  } else {
    return getLocalData<SiteSettings>(LOCAL_SETTINGS_KEY, {});
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  if (isFirebaseConnected() && db) {
    const promises = Object.entries(settings).map(([key, value]) => {
      return setDoc(doc(db!, 'settings', key), { value });
    });
    await Promise.all(promises);
  } else {
    setLocalData(LOCAL_SETTINGS_KEY, settings);
  }
}

// --- CONTACT MESSAGES ---

export async function fetchMessages(): Promise<ContactMessage[]> {
  if (isFirebaseConnected() && db) {
    try {
      const q = query(collection(db, 'messages'));
      const querySnapshot = await getDocs(q);
      const messages: ContactMessage[] = [];
      querySnapshot.forEach((docSnap) => {
        messages.push({ id: docSnap.id, ...docSnap.data() } as ContactMessage);
      });
      return messages.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (e) {
      console.error('Error fetching messages:', e);
      return getLocalData<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    }
  } else {
    return getLocalData<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
  }
}

export async function saveMessage(message: ContactMessage): Promise<void> {
  if (isFirebaseConnected() && db) {
    await setDoc(doc(db, 'messages', message.id), message);
  } else {
    const messages = getLocalData<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    messages.unshift(message);
    setLocalData(LOCAL_MESSAGES_KEY, messages);
  }
}

export async function deleteMessage(messageId: string): Promise<void> {
  if (isFirebaseConnected() && db) {
    await deleteDoc(doc(db, 'messages', messageId));
  } else {
    const messages = getLocalData<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    const updated = messages.filter((m) => m.id !== messageId);
    setLocalData(LOCAL_MESSAGES_KEY, updated);
  }
}

// --- MEDIA LIBRARY OPERATIONS ---

export interface MediaItem {
  id: string;
  name: string;
  url: string; // base64 representation or standard URL
  type: string;
  size: number;
  date: string;
}

export async function fetchMediaItems(): Promise<MediaItem[]> {
  if (isFirebaseConnected() && db) {
    try {
      const q = query(collection(db, 'media'));
      const querySnapshot = await getDocs(q);
      const items: MediaItem[] = [];
      querySnapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() } as MediaItem);
      });
      return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (e) {
      console.error('Error fetching media items:', e);
      return getLocalData<MediaItem[]>(LOCAL_MEDIA_KEY, []);
    }
  } else {
    return getLocalData<MediaItem[]>(LOCAL_MEDIA_KEY, []);
  }
}

export async function saveMediaItem(item: MediaItem): Promise<void> {
  if (isFirebaseConnected() && db) {
    await setDoc(doc(db, 'media', item.id), item);
  } else {
    const items = getLocalData<MediaItem[]>(LOCAL_MEDIA_KEY, []);
    items.unshift(item);
    setLocalData(LOCAL_MEDIA_KEY, items);
  }
}

export async function deleteMediaItem(itemId: string): Promise<void> {
  if (isFirebaseConnected() && db) {
    await deleteDoc(doc(db, 'media', itemId));
  } else {
    const items = getLocalData<MediaItem[]>(LOCAL_MEDIA_KEY, []);
    const updated = items.filter((item) => item.id !== itemId);
    setLocalData(LOCAL_MEDIA_KEY, updated);
  }
}

// --- NEWSLETTER SUBSCRIPTIONS ---

export async function subscribeNewsletter(email: string): Promise<void> {
  const trimmed = email.toLowerCase().trim();
  if (isFirebaseConnected() && db) {
    const id = trimmed.replace(/[^a-z0-9]/g, '_');
    await setDoc(doc(db, 'subscribers', id), {
      email: trimmed,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      timestamp: Date.now()
    });
  } else {
    // Local storage fallback
    const subscribers = getLocalData<string[]>('ashvi_subscribers', []);
    if (!subscribers.includes(trimmed)) {
      subscribers.push(trimmed);
      setLocalData('ashvi_subscribers', subscribers);
    }
  }
}
