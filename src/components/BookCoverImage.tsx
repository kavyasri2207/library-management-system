import { useState, useEffect, useCallback } from "react";
import { getReliableBookCover, generateBookCover } from "../utils/book-covers";

interface BookCoverImageProps {
  title: string;
  author?: string;
  cover_url?: string | null;
  className?: string;
  alt?: string;
}

export function BookCoverImage({ title, author, cover_url, className, alt }: BookCoverImageProps) {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Determine which URL to try first
  const getInitialUrl = useCallback(() => {
    // If we have a cover_url from database, try that first
    if (cover_url && cover_url.trim() !== "") {
      return cover_url;
    }
    // Otherwise try Open Library API
    return getReliableBookCover(title, author);
  }, [title, author, cover_url]);

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    if (!hasError) {
      setHasError(true);
      // Try fallback to generated cover
      const fallbackUrl = generateBookCover(title, author);
      setImageUrl(fallbackUrl);
    } else {
      // Second error - use a generic placeholder
      setIsLoading(false);
    }
  };

  // Set initial URL when component mounts
  useEffect(() => {
    const url = getInitialUrl();
    setImageUrl(url);
  }, [title, author, cover_url, getInitialUrl]);

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center rounded-lg">
          <div className="text-gray-400 text-xs">Loading...</div>
        </div>
      )}
      
      <img
        src={imageUrl}
        alt={alt || `${title} book cover`}
        className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
      
      {hasError && !isLoading && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center rounded-lg">
          <div className="text-center p-2">
            <div className="text-gray-400 text-xs mb-1">No Cover Available</div>
            <div className="text-gray-500 text-xs font-medium truncate">{title}</div>
          </div>
        </div>
      )}
    </div>
  );
}
