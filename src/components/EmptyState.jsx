import React from 'react';
import { Link } from 'react-router-dom';

function EmptyState({
  title = 'No data available',
  description = 'There are no items to display at this time.',
  icon = null,
  action = null,
  actionLink = null,
  actionText = 'Get Started',
  secondaryAction = null,
  secondaryActionText = 'Learn More',
  secondaryActionLink = null,
  className = '',
}) {
  return (
    <div className={`text-center py-12 px-4 ${className}`}>
      {icon && (
        <div className="flex justify-center mb-4">
          {typeof icon === 'string' ? (
            <img src={icon} alt="Empty state" className="h-16 w-16 text-gray-400" />
          ) : (
            <div className="text-gray-400">{icon}</div>
          )}
        </div>
      )}
      
      <h3 className="mt-2 text-lg font-medium text-gray-900">{title}</h3>
      
      <p className="mt-1 text-sm text-gray-500">{description}</p>
      
      <div className="mt-6">
        {action && typeof action === 'function' && (
          <button
            type="button"
            onClick={action}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            {actionText}
          </button>
        )}
        
        {actionLink && (
          <Link
            to={actionLink}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            {actionText}
          </Link>
        )}
        
        {(secondaryAction || secondaryActionLink) && (
          <div className="mt-3">
            {secondaryAction && typeof secondaryAction === 'function' && (
              <button
                type="button"
                onClick={secondaryAction}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {secondaryActionText}
              </button>
            )}
            
            {secondaryActionLink && (
              <Link
                to={secondaryActionLink}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {secondaryActionText}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmptyState;