import React from 'react';
import { motion } from 'motion/react';
import { FileText, BookOpen, Mail, PenTool, Eye, Settings, FilePlus, Sparkles, MessageSquare } from 'lucide-react';
import { JournalPost, Book, ContactMessage } from '../../types';

interface AdminDashboardProps {
  posts: JournalPost[];
  books: Book[];
  messages: ContactMessage[];
  onNavigateTab: (tab: string) => void;
  onPreviewPost: (post: JournalPost) => void;
}

export default function AdminDashboard({ posts, books, messages, onNavigateTab, onPreviewPost }: AdminDashboardProps) {
  const publishedPosts = posts.filter(p => !p.id.startsWith('draft-'));
  const draftPosts = posts.filter(p => p.id.startsWith('draft-'));
  
  // Calculate total words in published entries
  const totalWords = publishedPosts.reduce((acc, post) => {
    return acc + post.content.split(/\s+/).filter(Boolean).length;
  }, 0);

  const featuredPost = posts.find(p => p.isFeatured);

  return (
    <div className="space-y-8">
      {/* Editorial Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-earth-dark">Welcome back, Ashvi</h2>
          <p className="font-sans text-xs text-sage-dark/60 font-light mt-0.5">
            Your regenerative living logs and quiet observations are safe here.
          </p>
        </div>
        
        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('editor')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer shadow-sm"
          >
            <FilePlus size={13} />
            <span>New Article</span>
          </button>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-earth-beige hover:border-sage-medium/30 rounded-xl text-sage-dark font-sans text-xs font-semibold transition-all duration-300 cursor-pointer shadow-sm"
          >
            <Eye size={13} />
            <span>Visit Site</span>
          </a>
        </div>
      </div>

      {/* Numerical Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-earth-beige/70 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-sage-light text-sage-dark flex items-center justify-center shrink-0">
            <FileText size={18} />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-sage-dark/60 font-medium">Published</span>
            <span className="font-serif text-xl font-bold text-earth-dark block mt-0.5">{publishedPosts.length}</span>
          </div>
        </div>

        <div className="bg-white border border-earth-beige/70 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-earth-beige/25 text-sage-dark/80 flex items-center justify-center shrink-0">
            <PenTool size={18} />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-sage-dark/60 font-medium">Drafts</span>
            <span className="font-serif text-xl font-bold text-earth-dark block mt-0.5">{draftPosts.length}</span>
          </div>
        </div>

        <div className="bg-white border border-earth-beige/70 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-terracotta-light text-terracotta-dark flex items-center justify-center shrink-0">
            <BookOpen size={18} />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-sage-dark/60 font-medium">Bookshelf</span>
            <span className="font-serif text-xl font-bold text-earth-dark block mt-0.5">{books.length}</span>
          </div>
        </div>

        <div className="bg-white border border-earth-beige/70 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
            <Mail size={18} />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-sage-dark/60 font-medium">Letters</span>
            <span className="font-serif text-xl font-bold text-earth-dark block mt-0.5">{messages.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Side: Recent Activities / Blog List Summary */}
        <div className="lg:col-span-2 bg-white border border-earth-beige/70 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-earth-beige/40">
            <h3 className="font-serif font-bold text-earth-dark text-base flex items-center gap-1.5">
              <Sparkles size={16} className="text-terracotta-medium" />
              <span>Latest Editorial Activity</span>
            </h3>
            <button
              onClick={() => onNavigateTab('articles')}
              className="font-sans text-xs text-sage-dark/80 hover:text-terracotta-dark underline cursor-pointer font-medium"
            >
              See All Articles
            </button>
          </div>

          <div className="divide-y divide-earth-beige/30">
            {posts.slice(0, 4).map((post) => (
              <div key={post.id} className="py-3.5 flex items-start justify-between gap-4 hover:bg-earth-beige/5 rounded-xl px-2 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-medium text-earth-dark text-sm hover:text-terracotta-dark cursor-pointer line-clamp-1" onClick={() => onPreviewPost(post)}>
                      {post.title}
                    </span>
                    {post.isFeatured && (
                      <span className="font-mono text-[9px] font-bold uppercase tracking-wider bg-terracotta-light text-terracotta-dark px-1.5 py-0.5 rounded-full">
                        Featured
                      </span>
                    )}
                    {post.id.startsWith('draft-') && (
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-wider bg-earth-beige text-sage-dark px-1.5 py-0.5 rounded-full">
                        Draft
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[10px] text-sage-dark/60">
                    <span>{post.category}</span>
                    <span>•</span>
                    <span>{post.date}</span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => onPreviewPost(post)}
                    className="p-1.5 hover:bg-earth-beige/40 text-sage-dark/70 hover:text-earth-dark rounded-lg transition-colors cursor-pointer"
                    title="Read Post"
                  >
                    <Eye size={13} />
                  </button>
                </div>
              </div>
            ))}

            {posts.length === 0 && (
              <div className="py-8 text-center text-sage-dark/40 font-sans text-xs">
                No articles published yet. Click "New Article" to write your first log!
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Letters & Settings Quick View */}
        <div className="space-y-6">
          
          {/* Letters Inbox Box */}
          <div className="bg-white border border-earth-beige/70 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-earth-beige/40">
              <h3 className="font-serif font-bold text-earth-dark text-sm flex items-center gap-1.5">
                <MessageSquare size={15} className="text-sage-medium" />
                <span>Inbox Letters</span>
              </h3>
              <button
                onClick={() => onNavigateTab('messages')}
                className="font-sans text-[10px] text-sage-dark hover:text-terracotta-dark underline font-semibold cursor-pointer"
              >
                Go to Inbox
              </button>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {messages.slice(0, 3).map((msg) => (
                <div key={msg.id} className="p-3 bg-earth-beige/10 hover:bg-earth-beige/25 rounded-xl border border-earth-beige/30 space-y-1 transition-all">
                  <div className="flex items-center justify-between text-[10px] font-mono text-sage-dark/70">
                    <span className="font-bold truncate max-w-[120px]">{msg.name}</span>
                    <span>{msg.date.split(',')[0]}</span>
                  </div>
                  <p className="font-sans text-xs text-earth-dark line-clamp-2 font-light leading-relaxed">
                    "{msg.message}"
                  </p>
                </div>
              ))}

              {messages.length === 0 && (
                <div className="py-6 text-center text-sage-dark/40 font-sans text-xs font-light">
                  No letters received yet. Write some on the contact form!
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics & Tips */}
          <div className="p-5 bg-sage-light/40 border border-sage-medium/20 rounded-2xl space-y-3.5">
            <h4 className="font-serif font-bold text-sage-dark text-xs uppercase tracking-wider">Writing Insights</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center font-sans text-xs text-sage-dark/95">
                <span className="font-light">Total Written Words:</span>
                <span className="font-bold font-mono">{totalWords.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center font-sans text-xs text-sage-dark/95">
                <span className="font-light">Average Read Duration:</span>
                <span className="font-bold font-mono">
                  {publishedPosts.length > 0 
                    ? `${Math.round(publishedPosts.reduce((acc, p) => acc + parseInt(p.readTime || '3'), 0) / publishedPosts.length)} min` 
                    : '0 min'}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-sage-medium/15">
              <p className="font-sans text-[10px] text-sage-dark/70 leading-relaxed font-light italic">
                Tip: Use inline elements like <code>[image:URL|Caption]</code> or <code>[youtube:VIDEO_ID]</code> to enrich your articles instantly inside your text paragraphs.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
