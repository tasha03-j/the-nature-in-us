import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Compass, Sparkles, Search, Clock, Tag, Leaf, Users, Heart } from 'lucide-react';
import { JournalPost, Book, SiteSettings } from '../types';

interface HomeTabProps {
  posts: JournalPost[];
  currentReads: Book[];
  onReadPost: (post: JournalPost) => void;
  onNavigate: (tab: 'home' | 'about' | 'journal' | 'reading' | 'contact') => void;
  siteSettings?: SiteSettings;
}

export default function HomeTab({ posts, currentReads, onReadPost, onNavigate, siteSettings = {} }: HomeTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const heroTitle = siteSettings.homepageHeroTitle || (
    <>
      Exploring how humans can live{' '}
      <span className="text-sage-dark italic font-semibold">more regeneratively</span>,{' '}
      <span className="text-terracotta-dark italic font-semibold">more thoughtfully</span>, and closer to{' '}
      <span className="text-sage-dark font-semibold underline decoration-sage-medium/40 decoration-wavy underline-offset-8">nature</span>.
    </>
  );

  const heroIntro = siteSettings.homepageHeroIntro || (
    <span className="space-y-4 block">
      <span>
        A living journal documenting lessons from ecology, sustainability, psychology, nutrition, culture, books, communities, regenerative living and everyday observations.
      </span>
      <br /><br />
      <span className="block italic text-sage-dark/80 font-serif">
        Every article is based on genuine experiences, curiosity, research and reflection rather than trends.
      </span>
    </span>
  );

  const heroImageUrl = siteSettings.homepageHeroImageUrl || "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80";

  // Dynamic category lists from posts
  const dynamicCategories = Array.from(new Set(posts.map(p => p.category).filter(Boolean)));
  const categories = ['all', ...dynamicCategories];

  // Filters posts
  const filteredPosts = posts.filter(post => {
    const matchesSearch = 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Spotlight article
  const spotlightPost = posts.find(p => p.isFeatured) || posts[0];
  
  // Latest articles (excluding spotlight)
  const latestPosts = spotlightPost 
    ? filteredPosts.filter(p => p.id !== spotlightPost.id)
    : filteredPosts;

  return (
    <div className="space-y-16 md:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-earth-beige/60 bg-earth-beige/20 shadow-sm">
        <div className="grid md:grid-cols-12 gap-0 items-stretch">
          {/* Headline & Intro Text */}
          <div className="md:col-span-7 p-8 md:p-14 lg:p-16 flex flex-col justify-center space-y-6 md:space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-light text-sage-dark font-mono text-xs w-fit"
            >
              <Compass size={12} className="animate-spin-slow" />
              <span>A Regenerative Living Log</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.15] text-earth-dark"
            >
              {heroTitle}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="font-sans text-base sm:text-lg leading-relaxed text-sage-dark/90 font-light"
            >
              {heroIntro}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <button
                onClick={() => onNavigate('journal')}
                id="hero-btn-journal"
                className="group px-6 py-3 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-medium tracking-wide shadow-sm hover:shadow transition-all duration-300 flex items-center gap-2 cursor-pointer"
              >
                {siteSettings.homepageHeroButtonText || 'Enter the Journal'}
                <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform duration-300" />
              </button>
              <button
                onClick={() => onNavigate('about')}
                id="hero-btn-about"
                className="px-6 py-3 bg-transparent hover:bg-earth-beige/50 text-sage-dark border border-sage-medium/40 rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-300 cursor-pointer"
              >
                {siteSettings.homepageHeroStoryButtonText || 'Read My Story'}
              </button>
            </motion.div>
          </div>

          {/* Large Nature Photograph */}
          <div className="md:col-span-5 relative min-h-[300px] md:min-h-full overflow-hidden">
            <motion.img
              initial={{ scale: 1.05, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2 }}
              src={heroImageUrl}
              alt="Serene sunlight filtering through a pine forest canopy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover select-none"
            />
            {/* Soft decorative gradient overlay for blending */}
            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-earth-sand via-transparent to-transparent opacity-10 md:opacity-20 pointer-events-none" />
          </div>
        </div>
      </section>

      {/* "What You'll Find Here" Section */}
      <section className="max-w-5xl mx-auto space-y-8">
        <div className="border-b border-earth-beige/55 pb-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-terracotta-dark font-semibold block mb-1">Curation</span>
          <h3 className="font-serif text-2xl md:text-3xl font-medium text-earth-dark">What You'll Find Here</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'Ecology & Regeneration',
              description: 'Stories about forests, biodiversity, ecosystems, climate, farming and our relationship with nature.',
              icon: Leaf,
              color: 'bg-sage-light/40 text-sage-dark border-sage-medium/20'
            },
            {
              title: 'Community & Culture',
              description: 'Lessons from villages, communities, traditions, volunteering and meaningful human connection.',
              icon: Users,
              color: 'bg-earth-beige/35 text-earth-dark border-earth-beige/65'
            },
            {
              title: 'Health & Human Behaviour',
              description: 'Nutrition, psychology, wellbeing, habits, behaviour and how humans flourish.',
              icon: Heart,
              color: 'bg-terracotta-light/35 text-terracotta-dark border-terracotta-medium/20'
            },
            {
              title: 'Books, Ideas & Reflections',
              description: 'Books, essays, philosophy, research and reflections shaping how we think.',
              icon: BookOpen,
              color: 'bg-sage-light/20 text-sage-dark border-sage-medium/10'
            }
          ].map((card, i) => {
            const IconComponent = card.icon;
            return (
              <motion.div
                key={i}
                whileHover={{ y: -4 }}
                className="bg-white border border-earth-beige/65 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-sage-medium/40 hover:shadow-xs transition-all duration-300"
              >
                <div className="space-y-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${card.color}`}>
                    <IconComponent size={18} />
                  </div>
                  <h4 className="font-serif text-sm font-semibold text-earth-dark leading-tight">{card.title}</h4>
                  <p className="font-sans text-xs sm:text-sm leading-relaxed text-sage-dark/80 font-light">{card.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Magazine Shell: Search, Categories & Articles Grid */}
      <section className="max-w-5xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-earth-beige/55 pb-6">
          <div className="space-y-1.5">
            <span className="font-mono text-xs uppercase tracking-widest text-terracotta-dark font-semibold">The Logbook</span>
            <h3 className="font-serif text-3xl font-medium text-earth-dark">Magazine Journal</h3>
          </div>

          {/* Modern Magazine Search Box & Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:max-w-md">
            <div className="relative flex-grow">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
                <Search size={15} />
              </span>
              <input
                type="text"
                placeholder="Search articles & logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-earth-beige/80 focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none placeholder:text-sage-dark/30 text-earth-dark shadow-xs"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Category Chips Scrollbar */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-sans transition-all duration-300 border whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-sage-dark text-earth-sand border-sage-dark font-medium shadow-sm'
                    : 'bg-white text-sage-dark border-earth-beige hover:border-sage-medium/40'
                }`}
              >
                {cat === 'all' ? 'All Logs' : cat}
              </button>
            ))}
          </div>
        )}

        {posts.length === 0 ? (
          /* Pristine empty state for new site deployments */
          <div className="py-16 text-center max-w-lg mx-auto bg-white border border-earth-beige/50 rounded-3xl p-8 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-sage-light/50 text-sage-dark flex items-center justify-center mx-auto mb-4">
              <Compass size={22} className="animate-pulse" />
            </div>
            <h4 className="font-serif text-xl font-semibold text-earth-dark mb-2">A Pristine Space</h4>
            <p className="font-sans text-sm text-sage-dark/70 font-light leading-relaxed mb-6">
              Welcome to my digital clearing. I am preparing to write and share reflections on ecology, community, and my upcoming journey at Sadhana Forest.
            </p>
            <div className="p-3.5 bg-earth-beige/25 rounded-xl border border-earth-beige/50 font-mono text-[10px] text-sage-dark/80 mb-2">
              Are you the administrator? Access <a href="/admin" className="underline font-bold text-sage-dark hover:text-earth-dark">/admin</a> to set up your master login and publish your first entry.
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Spotlight Banner (Hero Post) */}
            {spotlightPost && selectedCategory === 'all' && !searchTerm && (
              <div className="space-y-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sage-dark/60 font-semibold block">Spotlight Feature</span>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => onReadPost(spotlightPost)}
                  className="group cursor-pointer bg-white rounded-3xl overflow-hidden border border-earth-beige/70 hover:border-sage-medium/40 shadow-xs hover:shadow-md transition-all duration-300 grid md:grid-cols-12 gap-0"
                >
                  <div className="md:col-span-6 relative h-56 md:h-full min-h-[250px] overflow-hidden">
                    <img
                      src={spotlightPost.featuredImage}
                      alt={spotlightPost.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4 bg-earth-sand/95 backdrop-blur-xs px-2.5 py-1 rounded-full font-mono text-[9px] text-sage-dark border border-earth-beige/40 font-semibold">
                      {spotlightPost.category}
                    </div>
                  </div>

                  <div className="md:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 font-mono text-[11px] text-sage-dark/60">
                        <span>{spotlightPost.date}</span>
                        <span>•</span>
                        <span>{spotlightPost.readTime}</span>
                      </div>
                      <h4 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-earth-dark group-hover:text-sage-dark transition-colors duration-300 leading-tight">
                        {spotlightPost.title}
                      </h4>
                      <p className="font-sans text-sm sm:text-base leading-relaxed text-sage-dark/85 line-clamp-4 font-light">
                        {spotlightPost.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-xs text-terracotta-dark font-semibold mt-8 group-hover:underline decoration-terracotta-medium underline-offset-4">
                      <span>Read spotlight entry</span>
                      <ArrowRight size={14} className="transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Latest Articles Grid */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-earth-beige/40 pb-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sage-dark/60 font-semibold">
                  {searchTerm || selectedCategory !== 'all' ? 'Filtered Search Results' : 'Latest Written Logs'}
                </span>
                <span className="font-mono text-[10px] text-sage-dark/50">{filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}</span>
              </div>

              {latestPosts.length === 0 ? (
                <div className="py-12 text-center text-sage-dark/40 font-sans text-xs font-light">
                  No logs match your filter criteria. Try adjusting search queries.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {latestPosts.map((post) => (
                    <motion.article
                      key={post.id}
                      whileHover={{ y: -4 }}
                      onClick={() => onReadPost(post)}
                      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-earth-beige/65 hover:border-sage-medium/35 shadow-xs hover:shadow-sm transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        {/* Article Image Card wrapper */}
                        <div className="relative aspect-video overflow-hidden bg-earth-beige/10">
                          <img
                            src={post.featuredImage}
                            alt={post.title}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3 bg-earth-sand/90 backdrop-blur-xs px-2 py-0.5 rounded font-mono text-[8px] uppercase tracking-wider text-sage-dark border border-earth-beige/30 font-semibold">
                            {post.category}
                          </div>
                        </div>

                        {/* Article Details */}
                        <div className="p-5 space-y-3">
                          <div className="flex items-center gap-2 font-mono text-[10px] text-sage-dark/50">
                            <span>{post.date}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5"><Clock size={9} /> {post.readTime}</span>
                          </div>

                          <h5 className="font-serif text-lg font-semibold text-earth-dark group-hover:text-sage-dark transition-colors duration-300 leading-snug line-clamp-2">
                            {post.title}
                          </h5>

                          <p className="font-sans text-xs sm:text-sm leading-relaxed text-sage-dark/75 line-clamp-3 font-light">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>

                      {/* Read Link */}
                      <div className="p-5 pt-0">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-terracotta-dark font-bold group-hover:underline decoration-terracotta-medium underline-offset-4">
                          <span>Read Log</span>
                          <ArrowRight size={11} className="transform group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Reading Showcase */}
      {currentReads.length > 0 && (
        <section className="max-w-4xl mx-auto space-y-8">
          <div className="flex justify-between items-end border-b border-earth-beige pb-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-sage-dark font-medium font-mono">Current Lessons</span>
              <h3 className="font-serif text-2xl font-medium mt-1">From the Bookshelf</h3>
            </div>
            <button
              onClick={() => onNavigate('reading')}
              id="bookshelf-see-all"
              className="group font-mono text-xs uppercase tracking-widest text-sage-dark hover:text-earth-dark flex items-center gap-1.5 transition-colors focus:outline-none"
            >
              My Bookshelf
              <ArrowRight size={12} className="transform group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {currentReads.slice(0, 2).map((book) => (
              <div
                key={book.id}
                className="bg-white p-6 rounded-2xl border border-earth-beige/80 flex flex-col justify-between hover:border-sage-medium/30 transition-all duration-300 shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 font-mono text-[10px] text-sage-dark bg-sage-light/60 px-2 py-0.5 rounded-full">
                      <BookOpen size={10} />
                      <span>Currently Reading</span>
                    </div>
                    <span className="font-mono text-xs text-sage-dark/60">{book.progress}% complete</span>
                  </div>

                  <div>
                    <h4 className="font-serif text-lg font-bold text-earth-dark">{book.title}</h4>
                    <p className="font-sans text-xs text-sage-dark/60 italic">{book.author}</p>
                  </div>

                  {book.quote && (
                    <blockquote className="border-l-2 border-terracotta-medium pl-3 py-0.5 font-serif text-xs italic text-sage-dark bg-terracotta-light/40 rounded-r pr-2 py-2">
                      "{book.quote}"
                    </blockquote>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-earth-beige/50">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-sage-dark/80 font-semibold mb-1 flex items-center gap-1">
                    <Sparkles size={10} className="text-terracotta-medium" /> Key Insight
                  </p>
                  <p className="font-sans text-xs text-sage-dark/95 leading-relaxed font-light">
                    {book.lessons && book.lessons.length > 0 ? book.lessons[0] : 'Insight pending.'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Philosophy Callout (Warm Paper Card) */}
      <section className="max-w-3xl mx-auto">
        <div className="bg-earth-beige/40 rounded-2xl border border-earth-beige p-8 text-center space-y-4">
          <p className="font-serif italic text-lg sm:text-xl text-sage-dark max-w-xl mx-auto leading-relaxed">
            "{siteSettings.quoteText || "We speak to fill the empty space, but when we close our lips, we realize how much energy we waste trying to project an image of ourselves."}"
          </p>
          <div className="w-6 h-[1px] bg-terracotta-medium mx-auto my-3" />
          <p className="font-mono text-xs uppercase tracking-widest text-sage-dark/70">
            {siteSettings.quoteAuthor || "From the Journal Entry on Mauna"}
          </p>
        </div>
      </section>
    </div>
  );
}
