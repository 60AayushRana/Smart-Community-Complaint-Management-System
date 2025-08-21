import React from 'react';

function LoadingSpinner({ size = 'medium', text = 'Loading...', fullScreen = false }) {
  // Determine spinner size
  const spinnerSizeClasses = {
    small: 'h-4 w-4 border-2',
    medium: 'h-8 w-8 border-2',
    large: 'h-12 w-12 border-3',
    xl: 'h-16 w-16 border-4'
  };

  // Determine text size
  const textSizeClasses = {
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-base',
    xl: 'text-lg'
  };

  const spinnerSize = spinnerSizeClasses[size] || spinnerSizeClasses.medium;
  const textSize = textSizeClasses[size] || textSizeClasses.medium;

  const spinner = (
    <div className={`animate-spin rounded-full ${spinnerSize} border-solid border-primary border-t-transparent`}></div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-gray-100/75 flex items-center justify-center z-50">
        <div className="text-center">
          {spinner}
          {text && <p className={`mt-2 ${textSize} text-gray-700`}>{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-4">
      {spinner}
      {text && <p className={`mt-2 ${textSize} text-gray-500`}>{text}</p>}
    </div>
  );
}

export default LoadingSpinner;