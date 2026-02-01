import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Eye, Search } from "lucide-react";
import { getReliableBookCover } from "../utils/book-covers";
import { BookPreviewModal } from "@/components/BookPreviewModal";
import { StarRating } from "@/components/StarRating";

export default function Genres() {
  const [categoryBooks, setCategoryBooks] = useState<{ [key: string]: any[] }>({});
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const predefinedGenres = useMemo(() => [
    "Romance",
    "Comedy", 
    "Biography",
    "Computer Science",
    "Fiction",
    "Mystery",
    "Classic",
    "Crime",
    "Thriller",
    "Non-Fiction",
    "History",
    "Science & Technology",
    "Fashion",
  ], []);

  const fetchCategoryBooks = useCallback(async () => {
    console.log("Starting fetchCategoryBooks...");
    const booksData: { [key: string]: any[] } = {};
    
    try {
      // Fetch books for each category
      for (const genre of predefinedGenres) {
        console.log(`Fetching books for genre: ${genre}`);
        const { data, error } = await supabase
          .from("books")
          .select("*")
          .eq("genre", genre)
          .limit(4);
        
        if (error) {
          console.error(`Error fetching ${genre}:`, error);
        }
        
        booksData[genre] = data || [];
        console.log(`Found ${data?.length || 0} books for ${genre}`);
      }
      
      console.log("Final booksData:", booksData);
      setCategoryBooks(booksData);
    } catch (error) {
      console.error("Error fetching category books:", error);
    }
  }, [predefinedGenres]);

  useEffect(() => {
    fetchCategoryBooks();
  }, [fetchCategoryBooks]);

  const handlePreviewBook = (book: any) => {
    setSelectedBook(book);
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setSelectedBook(null);
  };

  // Filter categories and books based on search term
  const filteredCategories = predefinedGenres.filter(genre => 
    genre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (categoryBooks[genre] && categoryBooks[genre].some((book: any) => 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  );

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Discover by Category</h1>
          <p className="text-muted-foreground mb-6">Explore handpicked books from your favorite genres</p>
          
          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search genres, books, or authors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Beautiful Books by Category Section */}
        <div className="mt-8">
          
          <div className="space-y-16">
            {filteredCategories.map((genre, genreIndex) => {
              const books = categoryBooks[genre] || [];
              
              if (books.length === 0 && !searchTerm) return (
                <div key={genre} className="relative">
                  {/* Category Header */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                      <h3 className="text-3xl font-bold text-gray-800">{genre}</h3>
                      <Badge variant="secondary" className="text-sm px-3 py-1">
                        No books available
                      </Badge>
                    </div>
                    <Button variant="outline" disabled className="group">
                      Coming Soon
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* Empty State */}
                  <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <p className="text-gray-500 text-lg">No books available in this category yet.</p>
                    <p className="text-gray-400 text-sm mt-2">Check back soon for new additions!</p>
                  </div>
                </div>
              );
              
              return (
                <div key={genre} className="relative">
                  {/* Category Header */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                      <h3 className="text-3xl font-bold text-gray-800">{genre}</h3>
                      <Badge variant="secondary" className="text-sm px-3 py-1">
                        {books.length} books
                      </Badge>
                    </div>
                    <Button variant="outline" className="group hover:bg-blue-50 hover:border-blue-300 transition-all" asChild>
                      <Link to={`/genres/${encodeURIComponent(genre.toLowerCase().replace(/\s+/g, '-'))}`}>
                        View All 
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </div>
                  
                  {/* Books Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {books.map((book, bookIndex) => (
                      <Card 
                        key={book.id} 
                        className="group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white/80 backdrop-blur-sm"
                        style={{
                          animationDelay: `${(genreIndex * 100) + (bookIndex * 50)}ms`
                        }}
                      >
                        {/* Book Cover */}
                        <div className="relative h-64 overflow-hidden">
                          <img
                            src={getReliableBookCover(book.title, book.author, book.genre)}
                            alt={book.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              // Final fallback to a simple generated cover
                              target.src = getReliableBookCover(book.title, book.author, book.genre);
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
                          
                          {/* Rating Display */}
                          <div className="mb-4">
                            <StarRating 
                              rating={book.average_rating || 0} 
                              size="sm" 
                              showValue={true}
                              count={book.rating_count || 0}
                            />
                          </div>
                          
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
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      <BookPreviewModal 
        isOpen={isPreviewOpen}
        onClose={closePreview}
        book={selectedBook}
      />
    </div>
  );
}