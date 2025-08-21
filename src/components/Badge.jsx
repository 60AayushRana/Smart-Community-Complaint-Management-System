import React from 'react';

function Badge({
  children,
  variant = 'default', // 'default', 'success', 'warning', 'error', 'info'
  size = 'md', // 'sm', 'md', 'lg'
  rounded = 'md', // 'sm', 'md', 'lg', 'full'
  className = '',
  dot = false,
  outline = false,
}) {
  // Define variant classes
  const getVariantClasses = () => {
    if (outline) {
      switch (variant) {
        case 'success':
          return 'bg-white text-green-700 border border-green-700';
        case 'warning':
          return 'bg-white text-yellow-700 border border-yellow-700';
        case 'error':
          return 'bg-white text-red-700 border border-red-700';
        case 'info':
          return 'bg-white text-blue-700 border border-blue-700';
        case 'default':
        default:
          return 'bg-white text-gray-700 border border-gray-700';
      }
    } else {
      switch (variant) {
        case 'success':
          return 'bg-green-100 text-green-800';
        case 'warning':
          return 'bg-yellow-100 text-yellow-800';
        case 'error':
          return 'bg-red-100 text-red-800';
        case 'info':
          return 'bg-blue-100 text-blue-800';
        case 'default':
        default:
          return 'bg-gray-100 text-gray-800';
      }
    }
  };

  // Define size classes
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-1.5 py-0.5';
      case 'lg':
        return 'text-sm px-3 py-1';
      case 'md':
      default:
        return 'text-xs px-2.5 py-0.5';
    }
  };

  // Define rounded classes
  const getRoundedClasses = () => {
    switch (rounded) {
      case 'sm':
        return 'rounded';
      case 'lg':
        return 'rounded-lg';
      case 'full':
        return 'rounded-full';
      case 'md':
      default:
        return 'rounded-md';
    }
  };

  // Get dot color
  const getDotColor = () => {
    switch (variant) {
      case 'success':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      case 'info':
        return 'bg-blue-500';
      case 'default':
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <span
      className={`inline-flex items-center font-medium ${getVariantClasses()} ${getSizeClasses()} ${getRoundedClasses()} ${className}`}
    >
      {dot && (
        <span className={`mr-1.5 h-2 w-2 ${getDotColor()} rounded-full`}></span>
      )}
      {children}
    </span>
  );
}

export default Badge;