import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, LayoutDashboard, FileText, PenTool, FolderKanban, 
  Settings as SettingsIcon, Image as ImageIcon, LogOut, Mail, 
  Database, UserCheck, Inbox, MessageSquare, Trash2 
} from 'lucide-react';
import { JournalPost, Book, SiteSettings, ContactMessage } from '../types';

import { 
  subscribeToAuth, 
  loginAdmin, 
  logoutAdmin, 
  isFirebaseConnected, 
  savePost, 
  deletePost, 
  AuthState,
  MediaItem,
  fetchMessages,
  deleteMessage,
  fetchAdminEmail
} from '../lib/firebaseService';

// Subcomponents
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import AdminArticles from './admin/AdminArticles';
import AdminEditor from './admin/AdminEditor';
import AdminCategories from './admin/AdminCategories';
import AdminMediaLibrary from './admin/AdminMediaLibrary';
import AdminSettings from './admin/AdminSettings';

interface AdminTabProps {
  posts: JournalPost[];
  books: Book[];
  messages: ContactMessage[];
  siteSettings: SiteSettings;
  onUpdatePosts: (posts: JournalPost[]) => void;
  onUpdateSettings: (settings: SiteSettings) => void;
  onUpdateMessages: (messages: ContactMessage[]) => void;
}

type AdminSection = 'dashboard' | 'articles' | 'editor' | 'drafts' | 'categories' | 'settings' | 'media' | 'messages';

