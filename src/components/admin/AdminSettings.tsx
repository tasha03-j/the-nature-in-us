import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Save, Server, Eye, Database, Info, RefreshCw, Key, Check, HelpCircle } from 'lucide-react';
import { SiteSettings } from '../../types';
import { getSavedFirebaseConfig, FirebaseConfig, isFirebaseConnected } from '../../lib/firebaseService';

interface AdminSettingsProps {
  settings: SiteSettings;
  onSaveSettings: (settings: SiteSettings) => Promise<void>;
}

export default function AdminSettings({ settings, onSaveSettings }: AdminSettingsProps) {
  const [activeTab, setActiveTab] = useState<'site' | 'firebase' | 'account'>('site');
  const [isSaving, setIsSaving] = useState(false);
  
  // Site settings state
  const [formData, setFormData] = useState<SiteSettings>({
    homepageHeroTitle: settings.homepageHeroTitle || '',
    homepageHeroIntro: settings.homepageHeroIntro || '',
    homepageHeroButtonText: settings.homepageHeroButtonText || '',
    homepageHeroImageUrl: settings.homepageHeroImageUrl || '',
    aboutStoryTitle: settings.aboutStoryTitle || '',
    aboutStoryText: settings.aboutStoryText || '',
    aboutInstagramUrl: settings.aboutInstagramUrl || '',
    aboutImageUrl: settings.aboutImageUrl || '',
    aboutImageQuote: settings.aboutImageQuote || '',
    readingIntro: settings.readingIntro || '',
    contactEmail: settings.contactEmail || '',
    contactIntro: settings.contactIntro || '',
    quoteText: settings.quoteText || '',
    quoteAuthor: settings.quoteAuthor || '',
  });

  // Firebase state
  const currentFbConfig = getSavedFirebaseConfig();
  const [fbConfig, setFbConfig] = useState<FirebaseConfig>({
    apiKey: currentFbConfig?.apiKey || '',
    authDomain: currentFbConfig?.authDomain || '',
    projectId: currentFbConfig?.projectId || '',
    storageBucket: currentFbConfig?.storageBucket || '',
    messagingSenderId: currentFbConfig?.messagingSenderId || '',
    appId: currentFbConfig?.appId || '',
  });

  // Local account credentials changing state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFbChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFbConfig(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveSettings(formData);
      alert('Site settings updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveFirebaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const hasKeys = Object.values(fbConfig).some((v) => typeof v === 'string' && v.trim());
    
    if (!hasKeys) {
      // Clear config completely to go back to local storage offline mode
      localStorage.removeItem('ashvi_firebase_config');
      alert('Firebase config cleared. Operating in offline Local Storage mode.');
      window.location.reload();
      return;
    }

    // Validate required fields
    if (!fbConfig.apiKey || !fbConfig.projectId) {
      alert('API Key and Project ID are required to initialize Firebase.');
      return;
    }

    localStorage.setItem('ashvi_firebase_config', JSON.stringify(fbConfig));
    alert('Firebase configuration saved successfully. Reloading the database layers...');
    window.location.reload();
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) return;
    
    // Save to local password override
    localStorage.setItem('ashvi_local_admin_password', newPassword.trim());
    setOldPassword('');
    setNewPassword('');
    alert('Local Admin Password updated successfully!');
  };

  return (
    <div className="grid lg:grid-cols-4 gap-8">
      {/* Settings Side Menu */}
      <div className="lg:col-span-1 space-y-2">
        <button
          onClick={() => setActiveTab('site')}
          className={`w-full text-left p-3.5 rounded-xl font-sans text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
            activeTab === 'site'
              ? 'bg-sage-dark text-earth-sand shadow'
              : 'bg-white hover:bg-earth-beige/20 text-sage-dark'
          }`}
        >
          <Settings size={15} />
          <span>Site Layout & Content</span>
        </button>

        <button
          onClick={() => setActiveTab('firebase')}
          className={`w-full text-left p-3.5 rounded-xl font-sans text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
            activeTab === 'firebase'
              ? 'bg-sage-dark text-earth-sand shadow'
              : 'bg-white hover:bg-earth-beige/20 text-sage-dark'
          }`}
        >
          <Database size={15} />
          <span>Cloud Database & Sync</span>
        </button>

        <button
          onClick={() => setActiveTab('account')}
          className={`w-full text-left p-3.5 rounded-xl font-sans text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
            activeTab === 'account'
              ? 'bg-sage-dark text-earth-sand shadow'
              : 'bg-white hover:bg-earth-beige/20 text-sage-dark'
          }`}
        >
          <Key size={15} />
          <span>Security & Password</span>
        </button>
      </div>

      {/* Main Settings Panel */}
      <div className="lg:col-span-3 bg-white border border-earth-beige/75 rounded-2xl p-6 shadow-sm">
        <AnimatePresence mode="wait">
          
          {/* Site settings layout */}
          {activeTab === 'site' && (
            <motion.form
              key="site-settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSaveSiteSettings}
              className="space-y-6"
            >
              <div>
                <h3 className="font-serif font-bold text-earth-dark text-base">Site Configuration</h3>
                <p className="font-sans text-[11px] text-sage-dark/60 font-light mt-0.5">Customize headlines, bio, photos, and contact info displayed on your public website.</p>
              </div>

              {/* Home hero parameters */}
              <div className="space-y-4 pt-2">
                <h4 className="font-serif font-semibold text-earth-dark text-xs uppercase tracking-wider border-b border-earth-beige/40 pb-1.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-medium" />
                  <span>Landing Page Header</span>
                </h4>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Hero Headline</label>
                    <input
                      type="text"
                      name="homepageHeroTitle"
                      value={formData.homepageHeroTitle}
                      onChange={handleInputChange}
                      placeholder="e.g. Seeking Stillness in the Dry Evergreen"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Primary Button Call-to-action</label>
                    <input
                      type="text"
                      name="homepageHeroButtonText"
                      value={formData.homepageHeroButtonText}
                      onChange={handleInputChange}
                      placeholder="e.g. Read the Journal"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Hero Intro Text</label>
                  <textarea
                    name="homepageHeroIntro"
                    value={formData.homepageHeroIntro}
                    onChange={handleInputChange}
                    rows={2}
                    placeholder="Brief intro paragraph displayed underneath hero headline..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Hero Portrait/Banner Image URL</label>
                  <input
                    type="text"
                    name="homepageHeroImageUrl"
                    value={formData.homepageHeroImageUrl}
                    onChange={handleInputChange}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                  />
                  <p className="font-sans text-[10px] text-sage-dark/50 italic">Copy this from your Media Library for direct uploads!</p>
                </div>
              </div>

              {/* Bio & About section parameters */}
              <div className="space-y-4 pt-4">
                <h4 className="font-serif font-semibold text-earth-dark text-xs uppercase tracking-wider border-b border-earth-beige/40 pb-1.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-medium" />
                  <span>About Me & Bio Tab</span>
                </h4>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">About Story Title</label>
                    <input
                      type="text"
                      name="aboutStoryTitle"
                      value={formData.aboutStoryTitle}
                      onChange={handleInputChange}
                      placeholder="e.g. Why I am seeking stillness"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">About Paragraph Text</label>
                    <textarea
                      name="aboutStoryText"
                      value={formData.aboutStoryText}
                      onChange={handleInputChange}
                      rows={5}
                      placeholder="Write your beautiful story here..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark leading-relaxed"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Bio Portrait Photo URL</label>
                      <input
                        type="text"
                        name="aboutImageUrl"
                        value={formData.aboutImageUrl}
                        onChange={handleInputChange}
                        placeholder="Image URL"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Bio Portrait Quote</label>
                      <input
                        type="text"
                        name="aboutImageQuote"
                        value={formData.aboutImageQuote}
                        onChange={handleInputChange}
                        placeholder="Caption/Quote underneath bio photo"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Instagram URL Link</label>
                    <input
                      type="text"
                      name="aboutInstagramUrl"
                      value={formData.aboutInstagramUrl}
                      onChange={handleInputChange}
                      placeholder="e.g. https://instagram.com/user"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                    />
                  </div>
                </div>
              </div>

              {/* Reading & Contact params */}
              <div className="space-y-4 pt-4">
                <h4 className="font-serif font-semibold text-earth-dark text-xs uppercase tracking-wider border-b border-earth-beige/40 pb-1.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-medium" />
                  <span>Other Tab Settings</span>
                </h4>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Bookshelf Intro Text</label>
                    <input
                      type="text"
                      name="readingIntro"
                      value={formData.readingIntro}
                      onChange={handleInputChange}
                      placeholder="Intro paragraph displayed on bookshelf tab..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Contact Email address</label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleInputChange}
                        placeholder="yourname@domain.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Contact Form Intro Text</label>
                      <input
                        type="text"
                        name="contactIntro"
                        value={formData.contactIntro}
                        onChange={handleInputChange}
                        placeholder="E.g. Send a handwritten envelope..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Earthy Quote Text</label>
                      <input
                        type="text"
                        name="quoteText"
                        value={formData.quoteText || ''}
                        onChange={handleInputChange}
                        placeholder="A quote that defines your living ethos..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Quote Author Name</label>
                      <input
                        type="text"
                        name="quoteAuthor"
                        value={formData.quoteAuthor || ''}
                        onChange={handleInputChange}
                        placeholder="Author name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-earth-beige/50">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  <span>Save All Changes</span>
                </button>
              </div>
            </motion.form>
          )}

          {/* Cloud Database Integration Tab */}
          {activeTab === 'firebase' && (
            <motion.form
              key="firebase-settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSaveFirebaseConfig}
              className="space-y-6"
            >
              <div className="flex items-start gap-3 justify-between">
                <div>
                  <h3 className="font-serif font-bold text-earth-dark text-base flex items-center gap-1.5">
                    <Server size={17} className="text-emerald-600" />
                    <span>Firebase Cloud Integration</span>
                  </h3>
                  <p className="font-sans text-[11px] text-sage-dark/60 font-light mt-0.5">
                    Connect your own 100% Free Google Firebase instance to enable secure multi-device synchronization.
                  </p>
                </div>
                
                <div className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/50 text-[10px] font-mono text-emerald-800 font-semibold">
                  <Check size={10} />
                  <span>{isFirebaseConnected() ? 'CONNECTED' : 'LOCAL OFFLINE'}</span>
                </div>
              </div>

              {/* Informative Tip Box */}
              <div className="p-4 bg-earth-beige/10 rounded-2xl border border-earth-beige/35 font-sans text-xs text-sage-dark/80 font-light space-y-2 leading-relaxed">
                <p>By connecting Firebase, you enable true real-time cloud data. To set up for free in 3 minutes:</p>
                <ol className="list-decimal list-inside space-y-1.5 pl-1 pt-1 font-sans text-sage-dark/95 text-[11px] sm:text-xs">
                  <li>Create a free project at <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="underline font-semibold text-terracotta-dark">firebase.google.com</a>.</li>
                  <li>In Project Settings, add a new **Web App** and copy the <code>firebaseConfig</code> object.</li>
                  <li>Enable **Cloud Firestore** and **Authentication** (Email/Password provider) in your Firebase console.</li>
                  <li>Paste the config keys below and save. The site will instantly sync with your database securely!</li>
                </ol>
              </div>

              {/* Fields */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">API Key</label>
                  <input
                    type="text"
                    name="apiKey"
                    value={fbConfig.apiKey}
                    onChange={handleFbChange}
                    placeholder="AIzaSy..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:outline-none text-xs sm:text-sm font-mono text-earth-dark"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Auth Domain</label>
                  <input
                    type="text"
                    name="authDomain"
                    value={fbConfig.authDomain}
                    onChange={handleFbChange}
                    placeholder="my-project.firebaseapp.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:outline-none text-xs sm:text-sm font-mono text-earth-dark"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Project ID</label>
                  <input
                    type="text"
                    name="projectId"
                    value={fbConfig.projectId}
                    onChange={handleFbChange}
                    placeholder="my-project-id"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:outline-none text-xs sm:text-sm font-mono text-earth-dark"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Storage Bucket</label>
                  <input
                    type="text"
                    name="storageBucket"
                    value={fbConfig.storageBucket}
                    onChange={handleFbChange}
                    placeholder="my-project.appspot.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:outline-none text-xs sm:text-sm font-mono text-earth-dark"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Messaging Sender ID</label>
                  <input
                    type="text"
                    name="messagingSenderId"
                    value={fbConfig.messagingSenderId}
                    onChange={handleFbChange}
                    placeholder="1234567890"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:outline-none text-xs sm:text-sm font-mono text-earth-dark"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">App ID</label>
                  <input
                    type="text"
                    name="appId"
                    value={fbConfig.appId}
                    onChange={handleFbChange}
                    placeholder="1:12345:web:abcde"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:outline-none text-xs sm:text-sm font-mono text-earth-dark"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-earth-beige/50">
                <p className="font-sans text-[10px] text-sage-dark/50 leading-normal max-w-[300px]">
                  Leave fields blank and click save to completely disconnect cloud mode and revert to local database.
                </p>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Save size={14} />
                  <span>Connect Cloud Sync</span>
                </button>
              </div>
            </motion.form>
          )}

          {/* Account Security Settings (Change passwords) */}
          {activeTab === 'account' && (
            <motion.form
              key="account-settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handlePasswordChange}
              className="space-y-6"
            >
              <div>
                <h3 className="font-serif font-bold text-earth-dark text-base">Security Settings</h3>
                <p className="font-sans text-[11px] text-sage-dark/60 font-light mt-0.5">Maintain credentials to protect your CMS and public dashboard.</p>
              </div>

              <div className="p-4 bg-terracotta-light/20 rounded-2xl border border-terracotta-medium/10 text-sage-dark/90 text-xs font-sans font-light">
                {isFirebaseConnected() ? (
                  <p>
                    <strong>Cloud Authentication Enabled:</strong> Password modifications are handled securely directly via your Firebase Auth project. Click save to update your active password.
                  </p>
                ) : (
                  <p>
                    <strong>Offline Simulation Mode Active:</strong> This updates the offline password saved on your local device. The default is <code>admin123</code>.
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">New CMS Admin Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-earth-beige/50">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Save size={14} />
                  <span>Update Password</span>
                </button>
              </div>
            </motion.form>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
