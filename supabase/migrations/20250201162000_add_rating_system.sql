-- Add rating columns to books table
ALTER TABLE public.books 
ADD COLUMN average_rating DECIMAL(3,2) DEFAULT 0.00,
ADD COLUMN rating_count INTEGER DEFAULT 0;

-- Create user_ratings table to track individual ratings
CREATE TABLE public.user_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, book_id)
);

-- Enable RLS for user_ratings
ALTER TABLE public.user_ratings ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_ratings
CREATE POLICY "Users can view all ratings" ON public.user_ratings FOR SELECT USING (true);
CREATE POLICY "Users can create their own ratings" ON public.user_ratings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own ratings" ON public.user_ratings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own ratings" ON public.user_ratings FOR DELETE USING (auth.uid() = user_id);

-- Function to update book average rating
CREATE OR REPLACE FUNCTION public.update_book_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update the average rating and count for the book
  UPDATE public.books
  SET 
    average_rating = (
      SELECT COALESCE(AVG(rating), 0) 
      FROM public.user_ratings 
      WHERE book_id = NEW.book_id
    ),
    rating_count = (
      SELECT COUNT(*) 
      FROM public.user_ratings 
      WHERE book_id = NEW.book_id
    )
  WHERE id = NEW.book_id;
  
  RETURN NEW;
END;
$$;

-- Create trigger to update book rating when ratings change
CREATE TRIGGER on_rating_change
  AFTER INSERT OR UPDATE OR DELETE ON public.user_ratings
  FOR EACH ROW EXECUTE FUNCTION public.update_book_rating();

-- Add trigger for updated_at on user_ratings
CREATE TRIGGER update_user_ratings_updated_at
  BEFORE UPDATE ON public.user_ratings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Insert some sample ratings for existing books
INSERT INTO public.user_ratings (user_id, book_id, rating, review) VALUES
-- Sample ratings for The Great Gatsby
((SELECT id FROM public.profiles LIMIT 1), (SELECT id FROM public.books WHERE title = 'The Great Gatsby' LIMIT 1), 5, 'A timeless classic! Fitzgerald''s prose is absolutely beautiful.'),
((SELECT id FROM public.profiles OFFSET 1 LIMIT 1), (SELECT id FROM public.books WHERE title = 'The Great Gatsby' LIMIT 1), 4, 'Great story about the American Dream. A bit melancholic but brilliant.'),
((SELECT id FROM public.profiles OFFSET 2 LIMIT 1), (SELECT id FROM public.books WHERE title = 'The Great Gatsby' LIMIT 1), 5, 'One of my favorite books of all time!'),

-- Sample ratings for 1984
((SELECT id FROM public.profiles LIMIT 1), (SELECT id FROM public.books WHERE title = '1984' LIMIT 1), 5, 'Chilling and prophetic. Orwell was a visionary!'),
((SELECT id FROM public.profiles OFFSET 1 LIMIT 1), (SELECT id FROM public.books WHERE title = '1984' LIMIT 1), 4, 'Dark but important. Everyone should read this.'),
((SELECT id FROM public.profiles OFFSET 2 LIMIT 1), (SELECT id FROM public.books WHERE title = '1984' LIMIT 1), 5, 'Mind-blowing dystopian fiction. Still relevant today.'),

-- Sample ratings for Pride and Prejudice
((SELECT id FROM public.profiles LIMIT 1), (SELECT id FROM public.books WHERE title = 'Pride and Prejudice' LIMIT 1), 4, 'Beautiful romance with witty dialogue. Elizabeth is amazing!'),
((SELECT id FROM public.profiles OFFSET 1 LIMIT 1), (SELECT id FROM public.books WHERE title = 'Pride and Prejudice' LIMIT 1), 5, 'The ultimate romance novel! Darcy and Elizabeth forever!'),
((SELECT id FROM public.profiles OFFSET 2 LIMIT 1), (SELECT id FROM public.books WHERE title = 'Pride and Prejudice' LIMIT 1), 3, 'Good but a bit slow in parts. Classic though.');
