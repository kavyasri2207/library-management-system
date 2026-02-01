import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { generatePreviewPagesFromGoogle, generateFallbackPreview } from "@/utils/google-books";

interface BookPage {
  id: string;
  page_number: number;
  content: string;
}

interface BookPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: {
    id: string;
    title: string;
    author: string;
    genre: string;
    cover_url?: string | null;
    preview_available: boolean;
  } | null;
}

export function BookPreviewModal({ isOpen, onClose, book }: BookPreviewModalProps) {
  const [pages, setPages] = useState<BookPage[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchBookPages = useCallback(async () => {
    if (!book) return;
    
    setLoading(true);
    try {
      // Try to get real content from Google Books API
      const googlePages = await generatePreviewPagesFromGoogle(book.title, book.author);
      
      if (googlePages.length > 0) {
        const formattedPages = googlePages.map((content, index) => ({
          id: `google-${book.id}-${index}`,
          page_number: index + 1,
          content,
        }));
        setPages(formattedPages);
      } else {
        // Fallback to generated content
        const generatedPages = generateFallbackPreview(book.title, book.author, book.genre);
        const formattedPages = generatedPages.map((content, index) => ({
          id: `generated-${book.id}-${index}`,
          page_number: index + 1,
          content,
        }));
        setPages(formattedPages);
      }
    } catch (error) {
      console.error("Error fetching Google Books content:", error);
      // Always fallback to generated content
      if (book) {
        const generatedPages = generateFallbackPreview(book.title, book.author, book.genre);
        const formattedPages = generatedPages.map((content, index) => ({
          id: `fallback-${book.id}-${index}`,
          page_number: index + 1,
          content,
        }));
        setPages(formattedPages);
      }
    } finally {
      setLoading(false);
    }
  }, [book?.title, book?.author, book?.genre, book?.id]);

  useEffect(() => {
    if (isOpen && book?.id) {
      fetchBookPages();
    }
  }, [isOpen, book?.id, fetchBookPages]);

  const nextPage = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-16 bg-cover bg-center rounded shadow-md"
              style={{
                backgroundImage: `url(${book?.cover_url || `https://via.placeholder.com/48x64/4f46e5/ffffff?text=${encodeURIComponent(book?.title?.substring(0, 10) || 'Book')}`})`
              }}
            />
            <div>
              <h2 className="text-xl font-bold">{book?.title || 'Unknown Title'}</h2>
              <p className="text-muted-foreground">{book?.author || 'Unknown Author'}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary">{book?.genre || 'Unknown'}</Badge>
                <Badge variant="outline">Preview</Badge>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <BookOpen className="h-8 w-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
                <p>Loading preview...</p>
              </div>
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Preview Not Available</h3>
              <p className="text-muted-foreground">This book doesn't have a preview available.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Page Navigation */}
              <div className="flex items-center justify-between mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevPage}
                  disabled={currentPage === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage + 1} of {pages.length}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextPage}
                  disabled={currentPage === pages.length - 1}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>

              {/* Book Page Content */}
              <div className="bg-muted/30 rounded-lg p-8 min-h-[400px]">
                <div className="max-w-2xl mx-auto">
                  <div className="text-sm text-muted-foreground mb-4">
                    Page {pages[currentPage].page_number}
                  </div>
                  <div className="prose prose-sm max-w-none">
                    {pages[currentPage].content.split('\n\n').map((paragraph, index) => (
                      paragraph.trim() && (
                        <p key={index} className="mb-4 leading-relaxed text-justify">
                          {paragraph.trim()}
                        </p>
                      )
                    ))}
                  </div>
                </div>
              </div>

              {/* Preview Limit Notice */}
              <div className="text-center py-4 border-t">
                <p className="text-sm text-muted-foreground">
                  This is a preview. <span className="font-medium">Rent or buy</span> to read the full book.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-muted/30">
          <Button variant="outline" onClick={onClose}>
            Close Preview
          </Button>
          <Button onClick={() => {
            // Navigate to book detail page
            if (book?.id) {
              window.location.href = `/books/${book.id}`;
            }
          }} disabled={!book?.id}>
            <BookOpen className="h-4 w-4 mr-2" />
            View Full Book
          </Button>
        </div>
      </div>
    </div>
  );
}
