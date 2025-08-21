import React from 'react';
import Badge from './Badge';

function PriorityBadge({ priority, size = 'md', className = '' }) {
  // Define priority variants
  const getPriorityVariant = () => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'urgent':
      case 'critical':
        return 'error';
      case 'medium':
      case 'normal':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  // Format priority text
  const formatPriority = (priority) => {
    if (!priority) return 'Normal';
    
    // Capitalize first letter
    return priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
  };

  return (
    <Badge
      variant={getPriorityVariant()}
      size={size}
      rounded="full"
      className={className}
    >
      {formatPriority(priority)}
    </Badge>
  );
}

export default PriorityBadge;