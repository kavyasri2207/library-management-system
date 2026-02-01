-- Run this SQL in your Supabase dashboard SQL Editor
-- This will add sample books for Classic, Crime, and Thriller categories

-- Classic Books
INSERT INTO public.books (title, author, genre, description, isbn, publication_year, rent_price, available_copies, total_copies, preview_available) VALUES
('Pride and Prejudice', 'Jane Austen', 'Classic', 'A romantic novel of manners written by Jane Austen. The novel follows the character development of Elizabeth Bennet.', '978-0141439518', 1813, 4.99, 5, 8, true),
('To Kill a Mockingbird', 'Harper Lee', 'Classic', 'A novel about racial injustice in a small Southern town, seen through the eyes of a young girl.', '978-0061120084', 1960, 5.99, 3, 6, true),
('1984', 'George Orwell', 'Classic', 'A dystopian social science fiction novel that follows the life of Winston Smith.', '978-0451524935', 1949, 6.99, 4, 7, true),
('The Great Gatsby', 'F. Scott Fitzgerald', 'Classic', 'A novel about the Jazz Age in the United States, told through the eyes of Nick Carraway.', '978-0743273565', 1925, 5.49, 6, 10, true);

-- Crime Books
INSERT INTO public.books (title, author, genre, description, isbn, publication_year, rent_price, available_copies, total_copies, preview_available) VALUES
('The Girl with the Dragon Tattoo', 'Stieg Larsson', 'Crime', 'A gripping psychological thriller about a journalist and a hacker investigating a wealthy family''s dark secrets.', '978-0307473479', 2005, 7.99, 4, 8, true),
('Gone Girl', 'Gillian Flynn', 'Crime', 'A psychological thriller about a marriage gone terribly wrong and the disappearance of Amy Dunne.', '978-0307588371', 2012, 6.99, 3, 6, true),
('The Da Vinci Code', 'Dan Brown', 'Crime', 'A mystery thriller that follows symbologist Robert Langdon as he investigates a murder in the Louvre.', '978-0307474278', 2003, 6.49, 5, 9, true),
('The Silence of the Lambs', 'Thomas Harris', 'Crime', 'A psychological horror novel about FBI trainee Clarice Starling hunting a serial killer with the help of Hannibal Lecter.', '978-0670032392', 1988, 7.49, 2, 5, true);

-- Thriller Books
INSERT INTO public.books (title, author, genre, description, isbn, publication_year, rent_price, available_copies, total_copies, preview_available) VALUES
('The Bourne Identity', 'Robert Ludlum', 'Thriller', 'A thriller about a man with amnesia who must discover his identity while being hunted by assassins.', '978-0553593541', 1980, 6.99, 4, 7, true),
('Jack Reacher: Killing Floor', 'Lee Child', 'Thriller', 'The first Jack Reacher novel about a former military police officer who becomes entangled in a small town conspiracy.', '978-0515126771', 1997, 5.99, 3, 6, true),
('The Hunt for Red October', 'Tom Clancy', 'Thriller', 'A military thriller about the Soviet Union''s most advanced ballistic missile submarine and the CIA''s attempt to capture it.', '978-0425170438', 1984, 7.99, 5, 8, true),
('The Day After Tomorrow', 'Allan Folsom', 'Thriller', 'A fast-paced thriller about a doctor who uncovers a global conspiracy while searching for his missing wife.', '978-0446608234', 1994, 6.49, 2, 4, true);
