import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heading2, Heading3, Bold, Italic, Quote, List, Link as LinkIcon, 
  Image as ImageIcon, Video, HelpCircle, Save, Eye, EyeOff, FileText, 
  Trash2, Copy, Sparkles, Check, ChevronLeft, Calendar, Clock, Tag 
} from 'lucide-react';
import { JournalPost } from '../../types';
import AdminMediaLibrary from './AdminMediaLibrary';

interface AdminEditorProps {
  post: JournalPost | null; // Null means creating a new post
  onSave: (post: JournalPost, isDraft: boolean) => Promise<void>;
  onCancel: () => void;
}

export default function AdminEditor({ post, onSave, onCancel }: AdminEditorProps) {
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Reflections');
  const [tags, setTags] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [author, setAuthor] = useState('Ashvi');
  const [isFeatured, setIsFeatured] = useState(false);
  
  // SEO Meta State
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [slug, setSlug] = useState('');

  // Editor modes
  const [previewActive, setPreviewActive] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showMediaModal, setShowMediaModal] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load existing post if editing
  useEffect(() => {
    if (post) {
      setTitle(post.title || '');
      setExcerpt(post.excerpt || '');
      setContent(post.content || '');
      setCategory(post.category || 'Reflections');
      setTags(post.tags ? post.tags.join(', ') : '');
      setFeaturedImage(post.featuredImage || '');
      setAuthor(post.author || 'Ashvi');
      setIsFeatured(post.isFeatured || false);
      setSeoTitle(post.seoTitle || '');
      setSeoDescription(post.seoDescription || '');
      setSlug(post.slug || '');
    } else {
      // Set defaults for new post
      setTitle('');
      setExcerpt('');
      setContent('');
      setCategory('Reflections');
      setTags('Sadhana Forest, Simple Living');
      setFeaturedImage('https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80');
      setAuthor('Ashvi');
      setIsFeatured(false);
      setSeoTitle('');
      setSeoDescription('');
      setSlug('');
    }
  }, [post]);

  // Auto-generate Slug, SEO Title & SEO Description on title changes
  useEffect(() => {
    if (!post && title) {
      const generatedSlug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
      setSlug(generatedSlug);
      setSeoTitle(`${title} | The Nature in Us`);
      setSeoDescription(excerpt || title.slice(0, 155));
    }
  }, [title]);

  // Update SEO desc if excerpt changes
  useEffect(() => {
    if (!post && excerpt) {
      setSeoDescription(excerpt.slice(0, 155));
    }
  }, [excerpt]);

  // Word count and Reading Time calculator
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const readingTime = `${Math.max(1, Math.round(wordCount / 200))} min read`;

  const insertAtCursor = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(startPos, endPos);

    const replacement = before + (selectedText || '') + after;
    setContent(text.substring(0, startPos) + replacement + text.substring(endPos));
    
    // Reset focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = startPos + before.length;
      textarea.selectionEnd = startPos + before.length + selectedText.length;
    }, 50);
  };

  const handleInsertMedia = (imageUrl: string) => {
    insertAtCursor(`\n[image:${imageUrl}|Insert Illustration Caption]\n`);
    setShowMediaModal(false);
  };

  const handleSaveDraft = async () => {
    await handleSaveSubmit(true);
  };

  const handlePublish = async () => {
    await handleSaveSubmit(false);
  };

  const handleSaveSubmit = async (isDraft: boolean) => {
    if (!title.trim()) {
      alert('Article title is required.');
      return;
    }
    if (!content.trim()) {
      alert('Article content cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      const generatedId = post?.id || (isDraft ? `draft-${Date.now()}` : `post-${Date.now()}`);
      
      const parsedTags = tags
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      // Clean the content of markdown links, images and hashtags to extract a clean excerpt/meta description
      const cleanContent = content
        .replace(/\[image:.*?\]/g, '')
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/\[(.*?)\]\(.*?\)/g, '$1')
        .replace(/[#*`_\[\]]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      const generatedExcerpt = excerpt.trim() || (cleanContent.slice(0, 140) + (cleanContent.length > 140 ? '...' : ''));
      const generatedMetaDescription = seoDescription.trim() || (cleanContent.slice(0, 155) + (cleanContent.length > 155 ? '...' : ''));
      const generatedSlug = slug.trim() || title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');

      const postData: JournalPost = {
        id: generatedId,
        title: title.trim(),
        slug: generatedSlug,
        excerpt: generatedExcerpt,
        content: content.trim(),
        category,
        date: post?.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: readingTime,
        featuredImage: featuredImage.trim(),
        isFeatured,
        tags: parsedTags.length > 0 ? parsedTags : ['Self-Reflection'],
        author: author.trim(),
        seoTitle: seoTitle.trim() || title.trim(),
        seoDescription: generatedMetaDescription
      };

      await onSave(postData, isDraft);
    } catch (e) {
      console.error(e);
      alert('Error saving article.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-earth-beige/50 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 hover:bg-earth-beige/35 rounded-xl transition-colors text-sage-dark cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <h2 className="font-serif text-xl font-bold text-earth-dark">
              {post ? `Editing "${post.title}"` : 'Write a New Log'}
            </h2>
            <p className="font-sans text-[11px] text-sage-dark/60 font-light">Drafting with fluid layout rendering.</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewActive(!previewActive)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-earth-beige hover:border-sage-medium/30 rounded-xl text-sage-dark font-sans text-xs font-semibold transition-all duration-300 cursor-pointer shadow-sm"
          >
            {previewActive ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{previewActive ? 'Hide Live Preview' : 'Side-by-Side Preview'}</span>
          </button>

          <button
            onClick={handleSaveDraft}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-earth-beige/25 hover:bg-earth-beige/40 text-sage-dark border border-earth-beige/80 rounded-xl font-sans text-xs font-semibold transition-all duration-300 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Save size={13} />
            <span>Save Draft</span>
          </button>

          <button
            onClick={handlePublish}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer shadow-sm disabled:opacity-50"
          >
            {isSaving ? (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-earth-sand/30 border-t-earth-sand animate-spin" />
            ) : (
              <Check size={13} />
            )}
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      <div className={`grid gap-6 ${previewActive ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        
        {/* Editor Form Columns */}
        <div className="bg-white border border-earth-beige/70 rounded-2xl p-6 shadow-sm space-y-5">
          {/* Title & Excerpt */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Article Title</label>
              <input
                type="text"
                placeholder="Title your entry..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-serif font-bold focus:outline-none text-earth-dark placeholder:text-sage-dark/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Subtitle / Excerpt Summary</label>
              <input
                type="text"
                placeholder="A brief 1-2 sentence preview description of this log..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans font-light focus:outline-none text-earth-dark placeholder:text-sage-dark/30"
              />
            </div>
          </div>

          {/* Editor Toolbars */}
          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium block">
              Article Content (Supports formatting)
            </label>
            
            <div className="flex flex-wrap gap-1.5 p-2 bg-earth-beige/10 border border-earth-beige/80 rounded-xl">
              <button
                type="button"
                onClick={() => insertAtCursor('## ')}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Heading H2"
              >
                <Heading2 size={14} />
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('### ')}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Heading H3"
              >
                <Heading3 size={14} />
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('**', '**')}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Bold text"
              >
                <Bold size={14} />
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('*', '*')}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Italic text"
              >
                <Italic size={14} />
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('> ')}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Earthy Quote block"
              >
                <Quote size={14} />
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('- ')}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Bullet List"
              >
                <List size={14} />
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('[Text](', ')') }
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Insert Web Link"
              >
                <LinkIcon size={14} />
              </button>
              <button
                type="button"
                onClick={() => setShowMediaModal(true)}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer flex items-center gap-1 bg-white/40"
                title="Insert Photo from Media Library"
              >
                <ImageIcon size={14} className="text-emerald-700" />
                <span className="font-mono text-[9px] uppercase font-bold text-emerald-800">Media</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const vidId = prompt('Enter YouTube Video ID (e.g. dQw4w9WgXcQ):');
                  if (vidId) insertAtCursor(`\n[youtube:${vidId.trim()}]\n`);
                }}
                className="p-2 hover:bg-white text-sage-dark hover:text-earth-dark hover:shadow-sm rounded-lg transition-all cursor-pointer"
                title="Insert Interactive YouTube Embed"
              >
                <Video size={14} />
              </button>
            </div>

            <textarea
              ref={textareaRef}
              rows={12}
              placeholder="Start drafting your article... Use double enter to separate paragraphs. Use the formatting bar above to insert beautiful media embeds instantly."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none text-earth-dark leading-relaxed font-light"
            />
            
            <div className="flex justify-between items-center text-[10px] font-mono text-sage-dark/50 px-1">
              <span>{wordCount} words</span>
              <span>Calculated: {readingTime}</span>
            </div>
          </div>

          {/* Expandable Meta/SEO Accordion Drawer */}
          <div className="border border-earth-beige/55 rounded-xl p-4 bg-earth-beige/5 space-y-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-bold block">
              Article Meta Settings & SEO (Optional)
            </span>
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-sans text-sage-dark focus:outline-none cursor-pointer"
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

              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">Featured Image Cover URL</label>
                <input
                  type="text"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-sans text-earth-dark focus:outline-none"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">Author Name</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Ashvi"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-sans text-earth-dark focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="Ecology, Forestry, Reflections"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-sans text-earth-dark focus:outline-none"
                />
              </div>
            </div>

            {/* Slug and SEO Fields */}
            <div className="pt-2 border-t border-earth-beige/50 grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="why-sadhana-forest"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-mono text-earth-dark focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Search engine title..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-sans text-earth-dark focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold">SEO Description</label>
                <input
                  type="text"
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Search snippet description..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium text-xs font-sans text-earth-dark focus:outline-none"
                />
              </div>
            </div>

            {/* Featured Checkbox toggle */}
            <div className="pt-2 flex items-center gap-2">
              <input
                type="checkbox"
                id="isFeaturedToggle"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-sage-dark focus:ring-sage-medium rounded border-earth-beige cursor-pointer"
              />
              <label htmlFor="isFeaturedToggle" className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-bold cursor-pointer">
                Promote to Homepage Featured Hero Slot
              </label>
            </div>
          </div>
        </div>

        {/* Live Preview Column */}
        {previewActive && (
          <div className="border border-earth-beige/70 bg-earth-beige/5 rounded-2xl p-6 shadow-sm overflow-y-auto max-h-[85vh] space-y-8">
            <div className="border-b border-earth-beige pb-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-sage-medium font-bold block">
                LIVE MAGAZINE RENDERING
              </span>
            </div>

            {/* Render article heading */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] text-sage-dark/70">
                <span className="px-2 py-0.5 rounded-full bg-sage-light text-sage-dark uppercase font-semibold">
                  {category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={11} /> {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={11} /> {readingTime}
                </span>
              </div>

              <h2 className="font-serif text-3xl font-bold tracking-tight text-earth-dark leading-tight">
                {title || 'Untitled Entry'}
              </h2>

              {excerpt && (
                <p className="font-sans text-sm sm:text-base italic text-sage-dark/80 leading-relaxed pl-3 border-l border-terracotta-medium font-light">
                  {excerpt}
                </p>
              )}
            </div>

            {/* Render article cover image */}
            {featuredImage && (
              <div className="rounded-xl overflow-hidden border border-earth-beige/60 shadow-sm max-h-[220px]">
                <img
                  src={featuredImage}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover max-h-[220px]"
                />
              </div>
            )}

            {/* Render article content */}
            <div className="font-sans text-xs sm:text-sm text-earth-dark/95 leading-relaxed space-y-4 font-light max-w-full prose">
              {content ? (
                content.split('\n\n').map((paragraph, index) => {
                  const trimmed = paragraph.trim();
                  if (!trimmed) return null;

                  if (trimmed.startsWith('[youtube:') && trimmed.endsWith(']')) {
                    const videoId = trimmed.replace('[youtube:', '').replace(']', '').trim();
                    return (
                      <div key={index} className="my-5 aspect-video rounded-xl overflow-hidden border border-earth-beige/60 bg-black">
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title="YouTube player"
                          frameBorder="0"
                          className="w-full h-full"
                          allowFullScreen
                        />
                      </div>
                    );
                  }

                  if (trimmed.startsWith('[image:') && trimmed.endsWith(']')) {
                    const contentInside = trimmed.replace('[image:', '').replace(']', '').trim();
                    const [imgUrl, caption] = contentInside.split('|');
                    return (
                      <div key={index} className="my-5 space-y-1 text-center bg-earth-beige/10 p-2 rounded-xl border border-earth-beige/40">
                        <img 
                          src={imgUrl.trim()} 
                          alt={caption || "Journal illustration"} 
                          className="w-full h-auto rounded-lg max-h-[280px] object-cover mx-auto" 
                          referrerPolicy="no-referrer"
                        />
                        {caption && (
                          <p className="font-sans text-[10px] text-sage-dark/70 font-light italic">{caption.trim()}</p>
                        )}
                      </div>
                    );
                  }

                  if (trimmed.startsWith('> ')) {
                    return (
                      <blockquote key={index} className="border-l-2 border-terracotta-medium pl-3 py-1 my-4 font-serif italic text-sage-dark text-base">
                        {trimmed.replace(/^>\s+/, '')}
                      </blockquote>
                    );
                  }

                  if (trimmed.startsWith('### ')) {
                    return (
                      <h4 key={index} className="font-serif text-lg font-bold text-earth-dark pt-2">
                        {trimmed.replace('### ', '')}
                      </h4>
                    );
                  }
                  
                  if (trimmed.startsWith('## ')) {
                    return (
                      <h3 key={index} className="font-serif text-xl font-bold text-earth-dark pt-3">
                        {trimmed.replace('## ', '')}
                      </h3>
                    );
                  }

                  if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    return (
                      <ul key={index} className="list-disc list-inside space-y-1 pl-3 my-3 font-sans text-xs sm:text-sm">
                        {trimmed.split('\n').map((li, liIdx) => (
                          <li key={liIdx} className="pl-1">
                            {li.replace(/^[\-\*]\s+/, '')}
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  return <p key={index}>{trimmed}</p>;
                })
              ) : (
                <p className="italic text-sage-dark/40 font-light text-center py-8">Start typing on the left pane to render dynamic previews here.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Media Select Popup Modal */}
      <AnimatePresence>
        {showMediaModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl border border-earth-beige shadow-2xl max-w-4xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center border-b border-earth-beige/50 pb-3">
                <span className="font-serif font-bold text-earth-dark text-base">Insert Photo from Media Library</span>
                <button
                  onClick={() => setShowMediaModal(false)}
                  className="p-1.5 hover:bg-earth-beige rounded-lg text-sage-dark cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
              </div>
              
              <AdminMediaLibrary onSelectImage={handleInsertMedia} closeOnSelect={true} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
