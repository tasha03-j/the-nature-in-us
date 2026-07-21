import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Tag, Plus, Trash2, FolderPlus, Grid, Sparkles } from 'lucide-react';
import { JournalPost } from '../../types';

interface AdminCategoriesProps {
  posts: JournalPost[];
  onAddCategory?: (category: string) => void;
  onAddTag?: (tag: string) => void;
}

export default function AdminCategories({ posts }: AdminCategoriesProps) {
  const [categoriesList, setCategoriesList] = useState<string[]>([
    'Ecology',
    'Community',
    'Health',
    'Psychology',
    'Nutrition',
    'Culture',
    'Books',
    'Travel',
    'Reflections',
    'Field Notes'
  ]);
  const [tagsList, setTagsList] = useState<string[]>([
    'Reforestation',
    'Simple Living',
    'Ecology',
    'Auroville',
    'Philosophy',
    'Reading',
    'Sadhana Forest'
  ]);

  const [newCategory, setNewCategory] = useState('');
  const [newTag, setNewTag] = useState('');

  // Extract counts of articles per category & tag dynamically
  const categoryCounts = posts.reduce((acc, post) => {
    acc[post.category] = (acc[post.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const tagCounts = posts.reduce((acc, post) => {
    if (post.tags) {
      post.tags.forEach(tag => {
        acc[tag] = (acc[tag] || 0) + 1;
      });
    }
    return acc;
  }, {} as Record<string, number>);

  // Merge dynamic tags/categories with predefined lists
  useEffect(() => {
    const dynamicCats = Array.from(new Set(posts.map(p => p.category)));
    const mergedCats = Array.from(new Set([...categoriesList, ...dynamicCats])).filter(Boolean);
    setCategoriesList(mergedCats);

    const dynamicTags: string[] = [];
    posts.forEach(p => p.tags && p.tags.forEach(t => dynamicTags.push(t)));
    const mergedTags = Array.from(new Set([...tagsList, ...dynamicTags])).filter(Boolean);
    setTagsList(mergedTags);
  }, [posts]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (categoriesList.includes(trimmed)) {
      alert('Category already exists!');
      return;
    }
    const updated = [...categoriesList, trimmed];
    setCategoriesList(updated);
    localStorage.setItem('ashvi_predefined_categories', JSON.stringify(updated));
    setNewCategory('');
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (tagsList.includes(trimmed)) {
      alert('Tag already exists!');
      return;
    }
    const updated = [...tagsList, trimmed];
    setTagsList(updated);
    localStorage.setItem('ashvi_predefined_tags', JSON.stringify(updated));
    setNewTag('');
  };

  const handleDeleteCategory = (cat: string) => {
    if (categoryCounts[cat] > 0) {
      alert(`Cannot delete category "${cat}" because it is currently assigned to ${categoryCounts[cat]} active articles.`);
      return;
    }
    const updated = categoriesList.filter(c => c !== cat);
    setCategoriesList(updated);
    localStorage.setItem('ashvi_predefined_categories', JSON.stringify(updated));
  };

  const handleDeleteTag = (tag: string) => {
    if (tagCounts[tag] > 0) {
      alert(`Cannot delete tag "${tag}" because it is currently assigned to ${tagCounts[tag]} active articles.`);
      return;
    }
    const updated = tagsList.filter(t => t !== tag);
    setTagsList(updated);
    localStorage.setItem('ashvi_predefined_tags', JSON.stringify(updated));
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Categories Panel */}
      <div className="bg-white border border-earth-beige/70 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="border-b border-earth-beige/40 pb-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-earth-dark text-base flex items-center gap-1.5">
              <Grid size={16} className="text-sage-medium" />
              <span>Blog Categories</span>
            </h3>
            <p className="font-sans text-[11px] text-sage-dark/60 font-light">Structure your logs into thematic buckets.</p>
          </div>
        </div>

        {/* Create Category Form */}
        <form onSubmit={handleAddCategory} className="flex gap-2">
          <input
            type="text"
            placeholder="Add new category..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-grow px-3 py-2 rounded-xl border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-mono text-xs font-semibold tracking-wider flex items-center gap-1 cursor-pointer"
          >
            <Plus size={13} />
            <span>Add</span>
          </button>
        </form>

        {/* Categories List */}
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {categoriesList.map((cat) => {
            const count = categoryCounts[cat] || 0;
            return (
              <div key={cat} className="p-3 bg-earth-beige/5 hover:bg-earth-beige/10 rounded-xl border border-earth-beige/40 flex items-center justify-between transition-all">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-medium text-earth-dark text-xs sm:text-sm">{cat}</span>
                  <span className="font-mono text-[9px] font-semibold text-sage-dark/50 bg-earth-beige/35 px-1.5 py-0.5 rounded-full">
                    {count} {count === 1 ? 'article' : 'articles'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="p-1.5 text-sage-dark/40 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                  title="Remove Category"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tags Panel */}
      <div className="bg-white border border-earth-beige/70 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="border-b border-earth-beige/40 pb-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-earth-dark text-base flex items-center gap-1.5">
              <Tag size={16} className="text-terracotta-medium" />
              <span>Searchable Tags</span>
            </h3>
            <p className="font-sans text-[11px] text-sage-dark/60 font-light">Fine-grained keywords for indexing articles.</p>
          </div>
        </div>

        {/* Create Tag Form */}
        <form onSubmit={handleAddTag} className="flex gap-2">
          <input
            type="text"
            placeholder="Add new tag..."
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            className="flex-grow px-3 py-2 rounded-xl border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-mono text-xs font-semibold tracking-wider flex items-center gap-1 cursor-pointer"
          >
            <Plus size={13} />
            <span>Add</span>
          </button>
        </form>

        {/* Tags List */}
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {tagsList.map((tag) => {
            const count = tagCounts[tag] || 0;
            return (
              <div key={tag} className="p-3 bg-earth-beige/5 hover:bg-earth-beige/10 rounded-xl border border-earth-beige/40 flex items-center justify-between transition-all">
                <div className="flex items-center gap-2">
                  <span className="font-sans text-xs text-earth-dark font-medium">#{tag}</span>
                  <span className="font-mono text-[9px] font-semibold text-sage-dark/50 bg-earth-beige/35 px-1.5 py-0.5 rounded-full">
                    {count} {count === 1 ? 'uses' : 'uses'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteTag(tag)}
                  className="p-1.5 text-sage-dark/40 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                  title="Remove Tag"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
