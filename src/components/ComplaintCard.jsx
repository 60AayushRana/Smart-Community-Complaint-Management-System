import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import PriorityBadge from './PriorityBadge';
import { 
  ChatBubbleLeftRightIcon, 
  ClockIcon, 
  MapPinIcon,
  UserIcon,
  EllipsisVerticalIcon
} from '@heroicons/react/24/outline';

function ComplaintCard({ 
  complaint, 
  onStatusChange, 
  onAssign, 
  onDelete,
  showActions = true,
  className = '',
}) {
  const { currentUser, isAdmin, isStaff } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Truncate text
  const truncateText = (text, maxLength) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
  };

  // Handle status change
  const handleStatusChange = (newStatus) => {
    if (onStatusChange) {
      onStatusChange(complaint.id, newStatus);
    }
    setShowMenu(false);
  };

  // Handle assign
  const handleAssign = () => {
    if (onAssign) {
      onAssign(complaint.id);
    }
    setShowMenu(false);
  };

  // Handle delete
  const handleDelete = () => {
    if (onDelete) {
      onDelete(complaint.id);
    }
    setShowMenu(false);
  };

  // Check if user can edit status
  const canEditStatus = () => {
    if (isAdmin) return true;
    if (isStaff && complaint.assignedTo?.id === currentUser?.id) return true;
    return false;
  };

  return (
    <div className={`bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200 hover:shadow-md transition-shadow ${className}`}>
      {/* Card Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <Link 
          to={`/complaints/${complaint.id}`}
          className="text-lg font-medium text-gray-900 hover:text-primary truncate max-w-[70%]"
        >
          {truncateText(complaint.title, 50)}
        </Link>
        
        <div className="flex items-center space-x-2">
          <StatusBadge status={complaint.status} />
          
          {showActions && (isAdmin || isStaff) && (
            <div className="relative">
              <button
                type="button"
                className="text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setShowMenu(!showMenu)}
              >
                <EllipsisVerticalIcon className="h-5 w-5" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
                  <div className="py-1" role="menu" aria-orientation="vertical">
                    {canEditStatus() && (
                      <>
                        <div className="px-4 py-2 text-xs text-gray-500">Change Status</div>
                        <button
                          type="button"
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => handleStatusChange('pending')}
                        >
                          Set as Pending
                        </button>
                        <button
                          type="button"
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => handleStatusChange('in-progress')}
                        >
                          Set as In Progress
                        </button>
                        <button
                          type="button"
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => handleStatusChange('resolved')}
                        >
                          Set as Resolved
                        </button>
                        <button
                          type="button"
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => handleStatusChange('rejected')}
                        >
                          Set as Rejected
                        </button>
                      </>
                    )}
                    
                    {isAdmin && (
                      <>
                        <div className="border-t border-gray-100"></div>
                        <button
                          type="button"
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={handleAssign}
                        >
                          Assign Staff
                        </button>
                        <div className="border-t border-gray-100"></div>
                        <button
                          type="button"
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                          onClick={handleDelete}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Card Body */}
      <div className="px-4 py-3">
        <p className="text-gray-600 mb-4">
          {truncateText(complaint.description, 150)}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          <CategoryBadge category={complaint.category} />
          <PriorityBadge priority={complaint.priority} />
        </div>
        
        <div className="grid grid-cols-2 gap-2 text-sm text-gray-500">
          <div className="flex items-center">
            <ClockIcon className="h-4 w-4 mr-1" />
            <span>{formatDate(complaint.createdAt)}</span>
          </div>
          
          <div className="flex items-center">
            <UserIcon className="h-4 w-4 mr-1" />
            <span>{complaint.user?.name || 'Anonymous'}</span>
          </div>
          
          {complaint.location && (
            <div className="flex items-center">
              <MapPinIcon className="h-4 w-4 mr-1" />
              <span>{truncateText(complaint.location, 30)}</span>
            </div>
          )}
          
          <div className="flex items-center">
            <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" />
            <span>{complaint.comments?.length || 0} comments</span>
          </div>
        </div>
      </div>
      
      {/* Card Footer */}
      {complaint.assignedTo && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-sm">
          <span className="text-gray-500">Assigned to: </span>
          <span className="font-medium text-gray-900">{complaint.assignedTo.name}</span>
        </div>
      )}
    </div>
  );
}

export default ComplaintCard;