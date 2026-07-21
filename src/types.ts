/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface JournalPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  readTime: string;
  featuredImage: string;
  isFeatured?: boolean;
  tags: string[];
  author?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface SiteSettings {
  homepageHeroTitle?: string;
  homepageHeroIntro?: string;
  homepageHeroButtonText?: string;
  homepageHeroButtonLink?: string;
  homepageHeroStoryButtonText?: string;
  homepageHeroStoryButtonLink?: string;
  homepageHeroImageUrl?: string;
  aboutStoryTitle?: string;
  aboutStoryText?: string;
  aboutInstagramUrl?: string;
  aboutInstagramHandle?: string;
  aboutImageUrl?: string;
  aboutImageQuote?: string;
  readingIntro?: string;
  contactEmail?: string;
  contactIntro?: string;
  contactPhone?: string;
  quoteText?: string;
  quoteAuthor?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverColor: string; // Tailwinds colors or hex codes
  status: 'reading' | 'completed' | 'wishlist';
  progress: number; // percentage 0-100
  lessons: string[];
  quote?: string;
  startDate?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
}
