-- Update some books to have preview_available = true
UPDATE books 
SET preview_available = true 
WHERE title ILIKE '%gatsby%' 
   OR title ILIKE '%mockingbird%' 
   OR title ILIKE '%1984%' 
   OR title ILIKE '%pride%' 
   OR title ILIKE '%prejudice%'
   OR title ILIKE '%harry potter%'
   OR title ILIKE '%lord of the rings%'
   OR title ILIKE '%hobbit%';
