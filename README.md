# 🌿 The Nature in Us — Dynamic Publishing Platform

Welcome to **The Nature in Us**, a highly stylized, professional, and lightweight personal publishing platform. This application is engineered to be **100% free, future-proof, easy to maintain**, and requires **zero coding after deployment**. 

By utilizing **Google Sheets as a serverless CMS**, you can draft, publish, and edit articles, adjust site-wide typography settings, and update reading books directly from your phone or laptop.

---

## 🎨 Design Philosophy & Aesthetic Core
- **Swiss-Modernist Grid Layout**: Utilizing generous negative space, sophisticated typography combinations, and subtle hover animations.
- **Eye-Safe Organic Palettes**: Soft off-whites, organic warm grays, deep sage greens, and warm terracottas.
- **Desktop-First Precision**: Dynamic responsive stages designed for modern ultra-wide monitors down to standard mobile touch targets.

---

## 🏗️ Architecture Overview
The platform is built on a modern, decoupled front-end architecture using **React (v19)**, **TypeScript**, and **Tailwind CSS**. 

Instead of heavy SQL databases or costly CMS providers, the app integrates a column-agnostic Google Sheets parser that handles raw visualizations securely. If you decide to migrate to other headless CMS providers in the future, the data-fetching layer is fully isolated inside `src/lib/blogService.ts`.

---

## 📊 Google Sheets CMS Setup Guide
You can run this platform entirely free by turning a standard Google Spreadsheet into your dynamic API database.

### 1. Create your Google Sheet
Create a new Google Sheet and add three worksheets (tabs) named exactly:
1. `Posts` (for blog articles)
2. `Settings` (for global title, bio, images, and links)
3. `Books` (for your interactive bookshelf)

### 2. Worksheet Columns Specification

#### Tab 1: `Posts`
Ensure the first row contains these exact column names (order does not matter, the parser is case and space-insensitive):
* **ID**: Unique identifier (e.g. `1`, `2`, `3`)
* **Title**: The title of your article
* **Slug**: URL-friendly string (e.g. `regenerative-living-forestry`)
* **Excerpt**: A 1-2 sentence preview text shown in the cards
* **Content**: The main body of your article (supports Rich Text Blocks - see formatting below)
* **Category**: One of `Ecology & Community`, `Reflections`, or `Books & Lessons`
* **Tags**: Comma-separated search terms (e.g. `Ecology, Forestry, Slow Living`)
* **Date**: Human-readable publishing date (e.g. `July 21, 2026`)
* **Reading Time**: Read duration (e.g. `5 min read`)
* **Cover Image**: Absolute URL to a cover image (supports Unsplash, Imgur, etc.)
* **Featured**: Set to `TRUE` for the main hero slot, otherwise `FALSE`
* **Author**: Name of the writer (e.g. `Ashvi`)
* **SEO Title**: Custom meta-title for search engines
* **SEO Description**: Custom search snippet description

#### Tab 2: `Settings`
Create these columns:
* **Key**: The identifier key
* **Value**: The corresponding string/URL value

Add these row keys exactly (one per row):
* `siteName`: E.g. `The Nature in Us`
* `heroTitle`: Main greeting headline
* `heroIntro`: Landing page introductory paragraph
* `heroImage`: Portrait/banner photo URL
* `heroPrimaryButtonText`: Main button text (e.g. `Read the Journal`)
* `heroSecondaryButtonText`: Secondary button (e.g. `About Me`)
* `heroQuoteText`: Handpicked blockquote displayed on home tab
* `heroQuoteAuthor`: Credit for the home quote
* `aboutTitle`: Heading for your story page
* `aboutParagraph1`: First paragraph of your bio
* `aboutParagraph2`: Second paragraph of your bio
* `aboutParagraph3`: Third paragraph of your bio
* `aboutPortraitUrl`: Secondary bio image URL
* `aboutPortraitQuote`: Bio image caption / quote
* `aboutInstagramUrl`: Link to Instagram
* `aboutPinterestUrl`: Link to Pinterest
* `aboutSubstackUrl`: Link to Substack / Newsletter
* `readingIntro`: Intro text for the Bookshelf page
* `contactIntro`: Intro text for the Contact form page
* `contactPhysicalBase`: Location label (e.g. `Tropical Dry Evergreen Forest`)
* `contactEmailAddress`: Professional contact email

#### Tab 3: `Books`
Create these columns:
* **Title**: E.g. `Braiding Sweetgrass`
* **Author**: E.g. `Robin Wall Kimmerer`
* **Category**: E.g. `Ecology`
* **Status**: E.g. `Currently Reading` or `Completed`
* **Review**: E.g. `A beautiful reflection on indigenous wisdom and plant ecology.`
* **Cover Image**: URL to book thumbnail

---

## 📝 Rich Text Content Block Formatting
You don't need markdown editors or compilers. When writing article content in the `Content` cell of your Google Sheet, separate paragraphs with two newlines (`Enter` twice). 

The platform supports advanced, beautiful media embeds automatically:

* **Headers**: Start a paragraph with `## ` or `### `
  ```text
  ## Our Relationship with Soil
  ```
* **Blockquotes**: Start a paragraph with `> `
  ```text
  > "In forest living, time is measured not by clocks, but by cycles of rainfall."
  ```
* **Unordered Lists**: Start lines with `- ` or `* `
  ```text
  - Understanding mycelial networks
  - Composting with leaf mold
  - Reintroducing native dry-evergreen shrubs
  ```
* **Inline Captioned Images**: Embed rich graphics inside your post content using `[image:URL|Caption]`
  ```text
  [image:https://images.unsplash.com/photo-1502082553048-f009c37129b9|A dense canopy of native dry evergreen forest trees during monsoon season.]
  ```
* **Responsive YouTube Embeds**: Insert video lectures or audio logs directly with `[youtube:VIDEO_ID]`
  ```text
  [youtube:dQw4w9WgXcQ]
  ```

---

## ⚡ 1-Click Vercel Deployment Guide

To deploy your blog on Vercel:

1. Click **Publish to the Web** in your Google Sheet (`File > Share > Publish to the Web > Entire Document > Publish`).
2. Copy the Sheet ID from the URL: `https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit`.
3. In your Vercel Project Dashboard, go to **Settings > Environment Variables** and add:
   * `VITE_BLOG_SOURCE` = `sheet`
   * `VITE_GOOGLE_SHEET_ID` = `YOUR_SPREADSHEET_ID`
4. Click **Deploy**. That's it! Any changes to the spreadsheet will reflect live instantly for your readers without any code redeployments or builds.

---

## 🔍 SEO, Sitemaps, & Dynamic RSS Feeds
- **Sitemaps**: Pre-built search-engine-ready sitemap available at `/sitemap.xml`.
- **Robots Policies**: Configured in `/robots.txt` to point search crawlers to the sitemap.
- **Dynamic Meta tags & JSON-LD**: The platform synchronizes the document header tags, canonical links, and Schema.org structured data dynamically in real time as readers browse different articles.
- **Dynamic RSS Export**: Readers can instantly subscribe or download an updated, valid XML RSS Feed (`/rss.xml`) directly from the Journal tab.

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Start local server on port 3000
npm run dev

# Check code for typescript issues
npm run lint

# Build production artifacts
npm run build
```
