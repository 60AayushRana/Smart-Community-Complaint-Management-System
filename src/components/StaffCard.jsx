import { useState } from 'react';
import { 
  UserIcon, 
  EnvelopeIcon, 
  PhoneIcon, 
  BuildingOfficeIcon,
  EllipsisVerticalIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';

function StaffCard({ 
  staff, 
  onAssignComplaints, 
  onReassignAllComplaints, 
  onEdit, 
  onDelete,
  className = '',
}) {
  const [showMenu, setShowMenu] = useState(false);

  // Handle assign complaints
  const handleAssignComplaints = () => {
    if (onAssignComplaints) {
      onAssignComplaints(staff.id);
    }
    setShowMenu(false);
  };

  // Handle reassign all complaints
  const handleReassignAllComplaints = () => {
    if (onReassignAllComplaints) {
      onReassignAllComplaints(staff.id);
    }
    setShowMenu(false);
  };

  // Handle edit
  const handleEdit = () => {
    if (onEdit) {
      onEdit(staff.id);
    }
    setShowMenu(false);
  };

  // Handle delete
  const handleDelete = () => {
    if (onDelete) {
      onDelete(staff.id);
    }
    setShowMenu(false);
  };

  // Get workload color
  const getWorkloadColor = () => {
    const workload = staff.activeComplaints || 0;
    if (workload >= 10) return 'text-red-600';
    if (workload >= 5) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className={`bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200 ${className}`}>
      {/* Card Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <h3 className="text-lg font-medium text-gray-900">{staff.name}</h3>
        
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
                  onClick={handleAssignComplaints}
                >
                  Assign Complaints
                </button>
                {staff.activeComplaints > 0 && (
                  <button
                    type="button"
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={handleReassignAllComplaints}
                  >
                    Reassign All Complaints
                  </button>
                )}
                <button
                  type="button"
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={handleEdit}
                >
                  Edit Staff
                </button>
                <button
                  type="button"
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  onClick={handleDelete}
                >
                  Delete Staff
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
            <span>ID: {staff.id}</span>
          </div>
          
          <div className="flex items-center text-gray-500">
            <EnvelopeIcon className="h-4 w-4 mr-2" />
            <a href={`mailto:${staff.email}`} className="text-primary hover:underline">
              {staff.email}
            </a>
          </div>
          
          {staff.phone && (
            <div className="flex items-center text-gray-500">
              <PhoneIcon className="h-4 w-4 mr-2" />
              <a href={`tel:${staff.phone}`} className="hover:text-primary">
                {staff.phone}
              </a>
            </div>
          )}
          
          <div className="flex items-center text-gray-500">
            <BuildingOfficeIcon className="h-4 w-4 mr-2" />
            <span>{staff.department || 'No Department'}</span>
          </div>
          
          <div className="flex items-center">
            <ClipboardDocumentListIcon className="h-4 w-4 mr-2 text-gray-500" />
            <span className="font-medium">Active Complaints: </span>
            <span className={`ml-1 font-bold ${getWorkloadColor()}`}>
              {staff.activeComplaints || 0}
            </span>
          </div>
        </div>
      </div>
      
      {/* Card Footer */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
        <div className="text-sm text-gray-500">
          <span>Joined: </span>
          <span className="font-medium">
            {new Date(staff.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
        
        <div className="flex items-center">
          <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-1.5"></div>
          <span className="text-sm font-medium text-gray-900">Active</span>
        </div>
      </div>
    </div>
  );
}

export default StaffCard;