export default function AdminTab({
  posts,
  books,
  messages,
  siteSettings,
  onUpdatePosts,
  onUpdateSettings,
  onUpdateMessages
}: AdminTabProps) {
  // Authentication State
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    isFirebase: isFirebaseConnected()
  });

  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [editingPost, setEditingPost] = useState<JournalPost | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  // Subscribe to Authentication on mount
  useEffect(() => {
    const unsubscribe = subscribeToAuth((state) => {
      setAuthState(state);
    });
    return () => unsubscribe();
  }, []);

  // Check authorization status of current user
  useEffect(() => {
    async function checkAuth() {
      if (!authState.user) {
        setIsAuthorized(null);
        return;
      }
      try {
        const adminEmail = await fetchAdminEmail();
        if (!adminEmail) {
          // No admin exists yet, so this user is registering as the master admin
          setIsAuthorized(true);
        } else {
          const userEmail = 'email' in authState.user ? authState.user.email : null;
          if (userEmail && userEmail.toLowerCase().trim() === adminEmail.toLowerCase().trim()) {
            setIsAuthorized(true);
          } else {
            setIsAuthorized(false);
          }
        }
      } catch (e) {
        console.error('Error verifying master admin access:', e);
        setIsAuthorized(false);
      }
    }
    checkAuth();
  }, [authState.user]);

  const handleLogin = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const user = await loginAdmin(email, password);
      setAuthState(prev => ({ ...prev, user }));
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed.');
      throw err;
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAuthState(prev => ({ ...prev, user: null }));
    setActiveSection('dashboard');
  };

  // --- ACTIONS ---

  const handleSavePost = async (postData: JournalPost, isDraft: boolean) => {
    try {
      // If we are saving as draft or publishing, update ID accordingly if needed
      let finalPost = { ...postData };
      if (isDraft && !finalPost.id.startsWith('draft-')) {
        finalPost.id = `draft-${finalPost.id.replace('post-', '')}`;
      } else if (!isDraft && finalPost.id.startsWith('draft-')) {
        finalPost.id = `post-${finalPost.id.replace('draft-', '')}`;
      }

      await savePost(finalPost);

      // Refresh post list in parent app state
      const updatedPosts = posts.filter(p => p.id !== postData.id && p.id !== finalPost.id);
      onUpdatePosts([finalPost, ...updatedPosts]);
      
      // Return back to Articles view
      setEditingPost(null);
      setActiveSection(isDraft ? 'drafts' : 'articles');
    } catch (err) {
      console.error(err);
      alert('Failed to save article.');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePost(postId);
      const updated = posts.filter(p => p.id !== postId);
      onUpdatePosts(updated);
    } catch (err) {
      console.error(err);
      alert('Failed to delete article.');
    }
  };

  const handleTogglePublish = async (post: JournalPost) => {
    try {
      const isCurrentlyDraft = post.id.startsWith('draft-');
      const finalPost = { ...post };
      
      if (isCurrentlyDraft) {
        finalPost.id = `post-${post.id.replace('draft-', '')}`;
      } else {
        finalPost.id = `draft-${post.id.replace('post-', '')}`;
        finalPost.isFeatured = false; // Drafts cannot be featured
      }
      
      await deletePost(post.id);
      await savePost(finalPost);
      
      const updated = posts.filter(p => p.id !== post.id && p.id !== finalPost.id);
      onUpdatePosts([finalPost, ...updated]);
    } catch (err) {
      console.error('Failed to toggle publishing status:', err);
      alert('Failed to change publishing state.');
    }
  };

  const handleDuplicatePost = async (post: JournalPost) => {
    const duplicateId = `draft-${post.id.replace('post-', '').replace('draft-', '')}-copy-${Date.now().toString(36).substr(2, 4)}`;
    const duplicatedPost: JournalPost = {
      ...post,
      id: duplicateId,
      title: `${post.title} (Copy)`,
      slug: `${post.slug}-copy-${Date.now().toString(36).substr(2, 4)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      isFeatured: false,
    };

    try {
      await savePost(duplicatedPost);
      onUpdatePosts([duplicatedPost, ...posts]);
      setActiveSection('drafts');
    } catch (err) {
      console.error(err);
      alert('Failed to duplicate article.');
    }
  };

  const handleToggleFeatured = async (post: JournalPost) => {
    // Unfeature other posts if we are featuring this one
    let updatedPosts = posts.map((p) => {
      if (p.id === post.id) {
        return { ...p, isFeatured: !p.isFeatured };
      }
      if (p.isFeatured && !post.isFeatured) {
        return { ...p, isFeatured: false };
      }
      return p;
    });

    try {
      // Find the specific updated post
      const targetPost = updatedPosts.find(p => p.id === post.id);
      if (targetPost) {
        await savePost(targetPost);
        // Save unfeatured old featured posts too
        const oldFeatured = posts.find(p => p.isFeatured && p.id !== post.id);
        if (oldFeatured && !post.isFeatured) {
          await savePost({ ...oldFeatured, isFeatured: false });
        }
      }
      onUpdatePosts(updatedPosts);
    } catch (err) {
      console.error(err);
      alert('Failed to update featured post status.');
    }
  };

  const handleSaveSettings = async (newSettings: SiteSettings) => {
    onUpdateSettings(newSettings);
  };

  const handleDeleteContactMessage = async (msgId: string) => {
    try {
      await deleteMessage(msgId);
      const updated = messages.filter(m => m.id !== msgId);
      onUpdateMessages(updated);
    } catch (e) {
      console.error(e);
    }
  };

  // Render Login view if unauthenticated
  if (authState.loading || (authState.user && isAuthorized === null)) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-10 h-10 rounded-full border-2 border-sage-medium border-t-transparent animate-spin mx-auto" />
        <p className="font-sans text-xs text-sage-dark/60">Authenticating session state...</p>
      </div>
    );
  }

  if (!authState.user) {
    return (
      <AdminLogin 
        onLogin={handleLogin} 
        isFirebase={authState.isFirebase} 
        error={authError} 
      />
    );
  }

  if (isAuthorized === false) {
    return (
      <div className="max-w-md mx-auto py-16 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white border border-red-200 rounded-3xl p-8 shadow-sm space-y-6 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-2">
            <Lock size={26} />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-bold text-red-700">Unauthorized Access</h2>
            <p className="font-sans text-xs text-sage-dark/80 leading-relaxed max-w-[300px] mx-auto">
              This admin account is not recognized as the master administrator. Access to the CMS and system settings is strictly restricted.
            </p>
          </div>
          <div className="p-3 bg-red-50/50 rounded-xl border border-red-100/50 font-mono text-[10px] text-red-600">
            Authenticated as: <strong className="break-all">{'email' in authState.user ? authState.user.email : 'Unknown'}</strong>
          </div>
          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-sans text-xs font-semibold tracking-wide transition-all duration-300 shadow-sm cursor-pointer"
            >
              Sign Out & Exit
            </button>
            <button
              onClick={() => {
                handleLogout();
                window.location.href = '/';
              }}
              className="w-full py-2.5 px-4 bg-earth-beige/10 hover:bg-earth-beige/20 text-sage-dark rounded-xl font-sans text-xs font-semibold tracking-wide transition-all duration-300 text-center cursor-pointer"
            >
              Return to Website
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-8 py-4">
      {/* CMS Admin Left Sidebar Rail */}
      <aside className="md:w-64 bg-white border border-earth-beige/70 p-5 rounded-3xl space-y-6 shrink-0 h-fit shadow-sm">
        <div className="space-y-1 pb-4 border-b border-earth-beige/50">
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm font-bold text-earth-dark">Ashvi's Dashboard</span>
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          </div>
          <span className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 block">
            {authState.isFirebase ? 'Google Cloud Mode' : 'Local Offline Mode'}
          </span>
        </div>

        {/* Navigation Elements */}
        <nav className="space-y-1.5">
          <button
            onClick={() => { setActiveSection('dashboard'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'dashboard'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <LayoutDashboard size={14} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveSection('articles'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'articles'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <FileText size={14} />
            <span>All Articles</span>
          </button>

          <button
            onClick={() => { setEditingPost(null); setActiveSection('editor'); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'editor' && !editingPost
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <PenTool size={14} />
            <span>New Article</span>
          </button>

          <button
            onClick={() => { setActiveSection('drafts'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'drafts'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <FolderKanban size={14} />
            <span>Drafts Only</span>
          </button>

          <button
            onClick={() => { setActiveSection('categories'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'categories'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <Inbox size={14} />
            <span>Categories</span>
          </button>

          <button
            onClick={() => { setActiveSection('media'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'media'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <ImageIcon size={14} />
            <span>Media Library</span>
          </button>

          <button
            onClick={() => { setActiveSection('messages'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'messages'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <MessageSquare size={14} />
            <span>Contact Letters</span>
          </button>

          <button
            onClick={() => { setActiveSection('settings'); setEditingPost(null); }}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl font-sans text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeSection === 'settings'
                ? 'bg-sage-dark text-earth-sand'
                : 'text-sage-dark hover:bg-earth-beige/25'
            }`}
          >
            <SettingsIcon size={14} />
            <span>Settings</span>
          </button>
        </nav>

        {/* Logout Bottom Trigger */}
        <div className="pt-4 border-t border-earth-beige/50">
          <button
            onClick={handleLogout}
            className="w-full text-left py-2 px-3 rounded-xl font-sans text-xs text-red-600 hover:bg-red-50 font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut size={13} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Primary CMS Workspace */}
      <section className="flex-grow min-w-0">
        {activeSection === 'dashboard' && (
          <AdminDashboard
            posts={posts}
            books={books}
            messages={messages}
            onNavigateTab={(sec) => setActiveSection(sec as AdminSection)}
            onPreviewPost={(post) => {
              setEditingPost(post);
              setActiveSection('editor');
            }}
          />
        )}

        {activeSection === 'articles' && (
          <AdminArticles
            posts={posts.filter(p => !p.id.startsWith('draft-'))}
            onEditPost={(post) => {
              setEditingPost(post);
              setActiveSection('editor');
            }}
            onDeletePost={handleDeletePost}
            onDuplicatePost={handleDuplicatePost}
            onToggleFeatured={handleToggleFeatured}
            onNavigateTab={(sec) => setActiveSection(sec as AdminSection)}
            onPreviewPost={(post) => {
              setEditingPost(post);
              setActiveSection('editor');
            }}
            onTogglePublish={handleTogglePublish}
          />
        )}

        {activeSection === 'drafts' && (
          <AdminArticles
            posts={posts.filter(p => p.id.startsWith('draft-'))}
            onEditPost={(post) => {
              setEditingPost(post);
              setActiveSection('editor');
            }}
            onDeletePost={handleDeletePost}
            onDuplicatePost={handleDuplicatePost}
            onToggleFeatured={handleToggleFeatured}
            onNavigateTab={(sec) => setActiveSection(sec as AdminSection)}
            onPreviewPost={(post) => {
              setEditingPost(post);
              setActiveSection('editor');
            }}
            onTogglePublish={handleTogglePublish}
          />
        )}

        {activeSection === 'editor' && (
          <AdminEditor
            post={editingPost}
            onCancel={() => {
              setEditingPost(null);
              setActiveSection('articles');
            }}
            onSave={handleSavePost}
          />
        )}

        {activeSection === 'categories' && <AdminCategories posts={posts} />}

        {activeSection === 'media' && <AdminMediaLibrary />}

        {activeSection === 'settings' && (
          <AdminSettings 
            settings={siteSettings} 
            onSaveSettings={handleSaveSettings} 
          />
        )}

        {activeSection === 'messages' && (
          <div className="bg-white border border-earth-beige/70 p-6 rounded-3xl shadow-sm space-y-6">
            <div>
              <h3 className="font-serif font-bold text-earth-dark text-base flex items-center gap-1.5">
                <MessageSquare size={16} className="text-sage-medium" />
                <span>Handwritten Envelopes (Inbox Letters)</span>
              </h3>
              <p className="font-sans text-[11px] text-sage-dark/60 font-light mt-0.5">Read and manage messages left by readers in the physical Contact Tab.</p>
            </div>

            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className="p-4 bg-earth-beige/5 hover:bg-earth-beige/15 rounded-2xl border border-earth-beige/40 space-y-3 transition-all relative group">
                  <button
                    onClick={() => handleDeleteContactMessage(msg.id)}
                    className="absolute top-4 right-4 p-1.5 bg-white border border-earth-beige hover:border-red-100 text-sage-dark/50 hover:text-red-600 rounded-xl transition-all cursor-pointer shadow-sm md:opacity-0 group-hover:opacity-100"
                    title="Delete Message"
                  >
                    <Trash2 size={12} />
                  </button>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-sage-dark/80 gap-1 pb-2 border-b border-earth-beige/30">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-earth-dark">{msg.name}</span>
                      <span>&lt;{msg.email}&gt;</span>
                    </div>
                    <span>{msg.date}</span>
                  </div>
                  
                  <p className="font-sans text-xs sm:text-sm text-earth-dark font-light leading-relaxed whitespace-pre-wrap">
                    "{msg.message}"
                  </p>
                </div>
              ))}

              {messages.length === 0 && (
                <div className="py-12 text-center text-sage-dark/40 font-sans text-xs font-light">
                  Your inbox is currently empty. Letters sent via the contact page will appear here.
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
