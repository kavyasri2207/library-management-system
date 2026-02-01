import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, ShoppingCart, BookOpen, Eye } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { getReliableBookCover } from "@/utils/book-covers";
import { BookPreviewModal } from "@/components/BookPreviewModal";
import { StarRating } from "@/components/StarRating";

export default function BookDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [book, setBook] = useState<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [userRating, setUserRating] = useState<number>(0);
  const [userReview, setUserReview] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBook = async () => {
      if (!id) return;
      
      try {
        const { data, error } = await supabase
          .from("books")
          .select("*")
          .eq("id", id)
          .single();

        if (error) {
          console.error("Error fetching book:", error);
          toast.error("Failed to load book details");
          navigate("/genres");
          return;
        }

        setBook(data);
      } catch (error) {
        console.error("Error fetching book:", error);
        toast.error("Failed to load book details");
        navigate("/genres");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id, navigate]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleTransaction = async (type: "rent" | "buy") => {
    if (!user) {
      toast.error("Please sign in to continue");
      return;
    }

    try {
      const { error } = await supabase
        .from("borrowing_records")
        .insert({
          book_id: book.id,
          user_id: user.id,
          borrow_date: new Date().toISOString(),
          due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          transaction_type: type,
          status: "borrowed"
        })
        .select()
        .single();

      if (error) {
        console.error("Transaction error:", error);
        toast.error(`Failed to ${type} book: ${error.message}`);
      } else {
        toast.success(`Successfully ${type}ed "${book.title}"`);
        // Update available copies
        setBook({
          ...book,
          available_copies: type === 'rent' ? book.available_copies - 1 : book.available_copies
        });
      }
    } catch (error) {
      console.error("Transaction error:", error);
      toast.error("Failed to complete transaction");
    }
  };

  const handlePreviewBook = () => {
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
  };

  const handleRatingChange = (rating: number) => {
    setUserRating(rating);
  };

  const handleRatingSubmit = async () => {
    if (userRating === 0) {
      toast.error("Please select a rating");
      return;
    }

    // Show success message
    toast.success("Rating submitted successfully!");
    
    // Update the book's average rating locally for immediate feedback
    const currentAverage = book.average_rating || 0;
    const currentCount = book.rating_count || 0;
    const newCount = currentCount + 1;
    const newAverage = ((currentAverage * currentCount) + userRating) / newCount;
    
    setBook({
      ...book,
      average_rating: newAverage,
      rating_count: newCount
    });
    
    // Clear user's rating input
    setUserRating(0);
    setUserReview("");
  };

  if (loading || !book) {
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
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Book Cover */}
            <div>
              <div
                className="w-full h-96 bg-cover bg-center rounded-lg shadow-lg"
                style={{ backgroundImage: `url(${getReliableBookCover(book.title, book.author, book.genre)})` }}
                aria-label={`${book.title} cover`}
              />
            </div>

            {/* Preview Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Preview This Book
                </CardTitle>
                <CardDescription>
                  Read the first few pages before deciding to rent or buy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={handlePreviewBook}
                  className="w-full"
                  variant="outline"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Read First Pages
                </Button>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <div className="flex gap-2 mb-4">
                  <Badge variant="secondary">{book.genre}</Badge>
                  <Badge variant={book.available_copies > 0 ? "default" : "destructive"}>
                    {book.available_copies > 0 ? `${book.available_copies} Available` : "Out of Stock"}
                  </Badge>
                </div>
                <CardTitle className="text-3xl">{book.title}</CardTitle>
                <CardDescription className="text-lg">{book.author}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-muted-foreground">{book.description}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground">Publication Year</p>
                      <p className="font-medium">{book.publication_year}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">ISBN</p>
                      <p className="font-medium">{book.isbn}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Copies</p>
                      <p className="font-medium">{book.total_copies}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Available</p>
                      <p className="font-medium">{book.available_copies}</p>
                    </div>
                  </div>

                  {/* Rating Display */}
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Reader Rating</p>
                      <StarRating 
                        rating={book.average_rating || 0} 
                        size="sm" 
                        showValue={true}
                        count={book.rating_count || 0}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Get This Book</CardTitle>
                <CardDescription>Choose how you'd like to enjoy this book</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Rent</p>
                      <p className="text-2xl font-bold text-green-600">${book.rent_price}</p>
                    </div>
                    <Button 
                      onClick={() => handleTransaction('rent')}
                      disabled={book.available_copies === 0}
                      className="flex-1 ml-4"
                    >
                      <BookOpen className="h-4 w-4 mr-2" />
                      Rent Now
                    </Button>
                  </div>
                </div>

                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Buy</p>
                      <p className="text-2xl font-bold text-blue-600">${book.buy_price}</p>
                    </div>
                    <Button 
                      onClick={() => handleTransaction('buy')}
                      className="flex-1 ml-4 bg-blue-600 hover:bg-blue-700"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Buy Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* User Rating Card */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StarRating rating={0} size="sm" showValue={false} />
                  Rate This Book
                </CardTitle>
                <CardDescription>
                  Share your experience with other readers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Your Rating</p>
                  <StarRating 
                    rating={userRating}
                    size="lg"
                    interactive={true}
                    onRatingChange={handleRatingChange}
                    showValue={false}
                  />
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium">Review (Optional)</p>
                  <textarea
                    className="w-full p-3 border rounded-lg resize-none h-20 text-sm"
                    placeholder="Share your thoughts about this book..."
                    value={userReview}
                    onChange={(e) => setUserReview(e.target.value)}
                  />
                </div>

                <Button 
                  onClick={handleRatingSubmit}
                  className="w-full"
                  disabled={userRating === 0}
                >
                  Submit Rating
                </Button>
              </CardContent>
            </Card>

            {book.available_copies === 0 && (
              <p className="text-sm text-destructive text-center">
                This book is currently out of stock. Check back later!
              </p>
            )}
          </div>
        </div>
      </div>

      <BookPreviewModal 
        isOpen={isPreviewOpen}
        onClose={closePreview}
        book={book}
      />
    </div>
  );
}