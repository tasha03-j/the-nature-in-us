import { JournalPost, Book, SiteSettings } from '../types';
import { INITIAL_POSTS, INITIAL_BOOKS } from '../data';

export type BlogSourceType = 'local' | 'sheet';

export interface BlogConfig {
  source: BlogSourceType;
  sheetId: string;
}

// Read initial config from Vite environment variables or local storage overrides
export function getBlogConfig(): BlogConfig {
  const savedConfig = localStorage.getItem('ashvi_blog_config');
  if (savedConfig) {
    try {
      return JSON.parse(savedConfig);
    } catch {
      // ignore parsing error
    }
  }

  return {
    source: ((import.meta as any).env?.VITE_BLOG_SOURCE as BlogSourceType) || 'local',
    sheetId: (import.meta as any).env?.VITE_GOOGLE_SHEET_ID || '',
  };
}

export function saveBlogConfig(config: BlogConfig) {
  localStorage.setItem('ashvi_blog_config', JSON.stringify(config));
}

/**
 * Normalizes string keys to match them robustly regardless of casing, spacing, or punctuation.
 */
function normalizeKey(str: string): string {
  return str.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

/**
 * Fetches JSON table data from a specific worksheet of a published Google Sheet.
 */
async function fetchGoogleSheetData(sheetId: string, sheetName?: string): Promise<{ cols: any[]; rows: any[] } | null> {
  const nameParam = sheetName ? `&sheet=${encodeURIComponent(sheetName)}` : '';
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json${nameParam}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`Failed to fetch sheet "${sheetName || 'Default'}". Status: ${response.status}`);
      return null;
    }

    const text = await response.text();
    const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);/);
    if (!match || !match[1]) {
      console.warn(`Could not parse JSON wrapper for sheet "${sheetName || 'Default'}".`);
      return null;
    }

    const json = JSON.parse(match[1]);
    if (json.status === 'error') {
      console.warn(`Google Sheet returned error for "${sheetName || 'Default'}":`, json.errors);
      return null;
    }

    return json.table;
  } catch (err) {
    console.error(`Fetch error for sheet "${sheetName || 'Default'}":`, err);
    return null;
  }
}

/**
 * Maps standard rows using a column definition index mapper.
 */
function mapRowsToObjects(table: { cols: any[]; rows: any[] }): any[] {
  const cols = table.cols || [];
  const rows = table.rows || [];

  // Create a map of normalized column names to their 0-indexed position
  const headerMap: { [key: string]: number } = {};
  cols.forEach((col, idx) => {
    if (col && col.label) {
      const normalized = normalizeKey(col.label);
      if (normalized) {
        headerMap[normalized] = idx;
      }
    }
  });

  return rows.map((row: any, rowIndex: number) => {
    const cells = row.c || [];
    
    // Helper to fetch cell value by column name or its aliases
    const getVal = (aliases: string[]): string => {
      for (const alias of aliases) {
        const norm = normalizeKey(alias);
        const colIdx = headerMap[norm];
        if (colIdx !== undefined) {
          const cell = cells[colIdx];
          if (cell) {
            return cell.v !== undefined && cell.v !== null ? String(cell.v) : '';
          }
        }
      }
      return '';
    };

    return {
      getVal,
      rowIndex,
      cellsLength: cells.length
    };
  });
}

/**
 * Dynamically fetches and parses the Posts worksheet.
 */
