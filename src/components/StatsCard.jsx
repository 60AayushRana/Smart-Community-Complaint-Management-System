import React from 'react';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

function StatsCard({
  title,
  value,
  icon = null,
  change = null,
  changeType = null, // 'increase', 'decrease', or null
  changeText = '',
  footer = null,
  loading = false,
  className = '',
  onClick = null,
}) {
  // Determine change indicator color
  const getChangeColor = () => {
    if (!changeType) return 'text-gray-500';
    return changeType === 'increase' ? 'text-green-500' : 'text-red-500';
  };

  // Determine change icon
  const getChangeIcon = () => {
    if (!changeType) return null;
    return changeType === 'increase' ? (
      <ArrowUpIcon className="h-4 w-4" />
    ) : (
      <ArrowDownIcon className="h-4 w-4" />
    );
  };

  return (
    <div 
      className={`bg-white overflow-hidden shadow rounded-lg ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
      onClick={onClick}
    >
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            {icon && (
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary/10 text-primary">
                {icon}
              </div>
            )}
          </div>
          <div className={`${icon ? 'ml-5' : ''} w-full`}>
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd>
                {loading ? (
                  <div className="h-8 mt-1 bg-gray-200 rounded animate-pulse"></div>
                ) : (
                  <div className="flex items-baseline justify-between mt-1">
                    <div className="text-2xl font-semibold text-gray-900">{value}</div>
                    {change !== null && (
                      <div className={`flex items-center text-sm ${getChangeColor()}`}>
                        {getChangeIcon()}
                        <span className="ml-1">{change}</span>
                        {changeText && <span className="ml-1 text-gray-500">{changeText}</span>}
                      </div>
                    )}
                  </div>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
      {footer && (
        <div className="bg-gray-50 px-5 py-3 border-t border-gray-200">
          {footer}
        </div>
      )}
    </div>
  );
}

export default StatsCard;