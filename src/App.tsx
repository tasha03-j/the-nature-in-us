/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HomeTab from './components/HomeTab';
import AboutTab from './components/AboutTab';
import JournalTab from './components/JournalTab';
import ReadingTab from './components/ReadingTab';
import ContactTab from './components/ContactTab';
import AdminTab from './components/AdminTab';
import NewsletterSignup from './components/NewsletterSignup';
import { INITIAL_POSTS, INITIAL_BOOKS } from './data';
import { JournalPost, Book, ContactMessage, SiteSettings } from './types';
import { Heart, Sparkles, Check, ChevronUp } from 'lucide-react';

import { 
  fetchAllPosts, 
  fetchAllBooks, 
  fetchSiteSettings, 
  fetchMessages, 
  savePost, 
  saveBook, 
  saveMessage, 
  saveSiteSettings,
  deleteMessage
} from './lib/firebaseService';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'about' | 'journal' | 'reading' | 'contact' | 'admin'>('home');
  const [activePost, setActivePost] = useState<JournalPost | null>(null);

  // Core Data Persistence
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({});
  
  const [isLoadingBlogs, setIsLoadingBlogs] = useState(false);
  const [blogError, setBlogError] = useState<string | null>(null);

  // Notification Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Unified dynamic loading on mount
  useEffect(() => {
    async function loadData() {
      setIsLoadingBlogs(true);
      setBlogError(null);
      try {
        const [loadedPosts, loadedSettings, loadedBooks, loadedMessages] = await Promise.all([
          fetchAllPosts(),
          fetchSiteSettings(),
          fetchAllBooks(),
          fetchMessages()
        ]);
        
        setPosts(loadedPosts);
        setSiteSettings(loadedSettings);
        setBooks(loadedBooks);
        setMessages(loadedMessages);
      } catch (err: any) {
        console.error('Error loading hybrid database layer:', err);
        setBlogError('Operating in local database fallback mode. Connect Firebase in settings for cloud synchronization.');
        
        // Load local cache fallbacks
        const storedPosts = localStorage.getItem('ashvi_posts');
        setPosts(storedPosts ? JSON.parse(storedPosts) : INITIAL_POSTS);
        const storedBooks = localStorage.getItem('ashvi_books');
        setBooks(storedBooks ? JSON.parse(storedBooks) : INITIAL_BOOKS);
        const storedMessages = localStorage.getItem('ashvi_messages');
        setMessages(storedMessages ? JSON.parse(storedMessages) : []);
      } finally {
        setIsLoadingBlogs(false);
      }
    }

    // Check for explicit admin route pathing in URL
    const path = window.location.pathname;
    const hash = window.location.hash;
    const search = window.location.search;
    if (path === '/admin' || hash.includes('admin') || search.includes('admin')) {
      setCurrentTab('admin');
    }

    loadData();
  }, []);

  // Sync state helpers
  const handleAddPost = async (newPost: JournalPost) => {
    try {
      await savePost(newPost);
      const updated = [newPost, ...posts];
      setPosts(updated);
      showToast('Journal Entry Published!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Error publishing entry', 'info');
    }
  };

  const handleUpdatePost = async (updatedPost: JournalPost) => {
    try {
      await savePost(updatedPost);
      const updated = posts.map((p) => p.id === updatedPost.id ? updatedPost : p);
      setPosts(updated);
      showToast('Journal Entry Updated!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Error updating entry', 'info');
    }
  };

  const handleAddBook = async (newBook: Book) => {
    try {
      await saveBook(newBook);
      const updated = [newBook, ...books];
      setBooks(updated);
      showToast('Book Added to Bookshelf!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Error saving book', 'info');
    }
  };

  const handleSendMessage = async (newMsg: ContactMessage) => {
    try {
      await saveMessage(newMsg);
      const updated = [newMsg, ...messages];
      setMessages(updated);
      showToast('Message Sent Successfully!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Error sending message', 'info');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteMessage(id);
      const updated = messages.filter((m) => m.id !== id);
      setMessages(updated);
      showToast('Letter Deleted', 'info');
    } catch (e) {
      console.error(e);
      showToast('Error deleting message', 'info');
    }
  };

  const handleClearMessages = () => {
    setMessages([]);
    localStorage.removeItem('ashvi_messages');
    showToast('Inbox Cleared', 'info');
  };

  const showToast = (message: string, type: 'success' | 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Filter drafts from public website
  const publishedPosts = posts.filter((p) => p && p.id && !p.id.startsWith('draft-'));

  // Find the featured post (fallback to first published post if none marked isFeatured)
  const featuredPost = publishedPosts.find((p) => p.isFeatured) || publishedPosts[0];

  // Currently reading list
  const currentReads = books.filter((b) => b.status === 'reading');

  // Helper to handle reading a specific post from any page
  const handleReadPost = (post: JournalPost) => {
    setActivePost(post);
    setCurrentTab('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dynamic SEO & Page Title Handler
  useEffect(() => {
    let title = 'The Nature in Us';
    let description = 'Exploring how humans can live regeneratively, wiser, and closer to nature.';
    let image = 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80';
    let canonical = window.location.href;

    if (activePost) {
      title = activePost.seoTitle || activePost.title || title;
      description = activePost.seoDescription || activePost.excerpt || description;
      image = activePost.featuredImage || image;
    } else {
      switch (currentTab) {
        case 'about':
          title = 'About | ' + (siteSettings.aboutStoryTitle || 'Why I am seeking stillness');
          description = siteSettings.aboutStoryText?.slice(0, 160) || 'Hi, I am Ashvi. A recent graduate exploring purpose, community living, and reforestation.';
          break;
        case 'journal':
          title = 'Journal | The Nature in Us';
          description = 'A container for rants, lessons, and silent observation of the world.';
          break;
        case 'reading':
          title = 'Bookshelf | The Nature in Us';
          description = 'A curated archive of wisdom and lessons from books on ecology, simple living, and philosophy.';
          break;
        case 'contact':
          title = 'Contact & Letters | The Nature in Us';
          description = 'Send a letter, ask a question, or connect on our regenerative journey.';
          break;
        case 'admin':
          title = 'Admin Dashboard | CMS';
          description = 'Secure publishing and settings panel.';
          break;
        default:
          title = siteSettings.homepageHeroTitle?.slice(0, 50) || 'The Nature in Us';
          description = siteSettings.homepageHeroIntro?.slice(0, 160) || description;
          break;
      }
    }

    // Update Page Title
    document.title = title;

    // Helper to set meta tags
    const setMetaTag = (selector: string, attrName: string, attrVal: string, contentVal: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', contentVal);
    };

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    
    // Open Graph
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', image);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonical);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', activePost ? 'article' : 'website');

    // Twitter Cards
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');

    // Canonical link
    let link: HTMLLinkElement | null = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonical);

    // Structured Data (Schema.org JSON-LD)
    let schemaScript: HTMLScriptElement | null = document.querySelector('script[type="application/ld+json"]');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.setAttribute('type', 'application/ld+json');
      document.head.appendChild(schemaScript);
    }

    const structuredData = activePost
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          'headline': activePost.title,
          'description': activePost.excerpt,
          'image': activePost.featuredImage,
          'datePublished': activePost.date,
          'author': {
            '@type': 'Person',
            'name': activePost.author || 'Ashvi'
          }
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          'name': 'The Nature in Us',
          'url': window.location.origin,
          'description': description
        };

    schemaScript.textContent = JSON.stringify(structuredData);

  }, [activePost, currentTab, siteSettings]);

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-sage-medium/30 selection:text-sage-dark bg-earth-sand">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in bg-white border border-earth-beige shadow-lg px-4 py-3 rounded-2xl flex items-center gap-2.5 max-w-sm">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
            toast.type === 'success' ? 'bg-sage-light text-sage-dark' : 'bg-terracotta-light text-terracotta-dark'
          }`}>
            <Check size={14} />
          </div>
          <span className="font-sans text-xs font-semibold text-earth-dark">{toast.message}</span>
        </div>
      )}

      {/* Navigation Header */}
      <Header
        currentTab={currentTab === 'admin' ? 'home' : currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // If moving between tabs, close reading view by default
          if (tab !== 'journal') {
            setActivePost(null);
          }
        }}
        onBackToHome={() => {
          setActivePost(null);
          setCurrentTab('home');
        }}
      />

      {/* Main Container */}
      <main className="flex-grow max-w-6xl mx-auto px-6 py-12 md:py-16 w-full">
        {currentTab === 'home' && (
          <HomeTab
            posts={publishedPosts}
            currentReads={books}
            onReadPost={handleReadPost}
            onNavigate={(tab) => {
              setCurrentTab(tab);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            siteSettings={siteSettings}
          />
        )}

        {currentTab === 'about' && <AboutTab siteSettings={siteSettings} />}

        {currentTab === 'journal' && (
          <JournalTab
            posts={publishedPosts}
            activePost={activePost}
            setActivePost={setActivePost}
            onAddPost={handleAddPost}
            onUpdatePost={handleUpdatePost}
            blogConfig={{ source: 'local', sheetId: '' }}
            onUpdateBlogConfig={() => {}}
            isLoadingBlogs={isLoadingBlogs}
            blogError={blogError}
          />
        )}

        {currentTab === 'reading' && (
          <ReadingTab
            books={books}
            onAddBook={handleAddBook}
            siteSettings={siteSettings}
          />
        )}

        {currentTab === 'contact' && (
          <ContactTab
            messages={messages}
            onSendMessage={handleSendMessage}
            onClearMessages={handleClearMessages}
            onDeleteMessage={handleDeleteMessage}
            siteSettings={siteSettings}
          />
        )}

        {currentTab === 'admin' && (
          <AdminTab
            posts={posts}
            books={books}
            messages={messages}
            siteSettings={siteSettings}
            onUpdatePosts={(updatedPosts) => setPosts(updatedPosts)}
            onUpdateSettings={async (updatedSettings) => {
              try {
                await saveSiteSettings(updatedSettings);
                setSiteSettings(updatedSettings);
                showToast('Site settings updated successfully!', 'success');
              } catch (e) {
                console.error(e);
                showToast('Error saving settings.', 'info');
              }
            }}
            onUpdateMessages={(updatedMessages) => setMessages(updatedMessages)}
          />
        )}
      </main>

      {/* Elegant Newsletter Subscription Section */}
      {currentTab !== 'admin' && <NewsletterSignup />}

      {/* Subdued Earthy Footer */}
      <footer className="bg-earth-beige/35 border-t border-earth-beige/50 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="space-y-1">
            <h5 className="font-serif text-sm font-semibold text-earth-dark uppercase tracking-wider">THE NATURE IN US</h5>
            <p className="font-sans text-[11px] text-sage-dark/70 font-light flex items-center justify-center md:justify-start gap-1">
              <span>Made with</span>
              <Heart size={10} className="text-terracotta-medium fill-terracotta-medium" />
              <span>in harmony with the Tropical Dry Evergreen Forest © 2026.</span>
            </p>
          </div>

          <div className="flex gap-6 font-mono text-[10px] uppercase tracking-widest text-sage-dark/60 items-center justify-center">
            <span className="hover:text-earth-dark transition-colors cursor-default">Rooted</span>
            <span>•</span>
            <span className="hover:text-earth-dark transition-colors cursor-default">Reflecting</span>
            <span>•</span>
            <span className="hover:text-earth-dark transition-colors cursor-default">Reading</span>
            <span>•</span>
            <button 
              onClick={() => setCurrentTab('admin')}
              className="text-sage-dark/45 hover:text-earth-dark font-mono font-bold uppercase hover:underline cursor-pointer"
            >
              CMS Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
