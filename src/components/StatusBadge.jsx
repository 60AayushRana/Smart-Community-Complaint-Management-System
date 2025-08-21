import React from 'react';
import Badge from './Badge';

function StatusBadge({ status, size = 'md', className = '' }) {
  // Define status variants
  const getStatusVariant = () => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'warning';
      case 'in-progress':
      case 'in progress':
      case 'inprogress':
        return 'info';
      case 'resolved':
      case 'completed':
        return 'success';
      case 'rejected':
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  // Format status text
  const formatStatus = (status) => {
    if (!status) return 'Unknown';
    
    // Handle special cases
    if (status.toLowerCase() === 'in-progress' || status.toLowerCase() === 'inprogress') {
      return 'In Progress';
    }
    
    // Capitalize first letter of each word
    return status
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <Badge
      variant={getStatusVariant()}
      size={size}
      rounded="full"
      className={className}
      dot
    >
      {formatStatus(status)}
    </Badge>
  );
}

export default StatusBadge;