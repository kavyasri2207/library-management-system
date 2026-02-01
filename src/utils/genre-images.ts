const genreMap: Record<string, string> = {
  "fiction": "https://images.unsplash.com/photo-1519682337058-a94d519337bc?q=80&w=1600&auto=format&fit=crop",
  "non-fiction": "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1600&auto=format&fit=crop",
  "nonfiction": "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1600&auto=format&fit=crop",
  "comedy": "https://images.unsplash.com/photo-1520975624749-7b683b25bdb9?q=80&w=1600&auto=format&fit=crop",
  "Comedy": "https://images.unsplash.com/photo-1520975624749-7b683b25bdb9?q=80&w=1600&auto=format&fit=crop",
  "comdey": "https://images.unsplash.com/photo-1520975624749-7b683b25bdb9?q=80&w=1600&auto=format&fit=crop",
  "fashion": "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1600&auto=format&fit=crop",
  "computer science": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1600&auto=format&fit=crop",
  "computerscience": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1600&auto=format&fit=crop",
  "cs": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1600&auto=format&fit=crop",
  "science & technology": "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1600&auto=format&fit=crop",
  "science and technology": "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1600&auto=format&fit=crop",
  "science": "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?q=80&w=1600&auto=format&fit=crop",
  "technology": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1600&auto=format&fit=crop",
  "romance": "https://images.unsplash.com/photo-1518105779142-d975f22f1b0b?q=80&w=1600&auto=format&fit=crop",
  "Romance": "https://images.unsplash.com/photo-1518105779142-d975f22f1b0b?q=80&w=1600&auto=format&fit=crop",
  "mystery": "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1600&auto=format&fit=crop",
  "biography": "https://images.unsplash.com/photo-1515165562835-c3b8c1e0f6a4?q=80&w=1600&auto=format&fit=crop",
  "Biography": "https://images.unsplash.com/photo-1515165562835-c3b8c1e0f6a4?q=80&w=1600&auto=format&fit=crop",
  "history": "https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=1600&auto=format&fit=crop",
  "fantasy": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop",
  "science fiction": "https://images.unsplash.com/photo-1462332420958-a05d1e002413?q=80&w=1600&auto=format&fit=crop",
  "sci-fi": "https://images.unsplash.com/photo-1462332420958-a05d1e002413?q=80&w=1600&auto=format&fit=crop",

  // Extra popular/likely categories
  "self-help": "https://images.unsplash.com/photo-1513863329456-8bedc4fb834f?q=80&w=1600&auto=format&fit=crop",
  "education": "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1600&auto=format&fit=crop",
  "business": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1600&auto=format&fit=crop",
  "health": "https://images.unsplash.com/photo-1514996937319-344454492b37?q=80&w=1600&auto=format&fit=crop",
  "horror": "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=1600&auto=format&fit=crop",
  "thriller": "https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1600&auto=format&fit=crop",
  "poetry": "https://images.unsplash.com/photo-1526312426976-593c242cce87?q=80&w=1600&auto=format&fit=crop",
  "kids": "https://images.unsplash.com/photo-1505673542671-24cb04b24587?q=80&w=1600&auto=format&fit=crop",

  // Generic fallback alias
  "other": "https://images.unsplash.com/photo-1519682577862-22b62b24e493?q=80&w=1600&auto=format&fit=crop"
};

export function getGenreImage(genre?: string) {
  const fallback = genreMap["fiction"];
  if (!genre) return fallback;
  const normalized = genre.toLowerCase().trim();
  if (genreMap[normalized]) return genreMap[normalized];
  const collapsed = normalized.replace(/\s|[-_]/g, "");
  if (genreMap[collapsed]) return genreMap[collapsed];
  const ampReplaced = normalized.replace(/&/g, "and");
  if (genreMap[ampReplaced]) return genreMap[ampReplaced];
  // Final dynamic fallback
  return `https://source.unsplash.com/1600x900/?${encodeURIComponent(normalized + " books")}`;
}
