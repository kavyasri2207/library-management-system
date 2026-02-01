-- Run this SQL in your Supabase dashboard SQL Editor
-- This will remove duplicate books (keeping the first entry)

-- First, let's see the duplicates
SELECT title, author, genre, COUNT(*) as duplicate_count
FROM public.books
GROUP BY title, author, genre
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;

-- Remove duplicates (keeping the one with the smallest id)
WITH ranked_books AS (
  SELECT 
    id,
    title,
    author,
    genre,
    ROW_NUMBER() OVER (PARTITION BY title, author, genre ORDER BY id ASC) as rn
  FROM public.books
)
DELETE FROM public.books
WHERE id IN (
  SELECT id FROM ranked_books WHERE rn > 1
);

-- Check remaining books
SELECT title, author, genre, COUNT(*) as count
FROM public.books
GROUP BY title, author, genre
ORDER BY title;
