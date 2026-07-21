/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Mail, User, MessageSquare, Inbox, Trash2, Check, Sparkles, AlertCircle } from 'lucide-react';
import { ContactMessage, SiteSettings } from '../types';

interface ContactTabProps {
  messages: ContactMessage[];
  onSendMessage: (message: ContactMessage) => void;
  onClearMessages: () => void;
  onDeleteMessage: (id: string) => void;
  siteSettings?: SiteSettings;
}

export default function ContactTab({ messages, onSendMessage, onClearMessages, onDeleteMessage, siteSettings = {} }: ContactTabProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [text, setText] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [activeInboxMsg, setActiveInboxMsg] = useState<ContactMessage | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !text.trim()) return;

    const newMessage: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      message: text.trim(),
      date: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }) + ', ' + new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    };

    onSendMessage(newMessage);
    setIsSent(true);

    // Reset fields after a delay
    setTimeout(() => {
      setName('');
      setEmail('');
      setText('');
      setIsSent(false);
    }, 4000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-16 pb-16">
      {/* Top Section */}
      <section className="grid md:grid-cols-12 gap-12 items-start">
        {/* Text Context */}
        <div className="md:col-span-5 space-y-6">
          <div className="space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-terracotta-dark font-medium">Correspondence</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-earth-dark tracking-tight">Letters & Inquiries</h2>
          </div>

          <div className="font-sans text-sm leading-relaxed text-sage-dark/80 space-y-4 font-light">
            {(siteSettings.contactIntro
              ? siteSettings.contactIntro.split('\n\n').map(p => p.trim()).filter(Boolean)
              : [
                  "If you feel called to share a reflection, offer a book suggestion, ask about reforestation work at Sadhana Forest, or simply start a quiet dialogue—I would be honored to read your words.",
                  "I tend to read and answer letters in the evening, during the quiet hours after the sun goes down and the dust of the day settles."
                ]
            ).map((paragraph, index) => (
              <p key={index} dangerouslySetInnerHTML={{ __html: paragraph }} />
            ))}
          </div>

          <div className="pt-5 space-y-2 border-t border-earth-beige/50">
            <p className="font-mono text-[9px] uppercase tracking-widest text-sage-dark/50 font-bold">Current Base</p>
            <p className="font-sans text-xs text-earth-dark font-medium flex items-center gap-1.5">
              <span>🏡 {siteSettings.contactPhone || "Auroville Outskirts, Tamil Nadu, India"}</span>
            </p>
          </div>

          {siteSettings.contactEmail && (
            <div className="pt-2 space-y-2">
              <p className="font-mono text-[9px] uppercase tracking-widest text-sage-dark/50 font-bold">Direct Email</p>
              <p className="font-sans text-xs text-earth-dark font-medium flex items-center gap-1.5">
                <Mail size={12} className="text-terracotta-medium" />
                <a href={`mailto:${siteSettings.contactEmail}`} className="underline hover:text-sage-dark transition-colors">{siteSettings.contactEmail}</a>
              </p>
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="md:col-span-7">
          <div className="bg-white rounded-3xl border border-earth-beige/80 p-6 sm:p-8 shadow-sm">
            <AnimatePresence mode="wait">
              {!isSent ? (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  className="space-y-5"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-widest text-sage-dark font-bold block">
                      My Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      id="contact-name"
                      className="w-full px-4 py-2.5 rounded-xl bg-earth-sand/20 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Email field */}
                  <div className="space-y-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-widest text-sage-dark font-bold block">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      id="contact-email"
                      className="w-full px-4 py-2.5 rounded-xl bg-earth-sand/20 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Message field */}
                  <div className="space-y-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-widest text-sage-dark font-bold block">
                      Your Thoughts
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Write your thoughts or questions here..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      id="contact-message"
                      className="w-full px-4 py-3 rounded-xl bg-earth-sand/20 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none resize-none transition-colors"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    id="btn-submit-contact"
                    className="w-full py-3 bg-earth-dark hover:bg-earth-dark/95 text-earth-sand font-mono text-xs font-semibold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send size={12} />
                    <span>Send Message</span>
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-center space-y-4"
                >
                  <div className="w-12 h-12 bg-sage-light text-sage-dark rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <Check size={24} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-xl font-bold text-earth-dark">Message Sent Safely</h3>
                    <p className="font-sans text-xs sm:text-sm text-sage-dark/80 font-light max-w-sm mx-auto leading-relaxed">
                      Thank you! Your thoughts have been collected. They have also been saved locally to the{' '}
                      <strong className="text-terracotta-dark font-medium">Inbox Simulator</strong> below so you can inspect how they look!
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Interactive Inbox Simulator section */}
      <section className="border-t border-earth-beige/60 pt-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-sage-dark font-medium flex items-center gap-1.5">
              <Inbox size={12} className="text-terracotta-medium" /> Local Environment Only
            </span>
            <h3 className="font-serif text-xl font-medium text-earth-dark">Ashvi's Inbox Simulator</h3>
            <p className="font-sans text-xs text-sage-dark/70 font-light">
              This panel lets you audit sent contact letters on your local machine instantly (simulating Ashvi's view).
            </p>
          </div>

          {messages.length > 0 && (
            <button
              onClick={onClearMessages}
              id="btn-clear-inbox"
              className="inline-flex items-center gap-1 text-mono text-xs text-terracotta-dark hover:underline focus:outline-none"
            >
              <Trash2 size={12} /> Clear All Letters
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-12 gap-6 items-stretch">
          {/* Messages list (5 columns on md) */}
          <div className="md:col-span-5 space-y-3 max-h-[350px] overflow-y-auto pr-2">
            {messages.length > 0 ? (
              messages.map((msg) => {
                const isActive = activeInboxMsg?.id === msg.id;
                return (
                  <div
                    key={msg.id}
                    onClick={() => setActiveInboxMsg(msg)}
                    className={`cursor-pointer p-3.5 rounded-xl border text-left transition-all duration-300 relative overflow-hidden ${
                      isActive
                        ? 'bg-white border-sage-medium shadow-sm ring-1 ring-sage-medium/10'
                        : 'bg-white/60 hover:bg-white border-earth-beige/80'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-serif text-xs font-bold text-earth-dark truncate w-32">{msg.name}</h4>
                      <span className="font-mono text-[9px] text-sage-dark/50">{msg.date}</span>
                    </div>
                    <p className="font-sans text-[11px] text-sage-dark/60 truncate mt-1">{msg.email}</p>
                    <p className="font-sans text-xs text-sage-dark/80 line-clamp-1 mt-1 font-light italic">
                      "{msg.message}"
                    </p>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteMessage(msg.id);
                        if (activeInboxMsg?.id === msg.id) {
                          setActiveInboxMsg(null);
                        }
                      }}
                      className="absolute right-3.5 bottom-3 text-sage-dark/30 hover:text-terracotta-dark opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity focus:outline-none"
                      title="Delete letter"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="py-12 bg-white/40 border border-dashed border-earth-beige rounded-xl text-center text-sage-dark/40 font-mono text-[11px] flex flex-col items-center justify-center gap-2">
                <Mail size={16} className="opacity-50" />
                <span>Inbox is empty. Submit the form above!</span>
              </div>
            )}
          </div>

          {/* Message view (7 columns on md) */}
          <div className="md:col-span-7">
            <AnimatePresence mode="wait">
              {activeInboxMsg ? (
                <motion.div
                  key={activeInboxMsg.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-white p-6 rounded-2xl border border-earth-beige flex flex-col justify-between h-full min-h-[220px]"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start border-b border-earth-beige/50 pb-3">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-earth-dark">{activeInboxMsg.name}</h4>
                        <p className="font-sans text-[11px] text-sage-dark/60">{activeInboxMsg.email}</p>
                      </div>
                      <span className="font-mono text-[9px] text-sage-dark/50">{activeInboxMsg.date}</span>
                    </div>

                    <p className="font-sans text-xs sm:text-sm text-sage-dark/95 leading-relaxed whitespace-pre-wrap font-light">
                      {activeInboxMsg.message}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-earth-beige/50 text-right">
                    <button
                      onClick={() => setActiveInboxMsg(null)}
                      className="font-mono text-[10px] text-sage-dark/60 hover:text-earth-dark focus:outline-none"
                    >
                      Close Letter View
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="bg-white/30 border border-dashed border-earth-beige rounded-2xl p-8 text-center text-sage-dark/40 font-mono text-xs flex flex-col items-center justify-center gap-2 h-full min-h-[220px]">
                  <Sparkles size={14} className="opacity-60" />
                  <span>Select a submitted letter from the list to read it.</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
}
