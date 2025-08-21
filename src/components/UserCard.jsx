import { useState } from 'react';
import { 
  UserIcon, 
  EnvelopeIcon, 
  PhoneIcon, 
  ClipboardDocumentListIcon,
  EllipsisVerticalIcon,
  ShieldCheckIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

function UserCard({ 
  user, 
  onEdit, 
  onDelete, 
  onChangeRole,
  className = '',
}) {
  const [showMenu, setShowMenu] = useState(false);

  // Handle edit
  const handleEdit = () => {
    if (onEdit) {
      onEdit(user.id);
    }
    setShowMenu(false);
  };

  // Handle delete
  const handleDelete = () => {
    if (onDelete) {
      onDelete(user.id);
    }
    setShowMenu(false);
  };

  // Handle role change
  const handleRoleChange = (newRole) => {
    if (onChangeRole) {
      onChangeRole(user.id, newRole);
    }
    setShowMenu(false);
  };

  // Get role badge
  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            Admin
          </span>
        );
      case 'staff':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Staff
          </span>
        );
      case 'user':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            User
          </span>
        );
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={`bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200 ${className}`}>
      {/* Card Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <div className="flex items-center">
          <h3 className="text-lg font-medium text-gray-900">{user.name}</h3>
          <div className="ml-2">{getRoleBadge(user.role)}</div>
        </div>
        
        <div className="relative">
          <button
            type="button"
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
            onClick={() => setShowMenu(!showMenu)}
          >
            <EllipsisVerticalIcon className="h-5 w-5" />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
              <div className="py-1" role="menu" aria-orientation="vertical">
                <button
                  type="button"
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={handleEdit}
                >
                  Edit User
                </button>
                
                <div className="border-t border-gray-100 my-1"></div>
                <div className="px-4 py-1 text-xs text-gray-500">Change Role</div>
                
                {user.role !== 'admin' && (
                  <button
                    type="button"
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => handleRoleChange('admin')}
                  >
                    Make Admin
                  </button>
                )}
                
                {user.role !== 'staff' && (
                  <button
                    type="button"
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => handleRoleChange('staff')}
                  >
                    Make Staff
                  </button>
                )}
                
                {user.role !== 'user' && (
                  <button
                    type="button"
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => handleRoleChange('user')}
                  >
                    Make Regular User
                  </button>
                )}
                
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  type="button"
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  onClick={handleDelete}
                >
                  Delete User
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Card Body */}
      <div className="px-4 py-3">
        <div className="grid grid-cols-1 gap-3 text-sm">
          <div className="flex items-center text-gray-500">
            <UserIcon className="h-4 w-4 mr-2" />
            <span>ID: {user.id}</span>
          </div>
          
          <div className="flex items-center text-gray-500">
            <EnvelopeIcon className="h-4 w-4 mr-2" />
            <a href={`mailto:${user.email}`} className="text-primary hover:underline">
              {user.email}
            </a>
          </div>
          
          {user.phone && (
            <div className="flex items-center text-gray-500">
              <PhoneIcon className="h-4 w-4 mr-2" />
              <a href={`tel:${user.phone}`} className="hover:text-primary">
                {user.phone}
              </a>
            </div>
          )}
          
          <div className="flex items-center text-gray-500">
            <ClipboardDocumentListIcon className="h-4 w-4 mr-2" />
            <span>Total Complaints: {user.totalComplaints || 0}</span>
          </div>
          
          {user.role === 'staff' && user.department && (
            <div className="flex items-center text-gray-500">
              <ShieldCheckIcon className="h-4 w-4 mr-2" />
              <span>Department: {user.department}</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Card Footer */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
        <div className="text-sm text-gray-500 flex items-center">
          <CalendarIcon className="h-4 w-4 mr-1" />
          <span>Joined: {formatDate(user.createdAt)}</span>
        </div>
        
        <div className="flex items-center">
          <div className={`h-2.5 w-2.5 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-red-500'} mr-1.5`}></div>
          <span className="text-sm font-medium text-gray-900">{user.isActive ? 'Active' : 'Inactive'}</span>
        </div>
      </div>
    </div>
  );
}

export default UserCard;