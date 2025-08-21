import { useState, useEffect } from 'react';
import { StarIcon as StarOutline } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';

function RatingStars({
  value = 0,
  onChange,
  count = 5,
  size = 'medium', // 'small', 'medium', 'large'
  color = 'primary', // 'primary', 'yellow', 'orange', 'custom'
  customColor = '',
  disabled = false,
  showValue = false,
  className = '',
  required = false,
  label = '',
  error = '',
}) {
  const [rating, setRating] = useState(value);
  const [hoverRating, setHoverRating] = useState(0);

  // Update internal state when value prop changes
  useEffect(() => {
    setRating(value);
  }, [value]);

  // Handle star click
  const handleClick = (newRating) => {
    if (disabled) return;
    
    setRating(newRating);
    if (onChange) {
      onChange(newRating);
    }
  };

  // Handle mouse enter
  const handleMouseEnter = (newHoverRating) => {
    if (disabled) return;
    setHoverRating(newHoverRating);
  };

  // Handle mouse leave
  const handleMouseLeave = () => {
    if (disabled) return;
    setHoverRating(0);
  };

  // Get size classes
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'h-4 w-4';
      case 'large':
        return 'h-8 w-8';
      case 'medium':
      default:
        return 'h-6 w-6';
    }
  };

  // Get color classes
  const getColorClasses = () => {
    if (color === 'custom' && customColor) {
      return customColor;
    }
    
    switch (color) {
      case 'yellow':
        return 'text-yellow-400';
      case 'orange':
        return 'text-orange-400';
      case 'primary':
      default:
        return 'text-primary';
    }
  };

  // Create array of stars
  const stars = Array.from({ length: count }, (_, i) => i + 1);

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="flex items-center">
        <div className="flex">
          {stars.map((star) => {
            const isFilled = (hoverRating || rating) >= star;
            const StarComponent = isFilled ? StarSolid : StarOutline;
            
            return (
              <button
                key={star}
                type="button"
                className={`${getColorClasses()} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:scale-110'} transition-transform duration-100 focus:outline-none`}
                onClick={() => handleClick(star)}
                onMouseEnter={() => handleMouseEnter(star)}
                onMouseLeave={handleMouseLeave}
                disabled={disabled}
                aria-label={`${star} star${star !== 1 ? 's' : ''}`}
              >
                <StarComponent className={getSizeClasses()} />
              </button>
            );
          })}
        </div>
        
        {showValue && (
          <span className="ml-2 text-sm text-gray-500">
            {rating > 0 ? rating : ''} {rating === 1 ? 'star' : rating > 1 ? 'stars' : ''}
          </span>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

export default RatingStars;