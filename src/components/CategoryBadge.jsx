import React from 'react';

function CategoryBadge({ category, size = 'md', className = '' }) {
  // Define category colors
  const getCategoryColor = () => {
    switch (category?.toLowerCase()) {
      case 'utilities':
        return 'bg-blue-100 text-blue-800';
      case 'infrastructure':
        return 'bg-orange-100 text-orange-800';
      case 'security':
        return 'bg-red-100 text-red-800';
      case 'sanitation':
        return 'bg-green-100 text-green-800';
      case 'noise':
        return 'bg-purple-100 text-purple-800';
      case 'parking':
        return 'bg-yellow-100 text-yellow-800';
      case 'pets':
        return 'bg-pink-100 text-pink-800';
      case 'common areas':
      case 'common-areas':
        return 'bg-indigo-100 text-indigo-800';
      case 'maintenance':
        return 'bg-teal-100 text-teal-800';
      case 'other':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get size classes
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-0.5 text-xs';
      case 'lg':
        return 'px-3 py-1 text-sm';
      case 'md':
      default:
        return 'px-2.5 py-0.5 text-xs';
    }
  };

  // Format category text
  const formatCategory = (category) => {
    if (!category) return 'Other';
    
    // Capitalize first letter of each word
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${getCategoryColor()} ${getSizeClasses()} ${className}`}
    >
      {formatCategory(category)}
    </span>
  );
}

export default CategoryBadge;