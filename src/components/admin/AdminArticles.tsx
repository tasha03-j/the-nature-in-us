import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Plus, Trash2, Edit2, Copy, Star, Eye, Filter, CheckCircle, HelpCircle, Archive } from 'lucide-react';
import { JournalPost } from '../../types';

interface AdminArticlesProps {
  posts: JournalPost[];
  onEditPost: (post: JournalPost) => void;
  onDeletePost: (postId: string) => void;
  onDuplicatePost: (post: JournalPost) => void;
  onToggleFeatured: (post: JournalPost) => void;
  onNavigateTab: (tab: string) => void;
  onPreviewPost: (post: JournalPost) => void;
  onTogglePublish: (post: JournalPost) => void;
}

export default function AdminArticles({
  posts,
  onEditPost,
  onDeletePost,
  onDuplicatePost,
  onToggleFeatured,
  onNavigateTab,
  onPreviewPost,
  onTogglePublish
}: AdminArticlesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all'); // all, published, drafts

  // Find all unique categories dynamically
  const categories = ['all', ...Array.from(new Set(posts.map(p => p.category)))];

  const filteredPosts = posts.filter(post => {
    const matchesSearch = 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    
    const isDraft = post.id.startsWith('draft-');
    const matchesStatus = 
      selectedStatus === 'all' ||
      (selectedStatus === 'drafts' && isDraft) ||
      (selectedStatus === 'published' && !isDraft);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-earth-beige/50 p-4 rounded-2xl shadow-sm">
        <div className="relative flex-grow max-w-md">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search through drafts & articles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-earth-beige/10 border border-earth-beige/85 focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none placeholder:text-sage-dark/30 text-earth-dark"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Select */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold hidden sm:inline">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-earth-beige text-xs font-sans text-sage-dark focus:outline-none bg-white cursor-pointer"
            >
              <option value="all">All States</option>
              <option value="published">Published</option>
              <option value="drafts">Drafts Only</option>
            </select>
          </div>

          {/* Category Select */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[9px] uppercase tracking-wider text-sage-dark/60 font-semibold hidden sm:inline">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-earth-beige text-xs font-sans text-sage-dark focus:outline-none bg-white max-w-[150px] truncate cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => onNavigateTab('editor')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer shadow-sm"
          >
            <Plus size={13} />
            <span>Create Article</span>
          </button>
        </div>
      </div>

      {/* Articles Table/Grid */}
      <div className="bg-white border border-earth-beige/70 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-earth-beige/20 border-b border-earth-beige/50 font-mono text-[9px] uppercase tracking-wider text-sage-dark/70 font-semibold">
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-beige/30">
              {filteredPosts.map((post) => {
                const isDraft = post.id.startsWith('draft-');
                return (
                  <motion.tr
                    key={post.id}
                    layoutId={`post-row-${post.id}`}
                    className="hover:bg-earth-beige/5 transition-colors font-sans text-xs sm:text-sm text-earth-dark/95"
                  >
                    {/* Title */}
                    <td className="px-5 py-4">
                      <div className="space-y-1 max-w-sm sm:max-w-md">
                        <div className="flex items-center gap-2">
                          <span 
                            onClick={() => onPreviewPost(post)}
                            className="font-serif font-medium text-earth-dark hover:text-terracotta-dark cursor-pointer text-sm line-clamp-1"
                          >
                            {post.title}
                          </span>
                          {post.isFeatured && (
                            <span 
                              title="Featured Post (Main homepage slot)"
                              className="font-mono text-[8px] font-bold uppercase tracking-wider bg-terracotta-light text-terracotta-dark px-1.5 py-0.5 rounded-full shrink-0"
                            >
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-sage-dark/50 font-light line-clamp-1 leading-relaxed">
                          {post.excerpt || 'No description provided.'}
                        </p>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4 text-sage-dark/70 font-light truncate max-w-[120px]">
                      {post.category}
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-sage-dark/70 font-mono text-xs whitespace-nowrap">
                      {post.date}
                    </td>

                    {/* Status badge */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {isDraft ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/50 text-[10px] font-mono font-medium text-amber-800">
                          <Archive size={10} />
                          <span>Draft</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/50 text-[10px] font-mono font-medium text-emerald-800">
                          <CheckCircle size={10} />
                          <span>Published</span>
                        </span>
                      )}
                    </td>

                    {/* Actions Panel */}
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onTogglePublish(post)}
                          className={`p-2 rounded-xl transition-all border cursor-pointer ${
                            isDraft 
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' 
                              : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                          }`}
                          title={isDraft ? "Publish Immediately" : "Unpublish to Draft"}
                        >
                          {isDraft ? <CheckCircle size={13} /> : <Archive size={13} />}
                        </button>

                        <button
                          onClick={() => onToggleFeatured(post)}
                          className={`p-2 rounded-xl transition-all border cursor-pointer ${
                            post.isFeatured 
                              ? 'bg-amber-50 border-amber-200 text-amber-500 hover:bg-white hover:border-earth-beige hover:text-sage-dark/40' 
                              : 'bg-white border-earth-beige text-sage-dark/40 hover:text-amber-500 hover:border-amber-200 hover:bg-amber-50/20'
                          }`}
                          title={post.isFeatured ? "Unmark from homepage hero slot" : "Make homepage featured hero post"}
                        >
                          <Star size={13} fill={post.isFeatured ? "currentColor" : "none"} />
                        </button>
                        
                        <button
                          onClick={() => onPreviewPost(post)}
                          className="p-2 bg-white border border-earth-beige text-sage-dark hover:text-earth-dark rounded-xl transition-colors cursor-pointer"
                          title="Preview Live Page"
                        >
                          <Eye size={13} />
                        </button>

                        <button
                          onClick={() => onDuplicatePost(post)}
                          className="p-2 bg-white border border-earth-beige text-sage-dark hover:text-earth-dark rounded-xl transition-colors cursor-pointer"
                          title="Duplicate Entry"
                        >
                          <Copy size={13} />
                        </button>

                        <button
                          onClick={() => onEditPost(post)}
                          className="p-2 bg-white border border-earth-beige text-sage-dark hover:text-earth-dark rounded-xl transition-colors cursor-pointer"
                          title="Edit Content"
                        >
                          <Edit2 size={13} />
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to permanently delete "${post.title}"?`)) {
                              onDeletePost(post.id);
                            }
                          }}
                          className="p-2 bg-white border border-earth-beige text-sage-dark hover:text-red-600 hover:border-red-100 rounded-xl transition-colors cursor-pointer"
                          title="Delete Permanently"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}

              {filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sage-dark/40 font-sans text-xs font-light">
                    No articles found matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
