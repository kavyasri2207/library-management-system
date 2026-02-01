import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye } from "lucide-react";
import { getReliableBookCover } from "../utils/book-covers";
import { BookPreviewModal } from "@/components/BookPreviewModal";

export default function GenreDetail() {
  const { genreSlug } = useParams();
  const [books, setBooks] = useState<any[]>([]);
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Convert slug back to genre name
  const genreName = genreSlug?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  const fetchGenreBooks = useCallback(async () => {
    if (!genreName) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from("books")
        .select("*")
        .eq("genre", genreName)
        .order("created_at", { ascending: false });
      
      if (data) {
        setBooks(data);
      }
    } catch (error) {
      console.error("Error fetching genre books:", error);
    } finally {
      setLoading(false);
    }
  }, [genreName]);

  useEffect(() => {
    if (genreName) {
      fetchGenreBooks();
    }
  }, [genreName, fetchGenreBooks]);

  const handlePreviewBook = (book: any) => {
    setSelectedBook(book);
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setSelectedBook(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => window.history.back()} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Genres
          </Button>
          <h1 className="text-4xl font-bold mb-4">{genreName}</h1>
          <p className="text-muted-foreground">
            {books.length} {books.length === 1 ? 'book' : 'books'} in this genre
          </p>
        </div>

        {books.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No books found in this genre.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book, index) => (
              <Card 
                key={book.id} 
                className="group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white/80 backdrop-blur-sm"
                style={{
                  animationDelay: `${index * 50}ms`
                }}
              >
                {/* Book Cover */}
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={getReliableBookCover(book.title, book.author)}
                    alt={book.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = getReliableBookCover(book.title, book.author);
                    }}
                  />
                  
                  {/* Overlay with Preview Button */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-4 left-4 right-4">
                      {book.preview_available && (
                        <Button
                          size="sm"
                          className="w-full bg-white/90 hover:bg-white text-gray-900 backdrop-blur-sm border-0 shadow-lg"
                          onClick={() => handlePreviewBook(book)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Preview First Pages
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {/* Genre Badge */}
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-white/90 backdrop-blur-sm text-gray-900 border-0 shadow-md">
                      {book.genre}
                    </Badge>
                  </div>
                  
                  {/* Availability Badge */}
                  <div className="absolute top-4 right-4">
                    <Badge 
                      variant={book.available_copies > 0 ? "default" : "destructive"}
                      className="bg-white/90 backdrop-blur-sm border-0 shadow-md"
                    >
                      {book.available_copies > 0 ? "Available" : "Out of Stock"}
                    </Badge>
                  </div>
                </div>
                
                {/* Book Details */}
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-bold line-clamp-2 text-gray-800 group-hover:text-blue-600 transition-colors">
                    {book.title}
                  </CardTitle>
                  <CardDescription className="text-gray-600 font-medium">
                    {book.author}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                    {book.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-lg font-bold text-green-600">${book.rent_price}</span>
                      <span className="text-xs text-gray-500">Rent</span>
                    </div>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" asChild>
                      <Link to={`/books/${book.id}`}>
                        View Details
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <BookPreviewModal 
        isOpen={isPreviewOpen}
        onClose={closePreview}
        book={selectedBook}
      />
    </div>
  );
}
