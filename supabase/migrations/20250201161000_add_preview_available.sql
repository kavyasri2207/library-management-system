-- Add preview_available column to books table
ALTER TABLE public.books 
ADD COLUMN preview_available BOOLEAN DEFAULT false;

-- Update some sample books to have preview available
UPDATE public.books 
SET preview_available = true 
WHERE title IN (
  'The Great Gatsby',
  'Pride and Prejudice', 
  '1984',
  'To Kill a Mockingbird',
  'Murder on the Orient Express',
  'The Da Vinci Code'
);
