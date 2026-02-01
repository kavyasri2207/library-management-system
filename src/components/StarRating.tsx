import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating?: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  showValue?: boolean;
  count?: number;
  className?: string;
}

export function StarRating({ 
  rating = 0, 
  maxRating = 5, 
  size = "md",
  interactive = false,
  onRatingChange,
  showValue = true,
  count,
  className
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const [currentRating, setCurrentRating] = useState(rating);

  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6"
  };

  const handleStarClick = (starValue: number) => {
    if (!interactive) return;
    
    const newRating = starValue;
    setCurrentRating(newRating);
    onRatingChange?.(newRating);
  };

  const handleStarHover = (starValue: number) => {
    if (!interactive) return;
    setHoverRating(starValue);
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setHoverRating(0);
  };

  const displayRating = interactive ? currentRating : rating;
  const effectiveRating = hoverRating || displayRating;

  const renderStars = () => {
    const stars = [];
    
    for (let i = 1; i <= maxRating; i++) {
      const isFilled = i <= Math.floor(effectiveRating);
      const isHalfFilled = i === Math.ceil(effectiveRating) && effectiveRating % 1 !== 0;
      const isEmpty = !isFilled && !isHalfFilled;
      
      const starClass = cn(
        "transition-all duration-200",
        sizeClasses[size],
        {
          "text-yellow-400 fill-yellow-400": isFilled,
          "text-yellow-200 fill-yellow-200": isHalfFilled,
          "text-gray-300 fill-gray-300": isEmpty && !interactive,
          "text-gray-400 fill-gray-400 hover:text-yellow-300 hover:fill-yellow-300": isEmpty && interactive,
          "cursor-pointer": interactive,
          "transform hover:scale-110": interactive && (isFilled || isHalfFilled || i <= hoverRating),
        }
      );

      if (isHalfFilled) {
        stars.push(
          <div key={i} className="relative">
            <Star className={cn(starClass, "absolute")} />
            <Star className={cn(starClass, "text-gray-300 fill-gray-300")} />
          </div>
        );
      } else {
        stars.push(
          <Star
            key={i}
            className={starClass}
            onClick={() => handleStarClick(i)}
            onMouseEnter={() => handleStarHover(i)}
            onMouseLeave={handleMouseLeave}
          />
        );
      }
    }
    
    return stars;
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div 
        className="flex items-center"
        onMouseLeave={handleMouseLeave}
      >
        {renderStars()}
      </div>
      
      {showValue && (
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-gray-700">
            {displayRating.toFixed(1)}
          </span>
          {count !== undefined && (
            <span className="text-xs text-gray-500">
              ({count})
            </span>
          )}
        </div>
      )}
    </div>
  );
}
