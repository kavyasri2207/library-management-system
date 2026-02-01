-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  membership_type TEXT DEFAULT 'basic',
  membership_start_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create books table
CREATE TABLE public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  genre TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  publication_year INTEGER,
  isbn TEXT UNIQUE,
  available_copies INTEGER DEFAULT 1,
  total_copies INTEGER DEFAULT 1,
  rent_price DECIMAL(10,2) DEFAULT 5.00,
  buy_price DECIMAL(10,2) DEFAULT 20.00,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

-- RLS policies for books (public read)
CREATE POLICY "Anyone can view books"
  ON public.books FOR SELECT
  USING (true);

-- Create borrowing_records table
CREATE TABLE public.borrowing_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  borrow_date TIMESTAMPTZ DEFAULT NOW(),
  due_date TIMESTAMPTZ NOT NULL,
  return_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'returned', 'overdue')),
  transaction_type TEXT DEFAULT 'rent' CHECK (transaction_type IN ('rent', 'buy')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.borrowing_records ENABLE ROW LEVEL SECURITY;

-- RLS policies for borrowing records
CREATE POLICY "Users can view their own borrowing records"
  ON public.borrowing_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own borrowing records"
  ON public.borrowing_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own borrowing records"
  ON public.borrowing_records FOR UPDATE
  USING (auth.uid() = user_id);

-- Function to update book availability
CREATE OR REPLACE FUNCTION public.update_book_availability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.books
    SET available_copies = available_copies - 1
    WHERE id = NEW.book_id AND available_copies > 0;
  ELSIF TG_OP = 'UPDATE' AND NEW.status = 'returned' AND OLD.status != 'returned' THEN
    UPDATE public.books
    SET available_copies = available_copies + 1
    WHERE id = NEW.book_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_borrowing_change
  AFTER INSERT OR UPDATE ON public.borrowing_records
  FOR EACH ROW EXECUTE FUNCTION public.update_book_availability();

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_books_updated_at
  BEFORE UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Insert sample books
INSERT INTO public.books (title, author, genre, description, publication_year, isbn, total_copies, available_copies, rent_price, buy_price) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'Classic', 'A tale of love and loss in the Roaring Twenties', 1925, '978-0-7432-7356-5', 3, 3, 4.99, 15.99),
('Murder on the Orient Express', 'Agatha Christie', 'Crime', 'A thrilling murder mystery aboard a luxury train', 1934, '978-0-06-207348-8', 2, 2, 5.99, 18.99),
('Pride and Prejudice', 'Jane Austen', 'Romance', 'A classic romance novel about Elizabeth Bennet and Mr. Darcy', 1813, '978-0-14-143951-8', 4, 4, 3.99, 12.99),
('The Da Vinci Code', 'Dan Brown', 'Mystery', 'A gripping thriller involving art, codes, and conspiracy', 2003, '978-0-385-50420-1', 3, 3, 6.99, 22.99),
('1984', 'George Orwell', 'Fiction', 'A dystopian novel about totalitarianism and surveillance', 1949, '978-0-452-28423-4', 5, 5, 4.99, 16.99),
('Gone Girl', 'Gillian Flynn', 'Thriller', 'A psychological thriller about a marriage gone terribly wrong', 2012, '978-0-307-58836-4', 2, 2, 5.99, 19.99),
('The Notebook', 'Nicholas Sparks', 'Romance', 'An unforgettable love story that spans decades', 1996, '978-0-446-60523-7', 3, 3, 4.99, 14.99),
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 'A powerful story of racial injustice and childhood innocence', 1960, '978-0-06-112008-4', 4, 4, 4.99, 15.99);