/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, CheckCircle, Bookmark, Plus, X, Heart, Sparkles, AlertCircle, Quote } from 'lucide-react';
import { Book, SiteSettings } from '../types';

interface ReadingTabProps {
  books: Book[];
  onAddBook: (book: Book) => void;
  siteSettings?: SiteSettings;
}

export default function ReadingTab({ books, onAddBook, siteSettings = {} }: ReadingTabProps) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(books[0] || null);
  const [isAdding, setIsAdding] = useState(false);

  // New Book Form State
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverColor, setCoverColor] = useState('bg-emerald-900 text-emerald-50');
  const [status, setStatus] = useState<'reading' | 'completed' | 'wishlist'>('reading');
  const [progress, setProgress] = useState(0);
  const [quote, setQuote] = useState('');
  const [lessonsString, setLessonsString] = useState('');

  const colors = [
    { name: 'Pine Green', value: 'bg-emerald-950 text-emerald-100 border-l-emerald-800' },
    { name: 'Warm Terracotta', value: 'bg-terracotta-dark text-terracotta-light border-l-amber-900' },
    { name: 'Soil Brown', value: 'bg-amber-950 text-amber-50 border-l-amber-800' },
    { name: 'Sage Leaf', value: 'bg-sage-dark text-earth-sand border-l-sage-deep' },
    { name: 'Deep Midnight', value: 'bg-slate-900 text-slate-100 border-l-slate-800' },
    { name: 'Sand Yellow', value: 'bg-amber-100 text-amber-950 border-l-amber-300' }
  ];

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;

    const parsedLessons = lessonsString
      .split('\n')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const newBook: Book = {
      id: `book-${Date.now()}`,
      title,
      author,
      coverColor,
      status,
      progress: status === 'completed' ? 100 : status === 'wishlist' ? 0 : progress,
      lessons: parsedLessons.length > 0 ? parsedLessons : ['No lessons written down yet.'],
      quote: quote.trim() || undefined,
      startDate: status !== 'wishlist' ? 'July 2026' : undefined
    };

    onAddBook(newBook);
    setSelectedBook(newBook); // Open details of the newly added book!
    setIsAdding(false);

    // Reset Form
    setTitle('');
    setAuthor('');
    setCoverColor('bg-emerald-950 text-emerald-100 border-l-emerald-800');
    setStatus('reading');
    setProgress(0);
    setQuote('');
    setLessonsString('');
  };

  const readingBooks = books.filter(b => b.status === 'reading');
  const completedBooks = books.filter(b => b.status === 'completed');
  const wishlistBooks = books.filter(b => b.status === 'wishlist');

  const renderBookCard = (book: Book) => {
    const isSelected = selectedBook?.id === book.id;
    return (
      <div
        key={book.id}
        onClick={() => setSelectedBook(book)}
        className={`group cursor-pointer p-5 bg-white rounded-2xl border transition-all duration-300 flex gap-4 ${
          isSelected
            ? 'border-sage-medium shadow-md ring-1 ring-sage-medium/20'
            : 'border-earth-beige hover:border-sage-medium/40 hover:shadow-sm'
        }`}
      >
        {/* Elegant Tactile Book Cover Column */}
        <div className="flex-shrink-0">
          <div
            className={`w-20 h-28 rounded-r-lg shadow-md flex flex-col justify-between p-2.5 border-l-[3px] border-black/15 ${book.coverColor} transform group-hover:scale-102 transition-transform duration-500`}
          >
            <span className="font-serif text-[7px] uppercase tracking-wider font-medium opacity-80 truncate block">
              {book.author.split(' ').pop()}
            </span>
            <h4 className="font-serif font-bold text-[10px] leading-tight line-clamp-3 text-left">
              {book.title}
            </h4>
            <div className="h-0.5 w-4 bg-current opacity-30"></div>
          </div>
        </div>

        {/* Book Metadata Column */}
        <div className="flex flex-col justify-between py-1 flex-grow">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {book.status === 'reading' && (
                <span className="inline-flex items-center gap-1 font-mono text-[9px] text-sage-dark bg-sage-light px-2 py-0.5 rounded-full">
                  <BookOpen size={8} /> Reading
                </span>
              )}
              {book.status === 'completed' && (
                <span className="inline-flex items-center gap-1 font-mono text-[9px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <CheckCircle size={8} /> Read
                </span>
              )}
              {book.status === 'wishlist' && (
                <span className="inline-flex items-center gap-1 font-mono text-[9px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">
                  <Bookmark size={8} /> Wishlist
                </span>
              )}
            </div>

            <div>
              <h4 className="font-serif text-sm font-bold text-earth-dark leading-tight group-hover:text-sage-dark transition-colors">
                {book.title}
              </h4>
              <p className="font-sans text-xs text-sage-dark/60 font-light mt-0.5">{book.author}</p>
            </div>
          </div>

          {book.status !== 'wishlist' && (
            <div className="space-y-1 pt-2">
              <div className="flex justify-between items-center text-[10px] font-mono text-sage-dark/60">
                <span>Progress</span>
                <span>{book.progress}%</span>
              </div>
              <div className="w-full bg-earth-beige/50 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-sage-medium h-full rounded-full transition-all duration-500"
                  style={{ width: `${book.progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-earth-beige pb-8">
        <div className="max-w-xl space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-terracotta-dark font-medium">Wisdom Archive</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-earth-dark">The Bookshelf</h2>
          <p className="font-sans text-sm text-sage-dark/80 font-light leading-relaxed">
            {siteSettings.readingIntro || "I believe that books are silent conversations with minds across space and time. Here are the texts I am reading, returning to, or planning to explore, along with the core lessons they hold."}
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          id="btn-add-book"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-300 w-fit cursor-pointer animate-fade-in"
        >
          <Plus size={16} />
          <span>Add Book</span>
        </button>
      </div>

      {/* Main Grid: Left side book list, Right side details panel */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Books List (8 columns on lg) */}
        <div className="lg:col-span-7 space-y-12">
          {/* Section 1: Currently Reading */}
          <div className="space-y-5">
            <h3 className="font-serif text-base font-semibold text-earth-dark border-b border-earth-beige/45 pb-2.5 flex items-center gap-2 tracking-tight">
              <BookOpen size={16} className="text-terracotta-medium" />
              <span>Currently Reading</span>
              <span className="font-mono text-[10px] font-normal text-sage-dark/50">({readingBooks.length})</span>
            </h3>
            {readingBooks.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {readingBooks.map((book) => renderBookCard(book))}
              </div>
            ) : (
              <p className="font-sans text-xs text-sage-dark/50 italic font-light pl-2">No books currently in progress.</p>
            )}
          </div>

          {/* Section 2: Recommended Books */}
          <div className="space-y-5">
            <h3 className="font-serif text-base font-semibold text-earth-dark border-b border-earth-beige/45 pb-2.5 flex items-center gap-2 tracking-tight">
              <CheckCircle size={16} className="text-sage-medium" />
              <span>Completed & Recommended</span>
              <span className="font-mono text-[10px] font-normal text-sage-dark/50">({completedBooks.length})</span>
            </h3>
            {completedBooks.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {completedBooks.map((book) => renderBookCard(book))}
              </div>
            ) : (
              <p className="font-sans text-xs text-sage-dark/50 italic font-light pl-2">No completed books logged yet.</p>
            )}
          </div>

          {/* Section 3: Future Reading Wishlist */}
          <div className="space-y-5">
            <h3 className="font-serif text-base font-semibold text-earth-dark border-b border-earth-beige/45 pb-2.5 flex items-center gap-2 tracking-tight">
              <Bookmark size={16} className="text-terracotta-medium" />
              <span>Future Reading & Wishlist</span>
              <span className="font-mono text-[10px] font-normal text-sage-dark/50">({wishlistBooks.length})</span>
            </h3>
            {wishlistBooks.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {wishlistBooks.map((book) => renderBookCard(book))}
              </div>
            ) : (
              <p className="font-sans text-xs text-sage-dark/50 italic font-light pl-2">Wishlist is empty.</p>
            )}
          </div>
        </div>

        {/* Book Details (5 columns on lg) */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {selectedBook ? (
              <motion.div
                key={selectedBook.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-3xl border border-earth-beige p-6 md:p-8 space-y-6 shadow-sm sticky top-24"
              >
                {/* Book header detail */}
                <div className="text-center space-y-3">
                  <div className="mx-auto flex justify-center">
                    <div
                      className={`w-28 h-40 rounded-r-xl shadow-lg flex flex-col justify-between p-3.5 border-l-4 border-black/15 ${selectedBook.coverColor}`}
                    >
                      <span className="font-serif text-[9px] uppercase tracking-wider font-semibold opacity-80 text-center">
                        {selectedBook.author}
                      </span>
                      <h3 className="font-serif font-bold text-xs sm:text-sm leading-snug line-clamp-4 text-center py-2">
                        {selectedBook.title}
                      </h3>
                      <div className="h-0.5 w-6 bg-current opacity-30 mx-auto"></div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <h3 className="font-serif text-lg font-bold text-earth-dark">{selectedBook.title}</h3>
                    <p className="font-sans text-xs text-sage-dark/60 italic">by {selectedBook.author}</p>
                  </div>
                </div>

                {/* Quote Section */}
                {selectedBook.quote && (
                  <div className="bg-terracotta-light/30 border-l-2 border-terracotta-medium p-4 rounded-r-xl space-y-1 relative overflow-hidden">
                    <span className="absolute -top-1 -right-1 text-terracotta-medium/10 select-none pointer-events-none font-serif text-5xl">
                      “
                    </span>
                    <p className="font-serif text-xs italic text-terracotta-dark leading-relaxed">
                      "{selectedBook.quote}"
                    </p>
                  </div>
                )}

                {/* Lessons Section */}
                <div className="space-y-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-sage-dark font-semibold flex items-center gap-1.5 border-b border-earth-beige pb-2">
                    <Sparkles size={11} className="text-terracotta-medium" /> Wisdom & Lessons
                  </span>

                  <ul className="space-y-3.5">
                    {selectedBook.lessons.map((lesson, idx) => (
                      <li key={idx} className="flex gap-2.5 items-start">
                        <span className="font-mono text-[11px] text-terracotta-medium font-bold pt-0.5">
                          {idx + 1}.
                        </span>
                        <p className="font-sans text-xs sm:text-sm text-sage-dark/90 leading-relaxed font-light">
                          {lesson}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Read date if any */}
                {selectedBook.startDate && (
                  <p className="font-mono text-[9px] text-sage-dark/50 text-right italic pt-4 border-t border-earth-beige/50">
                    Began reading: {selectedBook.startDate}
                  </p>
                )}
              </motion.div>
            ) : (
              <div className="bg-white/40 border border-earth-beige rounded-3xl p-8 text-center text-sage-dark/50 italic font-light text-sm">
                Select a book to inspect notes and lessons.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ================= ADD BOOK MODAL ================= */}
      {isAdding && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-earth-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-earth-sand rounded-3xl border border-earth-beige w-full max-w-xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-earth-beige/30 border-b border-earth-beige flex justify-between items-center">
              <div className="flex items-center gap-2 text-sage-dark">
                <BookOpen size={18} />
                <h3 className="font-serif text-lg font-bold">Register New Book Entry</h3>
              </div>
              <button
                onClick={() => setIsAdding(false)}
                className="p-1.5 rounded-full hover:bg-earth-beige text-sage-dark hover:text-earth-dark focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateBook} className="p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Book Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Walden"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                  />
                </div>

                {/* Author */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Author</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Henry David Thoreau"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Status */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Reading Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                  >
                    <option value="reading">Currently Reading</option>
                    <option value="completed">Completed / Read</option>
                    <option value="wishlist">Wishlist / Backlog</option>
                  </select>
                </div>

                {/* Progress */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">
                    Progress ({status === 'completed' ? 100 : status === 'wishlist' ? 0 : progress}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    disabled={status !== 'reading'}
                    value={status === 'completed' ? 100 : status === 'wishlist' ? 0 : progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full h-1.5 bg-earth-beige rounded-lg appearance-none cursor-pointer accent-sage-dark disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Cover Color Preset Selector */}
              <div className="space-y-2">
                <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium block">Cover Aesthetic Style</label>
                <div className="grid grid-cols-3 gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setCoverColor(c.value)}
                      className={`px-3 py-1.5 rounded-lg font-sans text-[10px] border text-center font-medium transition-all ${
                        coverColor === c.value
                          ? 'border-earth-dark bg-earth-beige/50 font-semibold'
                          : 'border-earth-beige/50 bg-white hover:border-sage-medium'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Favourite Quote */}
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Favorite Quote (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. I went to the woods because I wished to live deliberately..."
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none"
                />
              </div>

              {/* Lessons Learned */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-medium">Lessons Learned</label>
                  <span className="font-mono text-[9px] text-sage-dark/50">One lesson per line</span>
                </div>
                <textarea
                  rows={4}
                  required
                  placeholder="e.g. Living in solitude allows self-reflection.&#10;Simplifying physical possessions clarifies mental focus.&#10;Direct interaction with nature yields practical humility."
                  value={lessonsString}
                  onChange={(e) => setLessonsString(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none resize-none"
                />
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-earth-beige flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 bg-transparent hover:bg-earth-beige/40 text-sage-dark rounded-xl font-sans text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-submit-book"
                  className="px-5 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-300 shadow-sm cursor-pointer"
                >
                  Save Book Details
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
