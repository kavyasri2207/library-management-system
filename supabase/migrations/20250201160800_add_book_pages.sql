-- Create book_pages table for storing book content
CREATE TABLE IF NOT EXISTS book_pages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(book_id, page_number)
);

-- Enable RLS
ALTER TABLE book_pages ENABLE ROW LEVEL SECURITY;

-- Create policy for book_pages
CREATE POLICY "Users can view book pages" ON book_pages FOR SELECT USING (true);
CREATE POLICY "Service role can manage book pages" ON book_pages FOR ALL USING (auth.role() = 'service_role');

-- Insert sample pages for some books
INSERT INTO book_pages (book_id, page_number, content) VALUES
-- Sample pages for "The Great Gatsby"
((SELECT id FROM books WHERE title ILIKE '%gatsby%' LIMIT 1), 1, 'In my younger and more vulnerable years my father gave me some advice that I''ve been turning over in my mind ever since. "Whenever you feel like criticizing anyone," he told me, "just remember that all the people in this world haven''t had the advantages that you''ve had."

He didn''t say any more, but we''ve always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I''m inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.'),

((SELECT id FROM books WHERE title ILIKE '%gatsby%' LIMIT 1), 2, 'The abnormal mind is quick to detect and attach itself to this quality when it appears in a normal person, and so it came about that in college I was unjustly accused of being a politician, because I was privy to the secret griefs of wild, unknown men. Most of the big shore places were closed now and there were hardly any lights except the shadowy, moving glow of a ferryboat across the Sound.

And so with the sunshine and the great bursts of leaves growing on the trees, just as things grow in fast movies, I had that familiar conviction that life was beginning over again with the summer.'),

((SELECT id FROM books WHERE title ILIKE '%gatsby%' LIMIT 1), 3, 'There was something gorgeous about him, some heightened sensitivity to the promises of life, as if he were related to one of those intricate machines that register earthquakes ten thousand miles away. He had an extraordinary gift for hope, a romantic readiness such as I have never found in any other person and which it is not likely I shall ever find again. No—Gatsby turned out all right at the end; it is what preyed on Gatsby, what foul dust floated in the wake of his dreams that temporarily closed out my interest in the abortive sorrows and short-winded elations of men.'),

-- Sample pages for "To Kill a Mockingbird"
((SELECT id FROM books WHERE title ILIKE '%mockingbird%' LIMIT 1), 1, 'When he was nearly thirteen, my brother Jem got his arm badly broken at the elbow. When it healed, and Jem''s fears of never being able to play football were assuaged, he was seldom self-conscious about his injury. His left arm was somewhat shorter than his right; when he stood or walked, the back of his hand was at right angles to his body, his thumb parallel to his thigh.

He couldn''t have cared less, so long as he could pass and punt. When enough years had gone by to enable us to look back on them, we sometimes discussed the events leading to his accident. I maintain that the Ewells started it all, but Jem, who was four years my senior, said it started long before that.'),

((SELECT id FROM books WHERE title ILIKE '%mockingbird%' LIMIT 1), 2, 'He said it began the summer Dill came to us, when Dill first gave us the idea of making Boo Radley come out. But I said the Ewells started it, and our father said we were wrong. I said the Ewells started it, and Jem said it didn''t matter, that the Ewells were white trash and they were just as bad as the Negroes.

"Well, I''m going to be a new kind of clown," I said. "I''m going to show everybody how funny they are." I was planning to run away from home, but Jem stopped me. He said I couldn''t run away, that I had to stay and help Atticus with the children.'),

((SELECT id FROM books WHERE title ILIKE '%mockingbird%' LIMIT 1), 3, 'Maycomb was an old town, but it was a tired old town when I first knew it. In rainy weather the streets turned to red slop; grass grew on the sidewalks, the courthouse sagged in the square. Somehow, it was hotter then: a black dog suffered on a summer''s day; bony mules hitched to Hoover carts flicked flies in the sweltering shade of the live oaks on the square. Men''s stiff collars wilted by nine in the morning. Ladies bathed before noon, after their three-o''clock naps, and by nightfall were like soft teacakes with frostings of sweat and sweet talcum.'),

-- Sample pages for "1984"
((SELECT id FROM books WHERE title ILIKE '%1984%' LIMIT 1), 1, 'It was a bright cold day in April, and the clocks were striking thirteen. Winston Smith, his chin nuzzled into his breast in an effort to escape the vile wind, slipped quickly through the glass doors of Victory Mansions, though not quickly enough to prevent a swirl of gritty dust from entering along with him.

The hallway smelt of boiled cabbage and old rag mats. At one end of it a coloured poster, too large for indoor display, had been tacked to the wall. It depicted simply an enormous face, more than a metre wide: the face of a man of about forty-five, with a heavy black moustache and ruggedly handsome features.'),

((SELECT id FROM books WHERE title ILIKE '%1984%' LIMIT 1), 2, 'Winston made for the stairs. It was no use trying the lift. Even at the best of times it was seldom working, and at present the electric current was cut off during daylight hours. It was part of the economy drive in preparation for Hate Week. The flat was seven flights up, and Winston, who was thirty-nine and had a varicose ulcer above his right ankle, went slowly, resting several times on the way.

On each landing, opposite the lift-shaft, the poster with the enormous face gazed from the wall. It was one of those pictures which are so contrived that the eyes follow you about when you move. BIG BROTHER IS WATCHING YOU, the caption beneath it ran.'),

((SELECT id FROM books WHERE title ILIKE '%1984%' LIMIT 1), 3, 'Inside the flat a fruity voice was reading out a list of figures which had something to do with the production of pig-iron. The voice came from an oblong metal plaque like a dulled mirror which formed part of the surface of the right-hand wall. Winston turned a switch and the voice sank somewhat, though the words were still distinguishable. The instrument (the telescreen, it was called) could be dimmed, but there was no way of shutting it off completely.

He moved over to the window: a small, cloudy figure in a vast, clear space. A tiny detail of the landscape, a single blade of grass, a single ant, could be seen with perfect clarity. The world outside seemed to be a place of infinite detail, and Winston felt a sense of vertigo as he looked down.'),

-- Sample pages for "Pride and Prejudice"
((SELECT id FROM books WHERE title ILIKE '%pride%' OR title ILIKE '%prejudice%' LIMIT 1), 1, 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.

"My dear Mr. Bennet," said his lady to him one day, "have you heard that Netherfield Park is let at last?" Mr. Bennet replied that he had not. "But it is," returned she; "for Mrs. Long has just been here, and she told me all about it."'),

((SELECT id FROM books WHERE title ILIKE '%pride%' OR title ILIKE '%prejudice%' LIMIT 1), 2, 'Mr. Bennet made no answer. "Do you not want to know who has taken it?" cried his wife impatiently. "You want to tell me, and I have no objection to hearing it." This was invitation enough.

"Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England; that he came down on Monday in a chaise and four to see the place, and was so much delighted with it, that he agreed with Mr. Morris immediately; that he is to take possession before Michaelmas, and some of his servants are to be in the house by the end of next week."'),

((SELECT id FROM books WHERE title ILIKE '%pride%' OR title ILIKE '%prejudice%' LIMIT 1), 3, '"What is his name?" "Bingley." "Is he married or single?" "Oh! Single, my dear, to be sure! A single man of large fortune; four or five thousand a year. What a fine thing for our girls!" "How so? How can it affect them?" "My dear Mr. Bennet," replied his wife, "how can you be so tiresome! You must know that I am thinking of his marrying one of them." "Is that his design in settling here?" "Design! Nonsense, how can you talk so! But it is very likely that he may fall in love with one of them, and therefore you must visit him as soon as he comes."');
