import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, History, ArrowLeft } from "lucide-react";
import { getHistory, removeFromHistory, clearHistory, type HistoryItem } from "../utils/history";
import { getReliableBookCover } from "../utils/book-covers";

export default function BrowsingHistory() {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const history = getHistory();
    console.log("History items loaded:", history);
    setHistoryItems(history);
  }, []);

  const handleRemoveItem = (id: string) => {
    removeFromHistory(id);
    setHistoryItems(getHistory());
    toast.success("Removed from browsing history");
  };

  const handleClearAll = () => {
    clearHistory();
    setHistoryItems([]);
    toast.success("Browsing history cleared");
  };

  // Format date helper
  const formatDate = (timestamp: number) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Unknown date';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <History className="h-8 w-8" />
                Browsing History
              </h1>
              <p className="text-muted-foreground">Books you've recently viewed</p>
            </div>
          </div>
          
          {historyItems.length > 0 && (
            <Button variant="destructive" onClick={handleClearAll}>
              Clear All
            </Button>
          )}
        </div>

        {historyItems.length === 0 ? (
          <div className="text-center py-16">
            <History className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No browsing history yet</h2>
            <p className="text-muted-foreground mb-6">Start exploring books to build your history</p>
            <Button asChild>
              <Link to="/genres">Browse Books</Link>
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {historyItems.map((item) => (
              <Card key={item.id} className="group hover:shadow-lg transition-all overflow-hidden">
                <Link to={`/books/${item.id}`} className="block">
                  <div className="relative h-40 w-full overflow-hidden">
                    <img
                      src={getReliableBookCover(item.title, item.author)}
                      alt={item.title}
                      className="w-full h-full object-cover transform group-hover:scale-[1.02] transition-transform"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = getReliableBookCover(item.title, item.author);
                      }}
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary">{item.genre}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(item.viewed_at)}
                      </span>
                    </div>
                    <CardTitle className="line-clamp-1">{item.title}</CardTitle>
                    <CardDescription>{item.author}</CardDescription>
                  </CardHeader>
                </Link>
                
                <CardFooter className="pt-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveItem(item.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove from list
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
