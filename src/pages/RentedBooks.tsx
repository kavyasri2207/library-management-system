import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { BookOpen, ArrowLeft, Calendar, Clock, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { getReliableBookCover } from "../utils/book-covers";

export default function RentedBooks() {
  const [user, setUser] = useState<User | null>(null);
  const [borrowedBooks, setBorrowedBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchBorrowedBooks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("borrowing_records")
        .select(`
          *,
          books (
            id,
            title,
            author,
            genre,
            cover_url
          )
        `)
        .eq("user_id", user.id)
        .order("borrow_date", { ascending: false });

      if (error) throw error;
      setBorrowedBooks(data || []);
    } catch (error) {
      console.error("Error fetching borrowed books:", error);
      toast.error("Failed to fetch borrowed books");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchBorrowedBooks();
    } else {
      setLoading(false);
    }
  }, [user, fetchBorrowedBooks]);

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const getDaysRemaining = (dueDate: string | null) => {
    if (!dueDate) return 0;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleReturnBook = async (recordId: string, bookTitle: string) => {
    if (!user) {
      console.error("No user found");
      return;
    }

    const confirmed = window.confirm(`Are you sure you want to return "${bookTitle}"?`);
    if (!confirmed) return;

    console.log("Attempting to return book:", { recordId, bookTitle, userId: user.id });

    try {
      const { data, error } = await supabase
        .from("borrowing_records")
        .update({
          status: "returned",
          return_date: new Date().toISOString(),
        })
        .eq("id", recordId)
        .eq("user_id", user.id)
        .select();

      console.log("Update response:", { data, error });

      if (error) {
        console.error("Error returning book:", error);
        toast.error(`Failed to return book: ${error.message}`);
      } else {
        console.log("Book returned successfully:", data);
        toast.success(`"${bookTitle}" has been returned successfully`);
        fetchBorrowedBooks(); // Refresh the list
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      toast.error(`An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in required</h2>
            <p className="text-muted-foreground mb-6">Please sign in to view your borrowed books</p>
            <Button asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <BookOpen className="h-8 w-8" />
              My Borrowed Books
            </h1>
            <p className="text-muted-foreground">Books you've rented or purchased</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <p>Loading your borrowed books...</p>
          </div>
        ) : borrowedBooks.filter(book => book.status !== 'returned').length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No borrowed books yet</h2>
            <p className="text-muted-foreground mb-6">Start exploring and borrowing books</p>
            <Button asChild>
              <Link to="/books">Browse Books</Link>
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {borrowedBooks.filter(book => book.status !== 'returned').map((record) => {
              const book = record.books;
              const daysRemaining = getDaysRemaining(record.due_date);
              const overdue = isOverdue(record.due_date);

              return (
                <Card key={record.id} className="group hover:shadow-lg transition-all overflow-hidden">
                  <Link to={`/books/${book.id}`} className="block">
                    <div
                      className="h-40 w-full bg-cover bg-center transform group-hover:scale-[1.02] transition-transform"
                      style={{ backgroundImage: `url(${getReliableBookCover(book.title, book.author)})` }}
                      aria-label={`${book.title} cover`}
                    />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <Badge variant="secondary">{book.genre}</Badge>
                        <Badge variant={record.transaction_type === "buy" ? "default" : overdue ? "destructive" : "secondary"}>
                          {record.transaction_type === "buy" ? "Purchased" : overdue ? "Overdue" : `Rented`}
                        </Badge>
                      </div>
                      <CardTitle className="line-clamp-1">{book.title}</CardTitle>
                      <CardDescription>{book.author}</CardDescription>
                    </CardHeader>
                  </Link>
                  
                  <CardContent className="pt-0">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Borrowed: {new Date(record.created_at).toLocaleDateString()}</span>
                      </div>
                      {record.transaction_type === "rent" && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span className={overdue ? "text-destructive font-medium" : ""}>
                            {overdue 
                              ? `Overdue by ${Math.abs(daysRemaining)} days` 
                              : daysRemaining === 0 
                                ? "Due today" 
                                : `Due in ${daysRemaining} days`
                            }
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span>Due: {new Date(record.due_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    {record.transaction_type === "rent" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          console.log("Return button clicked:", { 
                            recordId: record.id, 
                            bookTitle: book.title, 
                            userId: user?.id,
                            currentStatus: record.status 
                          });
                          handleReturnBook(record.id, book.title);
                        }}
                        className="w-full mt-2"
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Return Book
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