export async function fetchBlogPostsFromSheet(sheetId: string): Promise<JournalPost[]> {
  // Try fetching the specific "Posts" worksheet first, then fallback to default worksheet
  let table = await fetchGoogleSheetData(sheetId, 'Posts');
  if (!table) {
    table = await fetchGoogleSheetData(sheetId);
  }

  if (!table || !table.rows || table.rows.length === 0) {
    return INITIAL_POSTS;
  }

  const mapped = mapRowsToObjects(table);

  return mapped.map((row) => {
    const title = row.getVal(['Title']) || 'Untitled Post';
    const id = row.getVal(['ID', 'Id']) || `post-${row.rowIndex}`;
    const slug = row.getVal(['Slug']) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const excerpt = row.getVal(['Excerpt', 'Description']) || '';
    const content = row.getVal(['Content', 'Body']) || 'No content written yet.';
    const category = row.getVal(['Category']) || 'Reflection';
    const date = row.getVal(['Date', 'PublishedAt']) || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const readTime = row.getVal(['ReadingTime', 'ReadTime', 'Time']) || '3 min read';
    
    // Handle Cover / Featured Image URL
    let featuredImage = row.getVal(['CoverImage', 'FeaturedImage', 'Image', 'Cover']);
    if (!featuredImage) {
      featuredImage = 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80';
    }

    // Is Featured? Supports "true", "yes", "1"
    const featuredStr = normalizeKey(row.getVal(['Featured', 'IsFeatured']));
    const isFeatured = featuredStr === 'true' || featuredStr === 'yes' || featuredStr === '1';

    // Tags
    const tagsString = row.getVal(['Tags', 'TagList']);
    const tags = tagsString 
      ? tagsString.split(',').map((t: string) => t.trim()).filter(Boolean) 
      : ['Reflection'];

    const author = row.getVal(['Author']) || 'Ashvi';
    const seoTitle = row.getVal(['SEOTitle', 'Seo Title']) || title;
    const seoDescription = row.getVal(['SEODescription', 'Seo Description']) || excerpt;

    return {
      id,
      title,
      slug,
      excerpt,
      content,
      category,
      date,
      readTime,
      featuredImage,
      isFeatured,
      tags,
      author,
      seoTitle,
      seoDescription
    };
  });
}

/**
 * Dynamically fetches and parses the Settings worksheet (Key-Value structure).
 */
export async function fetchSiteSettingsFromSheet(sheetId: string): Promise<SiteSettings> {
  const table = await fetchGoogleSheetData(sheetId, 'Settings');
  const settings: SiteSettings = {};

  if (!table || !table.rows || table.rows.length === 0) {
    return settings;
  }

  // The Settings worksheet is expected to be a Key-Value pair list
  const mapped = mapRowsToObjects(table);
  mapped.forEach((row) => {
    const rawKey = row.getVal(['Key', 'SettingName', 'Name']);
    const rawVal = row.getVal(['Value', 'Val', 'SettingValue']);
    
    if (rawKey && rawVal !== undefined) {
      const camelKey = rawKey.trim();
      // Safely assign to settings
      (settings as any)[camelKey] = rawVal;
    }
  });

  return settings;
}

/**
 * Dynamically fetches and parses the Books worksheet.
 */
export async function fetchBooksFromSheet(sheetId: string): Promise<Book[]> {
  const table = await fetchGoogleSheetData(sheetId, 'Books');
  if (!table || !table.rows || table.rows.length === 0) {
    return INITIAL_BOOKS;
  }

  const mapped = mapRowsToObjects(table);

  return mapped.map((row) => {
    const title = row.getVal(['Title']) || 'Untitled Book';
    const author = row.getVal(['Author']) || 'Unknown Author';
    const id = row.getVal(['ID', 'Id']) || `book-${row.rowIndex}`;
    
    // Cover Color Theme
    let coverColor = row.getVal(['CoverColor', 'Color', 'Style']);
    if (!coverColor) {
      coverColor = 'bg-emerald-950 text-emerald-100 border-l-emerald-800';
    }

    // Status: 'reading' | 'completed' | 'wishlist'
    let statusVal = normalizeKey(row.getVal(['Status', 'State']));
    let status: 'reading' | 'completed' | 'wishlist' = 'reading';
    if (statusVal === 'completed' || statusVal === 'read') {
      status = 'completed';
    } else if (statusVal === 'wishlist' || statusVal === 'backlog' || statusVal === 'wanttoread') {
      status = 'wishlist';
    }

    // Progress percentage
    const progressVal = parseFloat(row.getVal(['Progress', 'Percent'])) || 0;
    const progress = status === 'completed' ? 100 : status === 'wishlist' ? 0 : Math.min(100, Math.max(0, progressVal));

    // Lessons (Newline separated)
    const lessonsString = row.getVal(['Lessons', 'KeyTakeaways', 'Takeaways']);
    const lessons = lessonsString 
      ? lessonsString.split('\n').map((item: string) => item.trim()).filter(Boolean) 
      : ['No key insights written down yet.'];

    const quote = row.getVal(['Quote', 'FavoriteQuote']) || undefined;
    const startDate = row.getVal(['StartDate', 'DateBegan']) || undefined;

    return {
      id,
      title,
      author,
      coverColor,
      status,
      progress,
      lessons,
      quote,
      startDate
    };
  });
}
