/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Calendar, Clock, Tag, Plus, ArrowLeft, ArrowRight, Send, Sparkles, PenTool, Database, Cloud, FileSpreadsheet, Server, Settings, AlertCircle, RefreshCw, Check, BookOpen, Rss } from 'lucide-react';
import { JournalPost } from '../types';
import { BlogConfig, BlogSourceType } from '../lib/blogService';

interface JournalTabProps {
  posts: JournalPost[];
  activePost: JournalPost | null;
  setActivePost: (post: JournalPost | null) => void;
  onAddPost: (post: JournalPost) => void;
  onUpdatePost: (post: JournalPost) => void;
  blogConfig: BlogConfig;
  onUpdateBlogConfig: (config: BlogConfig) => void;
  isLoadingBlogs: boolean;
  blogError: string | null;
}

export default function JournalTab({ 
  posts, 
  activePost, 
  setActivePost, 
  onAddPost, 
  onUpdatePost,
  blogConfig,
  onUpdateBlogConfig,
  isLoadingBlogs,
  blogError
}: JournalTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTag, setSelectedTag] = useState('');
  const [isWriting, setIsWriting] = useState(false);
  const [editingPost, setEditingPost] = useState<JournalPost | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll tracker effect for active reading progress bar
  React.useEffect(() => {
    if (!activePost) {
      setScrollProgress(0);
      return;
    }

    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      } else {
        setScrollProgress(0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    // Trigger once initially
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePost]);

  // Cloud Sync Settings Modal State
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configSource, setConfigSource] = useState<BlogSourceType>(blogConfig.source);
  const [configSheetId, setConfigSheetId] = useState(blogConfig.sheetId);

  // New Post Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Reflections');
  const [newExcerpt, setNewExcerpt] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTagsString, setNewTagsString] = useState('');
  const [newCoverPreset, setNewCoverPreset] = useState('/src/assets/images/nature_hero_1784533307425.jpg');
  const [newCoverUrl, setNewCoverUrl] = useState('');

  const categories = ['All', 'Ecology', 'Community', 'Health', 'Psychology', 'Nutrition', 'Culture', 'Books', 'Travel', 'Reflections', 'Field Notes'];
  
  const coverPresets = [
    { name: 'Pine Forest (Hero)', url: '/src/assets/images/nature_hero_1784533307425.jpg' },
    { name: 'Seedling Sprout', url: '/src/assets/images/organic_growth_1784533321116.jpg' },
    { name: 'Warm Meadow', url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600' },
    { name: 'Forest Path', url: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&q=80&w=600' },
    { name: 'Zen Stones', url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=600' }
  ];

  // Filtering posts based on search, category and tag
  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesTag = !selectedTag || post.tags.includes(selectedTag);

    return matchesSearch && matchesCategory && matchesTag;
  });

  const currentPostIndex = activePost ? posts.findIndex(p => p.id === activePost.id) : -1;
  const prevPost = currentPostIndex > 0 ? posts[currentPostIndex - 1] : null;
  const nextPost = currentPostIndex !== -1 && currentPostIndex < posts.length - 1 ? posts[currentPostIndex + 1] : null;

  const escapeXml = (unsafe: string) => {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  };

  const downloadRSSFeed = () => {
    const rssItems = posts.map(post => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${window.location.origin}/?post=${post.slug}</link>
      <guid>${window.location.origin}/?post=${post.slug}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <category>${escapeXml(post.category)}</category>
    </item>`).join('');

    const rssXml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>The Nature in Us</title>
  <link>${window.location.origin}</link>
  <description>A Regenerative Living Log - Exploring how humans can live regeneratively, wiser, and closer to nature.</description>
  <language>en-us</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <atom:link href="${window.location.origin}/rss.xml" rel="self" type="application/rss+xml" />
  ${rssItems}
</channel>
</rss>`;

    const blob = new Blob([rssXml.trim()], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rss.xml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const parsedTags = newTagsString
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    // Calculate approximate read time
    const words = newContent.split(/\s+/).length;
    const wpm = 200; // average words per minute
    const readTimeMinutes = Math.max(1, Math.round(words / wpm));
    const finalReadTime = `${readTimeMinutes} min read`;

    const finalCover = newCoverUrl.trim() || newCoverPreset;

    const formattedDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (editingPost) {
      const updatedPost: JournalPost = {
        ...editingPost,
        title: newTitle,
        slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        excerpt: newExcerpt || (newContent.slice(0, 150) + '...'),
        content: newContent,
        category: newCategory,
        readTime: finalReadTime,
        featuredImage: finalCover,
        tags: parsedTags.length > 0 ? parsedTags : ['Self-Reflection']
      };
      onUpdatePost(updatedPost);
      setActivePost(updatedPost);
      setEditingPost(null);
    } else {
      const newPost: JournalPost = {
        id: `custom-${Date.now()}`,
        title: newTitle,
        slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        excerpt: newExcerpt || (newContent.slice(0, 150) + '...'),
        content: newContent,
        date: formattedDate,
        category: newCategory,
        readTime: finalReadTime,
        featuredImage: finalCover,
        tags: parsedTags.length > 0 ? parsedTags : ['Self-Reflection']
      };
      onAddPost(newPost);
      setActivePost(newPost); // Immediately open and read!
    }
    
    setIsWriting(false);

    // Reset Form
    setNewTitle('');
    setNewCategory('Reflections');
    setNewExcerpt('');
    setNewContent('');
    setNewTagsString('');
    setNewCoverUrl('');
  };

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <AnimatePresence mode="wait">
        {activePost ? (
          /* ================= IMMERSIVE READER VIEW ================= */
          <motion.article
            key="reader"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto space-y-8"
          >
            {/* Reading progress bar */}
            <div 
              className="fixed top-0 left-0 right-0 h-1 bg-earth-beige/20 z-50 pointer-events-none"
              style={{ width: '100%' }}
            >
              <div 
                className="h-full bg-terracotta-medium transition-all duration-75 ease-out"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>

            {/* Navigation and Edit buttons */}
            <div className="flex justify-between items-center pb-2">
              <button
                onClick={() => {
                  setActivePost(null);
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                id="reader-back"
                className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sage-dark hover:text-earth-dark transition-colors focus:outline-none cursor-pointer"
              >
                <ArrowLeft size={14} className="transform group-hover:-translate-x-1 transition-transform" />
                <span>Back to Journal</span>
              </button>

              <button
                onClick={() => {
                  setEditingPost(activePost);
                  setNewTitle(activePost.title);
                  setNewCategory(activePost.category);
                  setNewExcerpt(activePost.excerpt);
                  setNewContent(activePost.content);
                  setNewTagsString(activePost.tags.join(', '));
                  setNewCoverUrl('');
                  if (coverPresets.some(preset => preset.url === activePost.featuredImage)) {
                    setNewCoverPreset(activePost.featuredImage);
                  } else {
                    setNewCoverUrl(activePost.featuredImage);
                  }
                  setIsWriting(true);
                }}
                id="reader-edit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-earth-beige hover:border-sage-medium/30 rounded-xl font-sans text-xs font-medium text-sage-dark hover:text-earth-dark transition-colors focus:outline-none cursor-pointer"
              >
                <PenTool size={12} className="text-terracotta-medium" />
                <span>Edit Entry</span>
              </button>
            </div>

            {/* Post Header */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-sage-dark/70">
                <span className="px-2.5 py-0.5 rounded-full bg-sage-light text-sage-dark">
                  {activePost.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} /> {activePost.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {activePost.readTime}
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-earth-dark leading-[1.15]">
                {activePost.title}
              </h2>

              <p className="font-sans text-base sm:text-lg italic text-sage-dark/80 leading-relaxed pl-4 border-l-2 border-terracotta-medium font-light">
                {activePost.excerpt}
              </p>
            </div>

            {/* Framed Featured Image */}
            <div className="rounded-2xl overflow-hidden border border-earth-beige/60 shadow-sm max-h-[400px]">
              <img
                src={activePost.featuredImage}
                alt={activePost.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover max-h-[400px]"
              />
            </div>

            {/* Immersive Text Body */}
            <div className="font-sans text-base sm:text-lg text-earth-dark/95 leading-relaxed space-y-6 font-light max-w-2xl mx-auto prose pt-4">
              {(() => {
                const contentParagraphs = activePost.content.split('\n\n');
                const footnotesList: { id: string; text: string }[] = [];
                
                // Parse out footnotes and filter them from main body flow
                const bodyParagraphs = contentParagraphs.filter((paragraph) => {
                  const trimmed = paragraph.trim();
                  if (trimmed.startsWith('[footnote:') && trimmed.endsWith(']')) {
                    const raw = trimmed.replace('[footnote:', '').replace(']', '').trim();
                    const [fnId, fnText] = raw.split('|');
                    if (fnId && fnText) {
                      footnotesList.push({ id: fnId.trim(), text: fnText.trim() });
                    }
                    return false;
                  }
                  if (trimmed.startsWith('[^') && trimmed.includes(']:')) {
                    const colonIndex = trimmed.indexOf(']:');
                    const fnId = trimmed.slice(2, colonIndex).trim();
                    const fnText = trimmed.slice(colonIndex + 2).trim();
                    if (fnId && fnText) {
                      footnotesList.push({ id: fnId, text: fnText });
                    }
                    return false;
                  }
                  return true;
                });

                return (
                  <>
                    {bodyParagraphs.map((paragraph, index) => {
                      const trimmed = paragraph.trim();
                      if (!trimmed) return null;

                      // Support YouTube video embeds: [youtube:VIDEO_ID]
                      if (trimmed.startsWith('[youtube:') && trimmed.endsWith(']')) {
                        const videoId = trimmed.replace('[youtube:', '').replace(']', '').trim();
                        return (
                          <div key={index} className="my-8 aspect-video rounded-2xl overflow-hidden border border-earth-beige/60 shadow-sm bg-black">
                            <iframe
                              src={`https://www.youtube.com/embed/${videoId}`}
                              title="YouTube video player"
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="w-full h-full"
                            />
                          </div>
                        );
                      }

                      // Support Inline Images: [image:URL] or [image:URL|Caption]
                      if (trimmed.startsWith('[image:') && trimmed.endsWith(']')) {
                        const content = trimmed.replace('[image:', '').replace(']', '').trim();
                        const [imgUrl, caption] = content.split('|');
                        return (
                          <div key={index} className="my-8 space-y-2 text-center bg-earth-beige/10 p-3 rounded-2xl border border-earth-beige/40">
                            <img 
                              src={imgUrl.trim()} 
                              alt={caption || "Journal illustration"} 
                              className="w-full h-auto rounded-xl max-h-[500px] object-cover mx-auto" 
                              referrerPolicy="no-referrer" 
                            />
                            {caption && (
                              <p className="font-sans text-xs text-sage-dark/70 font-light italic">{caption.trim()}</p>
                            )}
                          </div>
                        );
                      }

                      // Support premium Pullquotes: [pullquote:quote text|author]
                      if (trimmed.startsWith('[pullquote:') && trimmed.endsWith(']')) {
                        const content = trimmed.replace('[pullquote:', '').replace(']', '').trim();
                        const [quote, author] = content.split('|');
                        return (
                          <div key={index} className="my-10 text-center max-w-xl mx-auto space-y-3 py-6 border-y border-earth-beige/50">
                            <p className="font-serif italic text-xl sm:text-2xl text-terracotta-dark leading-relaxed">
                              "{quote.trim()}"
                            </p>
                            {author && (
                              <p className="font-mono text-[10px] uppercase tracking-widest text-sage-dark/60">— {author.trim()}</p>
                            )}
                          </div>
                        );
                      }

                      // Support blockquotes starting with >
                      if (trimmed.startsWith('> ')) {
                        return (
                          <blockquote key={index} className="border-l-4 border-terracotta-medium pl-4 py-1.5 my-6 font-serif italic text-sage-dark text-lg sm:text-xl">
                            {trimmed.replace(/^>\s+/, '')}
                          </blockquote>
                        );
                      }

                      // Support basic headings if we start a line with ### or ##
                      if (trimmed.startsWith('### ')) {
                        return (
                          <h4 key={index} className="font-serif text-xl sm:text-2xl font-bold text-earth-dark pt-4">
                            {trimmed.replace('### ', '')}
                          </h4>
                        );
                      }
                      if (trimmed.startsWith('## ')) {
                        return (
                          <h3 key={index} className="font-serif text-2xl sm:text-3xl font-bold text-earth-dark pt-6">
                            {trimmed.replace('## ', '')}
                          </h3>
                        );
                      }

                      // Support unordered lists starting with - or *
                      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                        return (
                          <ul key={index} className="list-disc list-inside space-y-2 pl-4 my-4 font-sans text-base sm:text-lg">
                            {trimmed.split('\n').map((li, liIdx) => (
                              <li key={liIdx} className="pl-1">
                                {li.replace(/^[\-\*]\s+/, '')}
                              </li>
                            ))}
                          </ul>
                        );
                      }

                      // Standard paragraph with inline footnote parser
                      let text = trimmed;
                      const fnMarkerRegex = /\[\^(.*?)\]|\[fn:(.*?)\]/g;
                      const elements: React.ReactNode[] = [];
                      let lastIndex = 0;
                      let match;
                      
                      while ((match = fnMarkerRegex.exec(text)) !== null) {
                        const matchIndex = match.index;
                        const fnId = match[1] || match[2];
                        
                        if (matchIndex > lastIndex) {
                          elements.push(text.slice(lastIndex, matchIndex));
                        }
                        
                        elements.push(
                          <sup key={matchIndex} className="text-terracotta-dark font-mono font-bold text-[10px] hover:underline cursor-pointer px-0.5">
                            [{fnId}]
                          </sup>
                        );
                        
                        lastIndex = fnMarkerRegex.lastIndex;
                      }
                      
                      if (lastIndex < text.length) {
                        elements.push(text.slice(lastIndex));
                      }

                      return <p key={index}>{elements.length > 0 ? elements : text}</p>;
                    })}

                    {/* Premium Footnotes section */}
                    {footnotesList.length > 0 && (
                      <div className="mt-12 pt-8 border-t border-earth-beige/50 space-y-4">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-sage-dark/60 font-semibold block">Footnotes & Observations</span>
                        <div className="space-y-2.5">
                          {footnotesList.map((fn) => (
                            <div key={fn.id} className="text-xs font-sans text-sage-dark/85 leading-relaxed flex items-start gap-2">
                              <span className="font-mono text-[9px] font-bold text-terracotta-dark bg-terracotta-light/30 px-1.5 py-0.5 rounded shrink-0">
                                {fn.id}
                              </span>
                              <span className="font-light">{fn.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-8 border-t border-earth-beige max-w-2xl mx-auto">
              {activePost.tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    setSelectedTag(tag);
                    setActivePost(null);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-earth-beige/40 text-sage-dark hover:bg-sage-light hover:text-earth-dark transition-colors rounded-lg font-mono text-xs focus:outline-none"
                >
                  <Tag size={10} />
                  <span>{tag}</span>
                </button>
              ))}
            </div>

            {/* Related Articles */}
            {posts.filter(p => p.id !== activePost.id && (p.category === activePost.category || p.tags.some(t => activePost.tags.includes(t)))).length > 0 && (
              <div className="pt-10 mt-10 border-t border-earth-beige/50 max-w-2xl mx-auto space-y-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sage-dark/60 font-semibold block text-center">Related Essays</span>
                <div className="grid sm:grid-cols-2 gap-6">
                  {posts
                    .filter(p => p.id !== activePost.id && (p.category === activePost.category || p.tags.some(t => activePost.tags.includes(t))))
                    .slice(0, 2)
                    .map(post => (
                      <div 
                        key={post.id}
                        onClick={() => {
                          setActivePost(post);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="group cursor-pointer bg-white p-5 rounded-2xl border border-earth-beige/70 hover:border-sage-medium/35 shadow-xs hover:shadow-sm transition-all duration-300 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <span className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60">{post.category}</span>
                          <h5 className="font-serif text-sm font-semibold text-earth-dark group-hover:text-sage-dark transition-colors duration-300 line-clamp-1 leading-snug">{post.title}</h5>
                          <p className="font-sans text-xs text-sage-dark/75 font-light line-clamp-2 leading-relaxed">{post.excerpt}</p>
                        </div>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-terracotta-dark font-bold mt-4 group-hover:underline inline-flex items-center gap-1">
                          Read essay <ArrowRight size={10} />
                        </span>
                      </div>
                    ))
                  }
                </div>
              </div>
            )}

            {/* Previous / Next Navigation */}
            <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto pt-10 border-t border-earth-beige/60">
              {prevPost ? (
                <button
                  onClick={() => {
                    setActivePost(prevPost);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="text-left p-4 rounded-xl border border-earth-beige hover:border-sage-medium/30 bg-earth-beige/10 hover:bg-white transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  <span className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60">← Previous Entry</span>
                  <span className="font-serif font-medium text-sm text-earth-dark line-clamp-1 mt-1">{prevPost.title}</span>
                </button>
              ) : <div />}

              {nextPost ? (
                <button
                  onClick={() => {
                    setActivePost(nextPost);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="text-right p-4 rounded-xl border border-earth-beige hover:border-sage-medium/30 bg-earth-beige/10 hover:bg-white transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  <span className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60">Next Entry →</span>
                  <span className="font-serif font-medium text-sm text-earth-dark line-clamp-1 mt-1">{nextPost.title}</span>
                </button>
              ) : <div />}
            </div>

            {/* Recommended/Footer Section */}
            <div className="pt-12 mt-12 border-t border-earth-beige/60 max-w-2xl mx-auto text-center space-y-4">
              <PenTool size={20} className="mx-auto text-sage-medium" />
              <p className="font-serif italic text-sm text-sage-dark">
                Thank you for thinking alongside me. Feel free to reach out with your observations.
              </p>
              <button
                onClick={() => {
                  setActivePost(null);
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                className="font-mono text-xs uppercase tracking-widest text-terracotta-dark hover:underline"
              >
                Return to Journal List
              </button>
            </div>
          </motion.article>
        ) : (
          /* ================= MAIN MAGAZINE VIEW ================= */
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-12"
          >
            {/* Connection Error Banner */}
            {blogError && (
              <div className="bg-terracotta-light/40 border border-terracotta-medium/30 rounded-2xl p-4 flex gap-3 text-terracotta-dark">
                <AlertCircle className="shrink-0 mt-0.5" size={18} />
                <div className="space-y-1 text-xs sm:text-sm">
                  <h4 className="font-serif font-bold text-earth-dark">Database Connection Error</h4>
                  <p className="font-sans font-light leading-relaxed text-sage-dark/90">
                    {blogError}
                  </p>
                  <button
                    onClick={() => {
                      setConfigSource(blogConfig.source);
                      setConfigSheetId(blogConfig.sheetId);
                      setShowConfigModal(true);
                    }}
                    className="font-mono text-xs font-semibold underline text-terracotta-dark hover:text-earth-dark transition-colors focus:outline-none cursor-pointer mt-1 block"
                  >
                    Configure Connection Settings →
                  </button>
                </div>
              </div>
            )}

            {/* Top Bar with Description and Actions */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-earth-beige pb-8">
              <div className="max-w-xl space-y-3">
                <span className="font-mono text-xs uppercase tracking-widest text-sage-dark font-medium">Reflections</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-earth-dark">The Journal</h2>
                <p className="font-sans text-sm text-sage-dark/80 font-light leading-relaxed">
                  A collection of honest observations, field notes from forest living, lessons from books, and philosophical experiments in slow, meaningful living.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 items-center">
                {/* Connection Status Badge & Button */}
                <button
                  onClick={() => {
                    setConfigSource(blogConfig.source);
                    setConfigSheetId(blogConfig.sheetId);
                    setShowConfigModal(true);
                  }}
                  id="btn-db-config"
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-sans text-xs sm:text-sm font-medium transition-all duration-300 shadow-sm cursor-pointer ${
                    blogConfig.source === 'local'
                      ? 'bg-white border-earth-beige/80 text-sage-dark hover:border-sage-medium/30'
                      : 'bg-sage-light/30 border-sage-medium/20 text-sage-dark hover:bg-sage-light/55'
                  }`}
                >
                  {isLoadingBlogs ? (
                    <RefreshCw size={14} className="animate-spin text-sage-dark" />
                  ) : blogConfig.source === 'sheet' ? (
                    <FileSpreadsheet size={14} className="text-sage-dark" />
                  ) : (
                    <Database size={14} className="text-sage-dark" />
                  )}
                  <span>
                    {isLoadingBlogs 
                      ? 'Connecting...' 
                      : blogConfig.source === 'sheet' 
                        ? 'Google Sheets Mode' 
                        : 'Local Storage Mode'}
                  </span>
                  <Settings size={13} className="text-sage-dark/50 ml-1" />
                </button>

                <button
                  onClick={downloadRSSFeed}
                  title="Subscribe or Export XML RSS Feed"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-white border border-earth-beige/80 hover:border-terracotta-medium/30 rounded-xl text-sage-dark hover:text-terracotta-dark transition-all duration-300 font-sans text-xs sm:text-sm font-medium shadow-sm cursor-pointer"
                >
                  <Rss size={14} className="text-terracotta-medium" />
                  <span>RSS Feed</span>
                </button>

                <button
                  onClick={() => setIsWriting(true)}
                  id="btn-write-journal"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-300 cursor-pointer shadow-sm animate-pulse-subtle"
                >
                  <Plus size={16} />
                  <span>Write New Entry</span>
                </button>
              </div>
            </div>

            {/* Filters and Search Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Category selector */}
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedTag('');
                    }}
                    id={`filter-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                    className={`px-3 py-1.5 rounded-full font-sans text-xs tracking-wide font-medium transition-colors focus:outline-none cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-sage-dark text-earth-sand'
                        : 'bg-white hover:bg-earth-beige/50 text-sage-dark border border-earth-beige'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="relative w-full md:w-72">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  placeholder="Search thoughts, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  id="journal-search"
                  className="w-full pl-10 pr-10 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none placeholder:text-sage-dark/40"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40 hover:text-earth-dark"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Active filters summary */}
            {(selectedTag || searchQuery || selectedCategory !== 'All') && (
              <div className="flex flex-wrap items-center gap-2 bg-earth-beige/20 border border-earth-beige/50 p-3 rounded-xl">
                <span className="font-mono text-[10px] uppercase tracking-wider text-sage-dark/60">Active Filters:</span>
                
                {selectedCategory !== 'All' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-earth-beige font-sans text-xs text-earth-dark">
                    Category: {selectedCategory}
                    <button onClick={() => setSelectedCategory('All')} className="text-sage-dark/60 hover:text-earth-dark">
                      <X size={10} />
                    </button>
                  </span>
                )}

                {selectedTag && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-earth-beige font-sans text-xs text-earth-dark">
                    Tag: #{selectedTag}
                    <button onClick={() => setSelectedTag('')} className="text-sage-dark/60 hover:text-earth-dark">
                      <X size={10} />
                    </button>
                  </span>
                )}

                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-earth-beige font-sans text-xs text-earth-dark">
                    Search: "{searchQuery}"
                    <button onClick={() => setSearchQuery('')} className="text-sage-dark/60 hover:text-earth-dark">
                      <X size={10} />
                    </button>
                  </span>
                )}

                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedTag('');
                    setSearchQuery('');
                  }}
                  className="font-mono text-[10px] text-terracotta-dark hover:underline ml-auto focus:outline-none"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Journal Magazine Grid */}
            {filteredPosts.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post) => (
                  <motion.div
                    key={post.id}
                    layout
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.3 }}
                    className="group flex flex-col justify-between bg-white rounded-2xl overflow-hidden border border-earth-beige hover:border-sage-medium/30 hover:shadow-md transition-all duration-300"
                  >
                    <div onClick={() => { setActivePost(post); window.scrollTo({ top: 0, behavior: 'instant' }); }} className="cursor-pointer">
                      {/* Featured Image */}
                      <div className="relative h-48 overflow-hidden bg-earth-beige/10">
                        <img
                          src={post.featuredImage}
                          alt={post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
                        />
                        <div className="absolute top-3 left-3 bg-earth-sand/90 backdrop-blur-sm px-2 py-0.5 rounded font-mono text-[9px] text-sage-dark border border-earth-beige/50">
                          {post.category}
                        </div>
                      </div>

                      {/* Content Summary */}
                      <div className="p-6 space-y-3">
                        <div className="flex items-center gap-2 font-mono text-[10px] text-sage-dark/60">
                          <span>{post.date}</span>
                          <span>•</span>
                          <span>{post.readTime}</span>
                        </div>

                        <h3 className="font-serif text-lg font-bold text-earth-dark group-hover:text-sage-dark leading-snug transition-colors line-clamp-2">
                          {post.title}
                        </h3>

                        <p className="font-sans text-xs sm:text-sm text-sage-dark/80 leading-relaxed font-light line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                    </div>

                    {/* Tags Footer */}
                    <div className="px-6 pb-6 pt-3 flex flex-wrap gap-1.5 border-t border-earth-beige/10">
                      {post.tags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          onClick={() => setSelectedTag(tag)}
                          className="font-mono text-[9px] px-2 py-0.5 rounded bg-earth-sand border border-earth-beige text-sage-dark hover:border-sage-medium transition-colors focus:outline-none"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-earth-beige rounded-2xl space-y-3 max-w-md mx-auto">
                <PenTool className="mx-auto text-sage-medium/40" size={32} />
                <h4 className="font-serif text-lg font-semibold text-earth-dark">No entries found</h4>
                <p className="font-sans text-xs text-sage-dark/70 font-light">
                  Try adjusting your search terms or selecting another category.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= DRAFT WRITER MODAL ================= */}
      {isWriting && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-earth-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-earth-sand rounded-3xl border border-earth-beige w-full max-w-3xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-earth-beige/30 border-b border-earth-beige flex justify-between items-center">
              <div className="flex items-center gap-2 text-sage-dark">
                <PenTool size={18} />
                <h3 className="font-serif text-lg font-bold">
                  {editingPost ? 'Edit Journal Entry' : 'Write New Journal Entry'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsWriting(false);
                  setEditingPost(null);
                }}
                className="p-1.5 rounded-full hover:bg-earth-beige text-sage-dark hover:text-earth-dark focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>

            {/* Collapsible Blogging Guidelines */}
            <div className="px-6 pt-4">
              <details className="group bg-sage-light/35 border border-sage-medium/25 rounded-2xl p-4 cursor-pointer">
                <summary className="list-none flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-sage-dark font-medium select-none">
                  <div className="flex items-center gap-2">
                    <Sparkles size={13} className="text-terracotta-medium animate-pulse" />
                    <span>💡 Blogging Guidelines & Formats Checklist</span>
                  </div>
                  <span className="text-[9px] group-open:rotate-180 transition-transform duration-300">▼</span>
                </summary>
                <div className="mt-4 space-y-4 font-sans text-xs text-sage-dark leading-relaxed font-light">
                  <p>
                    Writing a great blog post for fellow youth about nature, community, and finding purpose isn't about being perfect—it's about being <strong>authentic</strong>. Here are 3 formats to try:
                  </p>
                  <div className="grid sm:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 bg-white rounded-xl border border-earth-beige/60 space-y-1 shadow-sm">
                      <h5 className="font-serif font-bold text-earth-dark text-[12px]">1. The Honest Reflection</h5>
                      <p className="text-[11px] text-sage-dark/80">Start with a raw feeling or question (e.g. "What am I doing with my life?"). Share your doubts and what a specific moment taught you.</p>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-earth-beige/60 space-y-1 shadow-sm">
                      <h5 className="font-serif font-bold text-earth-dark text-[12px]">2. The Field Note</h5>
                      <p className="text-[11px] text-sage-dark/80">Focus on hands-on experiences (like Rishikesh, Jeev Jantu, or Sadhana Forest). Write what you did, saw, and learned from the ground up.</p>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-earth-beige/60 space-y-1 shadow-sm">
                      <h5 className="font-serif font-bold text-earth-dark text-[12px]">3. The Youth Guide</h5>
                      <p className="text-[11px] text-sage-dark/80">Address other young graduates directly. Offer a friendly reminder that figuring life out is a shared process, not a race.</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-earth-beige/50 flex flex-wrap gap-4 text-[11px] text-sage-dark/70">
                    <span>💡 <strong>Quick Tips:</strong> Use short paragraphs (2-3 sentences) • Write a strong hook in your first sentence • End with an open-ended question to engage readers.</span>
                  </div>
                </div>
              </details>
            </div>

            {/* Form */}
            <form onSubmit={handleCreatePost} className="p-6 space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. My morning routine in the forest"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none cursor-pointer"
                  >
                    <option value="Ecology">Ecology</option>
                    <option value="Community">Community</option>
                    <option value="Health">Health</option>
                    <option value="Psychology">Psychology</option>
                    <option value="Nutrition">Nutrition</option>
                    <option value="Culture">Culture</option>
                    <option value="Books">Books</option>
                    <option value="Travel">Travel</option>
                    <option value="Reflections">Reflections</option>
                    <option value="Field Notes">Field Notes</option>
                  </select>
                </div>
              </div>

              {/* Excerpt */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Excerpt / Short Description</label>
                  <span className="font-mono text-[9px] text-sage-dark/50">One sentence summary</span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. An observation about how waking up with sunlight changes our focus..."
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                />
              </div>

              {/* Content */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Content / Body</label>
                  <span className="font-mono text-[9px] text-sage-dark/50">Supports "### Heading" and "- list items"</span>
                </div>
                <textarea
                  required
                  rows={8}
                  placeholder="Today I watched... It made me think about..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none resize-y"
                />
              </div>

              {/* Tags */}
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Tags</label>
                <input
                  type="text"
                  placeholder="e.g. Sadhana, Simple Living, Nature (comma separated)"
                  value={newTagsString}
                  onChange={(e) => setNewTagsString(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                />
              </div>

              {/* Cover Image */}
              <div className="space-y-3">
                <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium block">Cover Image</label>
                
                {/* Preset selectors */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {coverPresets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setNewCoverPreset(preset.url);
                        setNewCoverUrl('');
                      }}
                      className={`relative h-14 rounded-lg overflow-hidden border-2 text-left focus:outline-none ${
                        newCoverPreset === preset.url && !newCoverUrl
                          ? 'border-terracotta-medium ring-1 ring-terracotta-medium/25'
                          : 'border-earth-beige/50 hover:border-sage-medium'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                        <span className="font-sans text-[8px] text-white font-medium truncate w-full">{preset.name}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Custom URL input */}
                <div className="space-y-1.5 pt-1">
                  <span className="font-sans text-xs text-sage-dark/60 italic block">Or paste any custom image URL:</span>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={newCoverUrl}
                    onChange={(e) => {
                      setNewCoverUrl(e.target.value);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-earth-beige flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsWriting(false);
                    setEditingPost(null);
                  }}
                  className="px-4 py-2 bg-transparent hover:bg-earth-beige/40 text-sage-dark rounded-xl font-sans text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-submit-post"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-300 shadow-sm cursor-pointer"
                >
                  <Send size={14} />
                  <span>{editingPost ? 'Save Changes' : 'Publish Entry'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Cloud Connection Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.3 }}
            className="bg-earth-sand border border-earth-beige/80 rounded-3xl shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-earth-beige/30 border-b border-earth-beige flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2 text-sage-dark">
                <Database size={18} className="text-terracotta-medium" />
                <h3 className="font-serif text-lg font-bold text-earth-dark">Cloud Sync Settings</h3>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="p-1.5 rounded-full hover:bg-earth-beige text-sage-dark hover:text-earth-dark focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 flex-grow">
              <div className="space-y-2">
                <h4 className="font-serif text-sm font-semibold text-earth-dark">Choose Blog Post Source</h4>
                <p className="font-sans text-xs text-sage-dark/70 font-light">
                  Toggle where your website loads its blog posts from. This allows you to publish and manage posts dynamically from external, free-tier platforms!
                </p>
                
                {/* Source Selection Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setConfigSource('local')}
                    className={`p-3 rounded-2xl border text-center transition-all duration-300 focus:outline-none flex flex-col items-center gap-1.5 cursor-pointer ${
                      configSource === 'local'
                        ? 'bg-sage-dark border-sage-dark text-earth-sand shadow-sm'
                        : 'bg-white border-earth-beige text-sage-dark hover:border-sage-medium/45'
                    }`}
                  >
                    <Database size={16} />
                    <span className="font-sans text-xs font-medium">Local (Demo)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfigSource('sheet')}
                    className={`p-3 rounded-2xl border text-center transition-all duration-300 focus:outline-none flex flex-col items-center gap-1.5 cursor-pointer ${
                      configSource === 'sheet'
                        ? 'bg-sage-dark border-sage-dark text-earth-sand shadow-sm'
                        : 'bg-white border-earth-beige text-sage-dark hover:border-sage-medium/45'
                    }`}
                  >
                    <FileSpreadsheet size={16} />
                    <span className="font-sans text-xs font-medium">Google Sheets</span>
                  </button>
                </div>
              </div>

              {/* Source-specific configuration */}
              <AnimatePresence mode="wait">
                {configSource === 'local' && (
                  <motion.div
                    key="local-config"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="p-4 bg-white rounded-2xl border border-earth-beige/80 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-sage-dark font-medium font-serif text-sm">
                      <Database size={15} className="text-sage-dark/70" />
                      <span>Local Storage (Instant Demo)</span>
                    </div>
                    <p className="font-sans text-xs text-sage-dark/80 font-light leading-relaxed">
                      This option stores your blog posts in your local browser's storage. It works instantly and allows you to test the writing, composting, and editing features directly on this website. 
                    </p>
                    <div className="bg-earth-beige/30 p-3 rounded-xl border border-earth-beige/50 font-mono text-[10px] text-sage-dark/80 leading-relaxed">
                      💡 <strong>Note:</strong> Since this stores data in your own browser, other visitors to your website will not be able to see the custom posts you write. To make posts public, choose <strong>Google Sheets</strong> or <strong>Sanity CMS</strong> instead!
                    </div>
                  </motion.div>
                )}

                {configSource === 'sheet' && (
                  <motion.div
                    key="sheet-config"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="space-y-4"
                  >
                    <div className="p-4 bg-white rounded-2xl border border-earth-beige/80 space-y-3">
                      <div className="flex items-center gap-2 text-sage-dark font-medium font-serif text-sm">
                        <FileSpreadsheet size={15} className="text-emerald-600" />
                        <span>Google Sheets Integration (100% Free)</span>
                      </div>
                      <div className="font-sans text-xs text-sage-dark/80 font-light space-y-2 leading-relaxed text-[11px] sm:text-xs">
                        <p>Turn a Google Sheet into your public blogging CMS. Add rows to write and publish instantly!</p>
                        <ol className="list-decimal list-inside space-y-1.5 pl-1 pt-1 font-sans text-sage-dark/90">
                          <li>Create a new Google Sheet.</li>
                          <li>Label your columns in the first row: <strong>ID</strong>, <strong>Title</strong>, <strong>Excerpt</strong>, <strong>Content</strong>, <strong>Category</strong>, <strong>Date</strong>, <strong>Read Time</strong>, <strong>Cover Image</strong>, <strong>Tags</strong>.</li>
                          <li>Go to <strong>File &gt; Share &gt; Publish to the Web</strong>, choose <strong>Entire Document</strong>, and click <strong>Publish</strong>.</li>
                          <li>Copy the long spreadsheet ID from the URL and paste it below.</li>
                        </ol>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium block">Google Spreadsheet ID</label>
                      <input
                        type="text"
                        placeholder="e.g. 1aBCdeFgHiJkLmNoPqRsTuVwXyZ12345"
                        value={configSheetId}
                        onChange={(e) => setConfigSheetId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                      />
                      <span className="font-sans text-[10px] text-sage-dark/50 italic block">
                        Extract this from the Google Sheet URL: https://docs.google.com/spreadsheets/d/<strong>[SPREADSHEET_ID]</strong>/edit
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Vercel Env Variable Tip */}
              <div className="bg-earth-beige/25 p-4 rounded-2xl border border-earth-beige/50 flex gap-2.5">
                <Cloud size={16} className="text-sage-dark shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h5 className="font-serif font-bold text-earth-dark text-xs">🚀 Vercel Production Deployment Tip</h5>
                  <p className="font-sans text-[11px] text-sage-dark/80 font-light leading-relaxed">
                    To make your blog sync work automatically for all users globally when deployed on Vercel, simply add these Environment Variables in your Vercel Dashboard (no code changes required!):
                  </p>
                  <div className="bg-white/80 p-2 rounded border border-earth-beige/35 font-mono text-[10px] text-sage-dark/90 leading-tight mt-1 select-all whitespace-pre-wrap">
                    VITE_BLOG_SOURCE = "{configSource}"{"\n"}
                    {configSource === 'sheet' && `VITE_GOOGLE_SHEET_ID = "${configSheetId || 'YOUR_SHEET_ID'}"`}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-earth-beige/30 border-t border-earth-beige flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 bg-transparent hover:bg-earth-beige/40 text-sage-dark rounded-xl font-sans text-sm font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBlogConfig({
                    source: configSource,
                    sheetId: configSheetId,
                  });
                  setShowConfigModal(false);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-300 shadow-sm cursor-pointer"
              >
                <Check size={14} />
                <span>Save & Connect</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
