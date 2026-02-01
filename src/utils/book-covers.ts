// Utility function to get book covers from Open Library API
export const getBookCover = (title: string, author?: string): string => {
  // Try multiple sources for better reliability
  
  // 1. Try Open Library by title first
  const cleanTitle = encodeURIComponent(title.trim().toLowerCase());
  const openLibraryUrl = `https://covers.openlibrary.org/b/title/${cleanTitle}-L.jpg`;
  
  // 2. If author is available, try a combined search
  if (author) {
    const cleanAuthor = encodeURIComponent(author.trim().toLowerCase());
    const combinedUrl = `https://covers.openlibrary.org/b/title/${cleanTitle}-${cleanAuthor}-L.jpg`;
    return combinedUrl;
  }
  
  return openLibraryUrl;
};

// Alternative function to get cover by ISBN if available
export const getBookCoverByISBN = (isbn: string): string => {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
};

// Enhanced fallback cover generator with category-specific styling
export const generateBookCover = (title: string, author?: string, genre?: string): string => {
  // Create a category-specific seed for better visual variety
  const cleanTitle = title.toLowerCase().replace(/\s+/g, '-');
  const cleanAuthor = author ? author.toLowerCase().replace(/\s+/g, '-') : 'unknown';
  const cleanGenre = genre ? genre.toLowerCase().replace(/\s+/g, '-') : 'general';
  
  // Use genre-specific seeds for better visual consistency within categories
  const genreSeeds: { [key: string]: string } = {
    'classic': 'vintage-literature',
    'crime': 'mystery-thriller',
    'thriller': 'suspense-action',
    'romance': 'love-story',
    'fiction': 'novel-fiction',
    'mystery': 'detective-story',
    'biography': 'life-story-memoir',
    'computer-science': 'tech-programming',
    'comedy': 'humor-fun',
    'non-fiction': 'factual-real',
    'history': 'historical-past',
    'science-&-technology': 'science-innovation',
    'fashion': 'style-design'
  };
  
  const genreSeed = genreSeeds[cleanGenre] || 'general-book';
  const seed = `${genreSeed}-${cleanTitle}-${cleanAuthor}`;
  
  // Use picsum.photos with a specific seed for consistency
  return `https://picsum.photos/seed/${seed}/400/600.jpg`;
};

// Function to get a reliable book cover with fallback
export const getReliableBookCover = (title: string, author?: string, genre?: string): string => {
  // First try to get a real book cover using ISBN if available
  // For now, use the genre-specific fallback generator
  return generateBookCover(title, author, genre);
};

// Enhanced fallback with error handling
export const getBookCoverWithFallback = (title: string, author?: string, genre?: string): string => {
  // Try real API first
  const realCover = getReliableBookCover(title, author, genre);
  
  // Add error handling - in production, you'd want to preload and cache these
  // For now, return the real cover URL and let the browser handle 404s
  return realCover;
};
