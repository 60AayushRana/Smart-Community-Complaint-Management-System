import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChatBubbleLeftRightIcon,
  ClockIcon,
  UserCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  MapPinIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/20/solid';

function AdminComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [staffMembers, setStaffMembers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    category: '',
    priority: '',
  });

  useEffect(() => {
    fetchComplaintDetails();
    fetchStaffMembers();
  }, [id]);

  const fetchComplaintDetails = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/complaints/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch complaint details');
      }

      const data = await response.json();
      setComplaint(data);
      setStatus(data.status);
      setAssignedTo(data.assignedTo || '');
      setEditData({
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority || 'medium',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaffMembers = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch('/api/admin/staff', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch staff members');
      }

      const data = await response.json();
      setStaffMembers(data);
    } catch (err) {
      console.error('Error fetching staff members:', err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/complaints/${id}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: comment, isAdminComment: true }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      const data = await response.json();
      setComplaint((prevState) => ({
        ...prevState,
        comments: [...prevState.comments, data],
      }));
      setComment('');
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleStatusChange = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/complaints/${id}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      const data = await response.json();
      setComplaint((prevState) => ({
        ...prevState,
        status: data.status,
        timeline: [...prevState.timeline, {
          description: `Status updated to ${data.status}`,
          timestamp: new Date().toISOString(),
        }],
      }));
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleAssignStaff = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/complaints/${id}/assign`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ staffId: assignedTo }),
      });

      if (!response.ok) {
        throw new Error('Failed to assign staff');
      }

      const data = await response.json();
      const assignedStaff = staffMembers.find((staff) => staff.id === assignedTo);
      setComplaint((prevState) => ({
        ...prevState,
        assignedTo: data.assignedTo,
        timeline: [...prevState.timeline, {
          description: `Assigned to ${assignedStaff ? assignedStaff.name : 'staff member'}`,
          timestamp: new Date().toISOString(),
          assignedTo: assignedStaff ? assignedStaff.name : undefined,
        }],
      }));
    } catch (err) {
      console.error('Error assigning staff:', err);
    }
  };

  const handleSaveEdit = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/complaints/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editData),
      });

      if (!response.ok) {
        throw new Error('Failed to update complaint');
      }

      const data = await response.json();
      setComplaint((prevState) => ({
        ...prevState,
        ...data,
        timeline: [...prevState.timeline, {
          description: 'Complaint details updated by admin',
          timestamp: new Date().toISOString(),
        }],
      }));
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating complaint:', err);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
      return;
    }

    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/complaints/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete complaint');
      }

      navigate('/admin/complaints');
    } catch (err) {
      console.error('Error deleting complaint:', err);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-50';
      case 'in progress':
        return 'text-blue-600 bg-blue-50';
      case 'resolved':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-orange-600 bg-orange-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-red-600">Error</h2>
        <p className="mt-2 text-gray-600">{error}</p>
        <Link to="/admin/complaints" className="mt-4 inline-block btn-primary">
          Back to Complaints
        </Link>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Complaint Not Found</h2>
        <p className="mt-2 text-gray-600">The complaint you're looking for doesn't exist or you don't have permission to view it.</p>
        <Link to="/admin/complaints" className="mt-4 inline-block btn-primary">
          Back to Complaints
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/admin/complaints" className="text-primary hover:text-primary/90">
            ← Back to Complaints
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Complaint #{id.substring(0, 8)}
          </h1>
        </div>
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <PencilSquareIcon className="-ml-0.5 mr-2 h-4 w-4" aria-hidden="true" />
            {isEditing ? 'Cancel Edit' : 'Edit'}
          </button>
          <button
            type="button"
            onClick={handleDeleteComplaint}
            className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            <TrashIcon className="-ml-0.5 mr-2 h-4 w-4" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Complaint Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                  Title
                </label>
                <input
                  type="text"
                  id="title"
                  className="mt-1 input-field"
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <select
                    id="category"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                    value={editData.category}
                    onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                  >
                    <option value="infrastructure">Infrastructure</option>
                    <option value="sanitation">Sanitation</option>
                    <option value="safety">Safety</option>
                    <option value="noise">Noise</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <select
                    id="priority"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                    value={editData.priority}
                    onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  className="mt-1 input-field"
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleSaveEdit}
                >
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{complaint.title}</h1>
                  <div className="mt-1 flex items-center space-x-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${getStatusColor(
                        complaint.status
                      )}`}
                    >
                      {complaint.status}
                    </span>
                    <span className="text-sm text-gray-500">{complaint.category}</span>
                    {complaint.priority && (
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${getPriorityColor(
                          complaint.priority
                        )}`}
                      >
                        {complaint.priority} priority
                      </span>
                    )}
                    <span className="text-sm text-gray-500">
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                {complaint.status === 'Resolved' && complaint.rating && (
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[0, 1, 2, 3, 4].map((rating) => (
                        <StarIcon
                          key={rating}
                          className={`h-5 w-5 ${
                            complaint.rating > rating ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="ml-2 text-sm text-gray-600">{complaint.rating}/5</p>
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-md">
                  <h3 className="text-sm font-medium text-gray-500">Submitted By</h3>
                  <div className="mt-2 flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <UserCircleIcon className="h-6 w-6 text-gray-600" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">{complaint.user.name}</p>
                      <p className="text-sm text-gray-500">{complaint.user.email}</p>
                      {complaint.user.phone && (
                        <p className="text-sm text-gray-500">{complaint.user.phone}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-md">
                  <h3 className="text-sm font-medium text-gray-500">Management</h3>
                  <div className="mt-2 space-y-3">
                    <div>
                      <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <div className="mt-1 flex rounded-md shadow-sm">
                        <select
                          id="status"
                          className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleStatusChange}
                          className="ml-3 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                          Update
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700">
                        Assign To
                      </label>
                      <div className="mt-1 flex rounded-md shadow-sm">
                        <select
                          id="assignedTo"
                          className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                          value={assignedTo}
                          onChange={(e) => setAssignedTo(e.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {staffMembers.map((staff) => (
                            <option key={staff.id} value={staff.id}>
                              {staff.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleAssignStaff}
                          className="ml-3 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Complaint Details */}
        {!isEditing && (
          <div className="px-6 py-4">
            <div className="prose max-w-none">
              <h3 className="text-lg font-medium text-gray-900">Description</h3>
              <p>{complaint.description}</p>
            </div>

            {complaint.location && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-500 flex items-center">
                  <MapPinIcon className="h-5 w-5 mr-1 text-gray-400" />
                  Location
                </h3>
                <p className="mt-1 text-sm text-gray-900">{complaint.location}</p>
              </div>
            )}

            {complaint.images && complaint.images.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-500 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-1 text-gray-400" />
                  Attachments
                </h3>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {complaint.images.map((image, index) => (
                    <a
                      key={index}
                      href={image.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-40 overflow-hidden rounded-lg"
                    >
                      <img
                        src={image.url}
                        alt={`Attachment ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="px-6 py-4 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Timeline</h3>
          <div className="flow-root mt-4">
            <ul className="-mb-8">
              {complaint.timeline && complaint.timeline.map((event, index) => (
                <li key={index}>
                  <div className="relative pb-8">
                    {index !== complaint.timeline.length - 1 ? (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                          <ClockIcon className="h-5 w-5 text-white" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-gray-500">
                            {event.description}{' '}
                            {event.assignedTo && (
                              <span className="font-medium text-gray-900">
                                Assigned to {event.assignedTo}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500">
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Comments */}
        <div className="px-6 py-4 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Comments</h3>
          <div className="flow-root mt-4">
            <ul className="-mb-8">
              {complaint.comments && complaint.comments.map((comment, index) => (
                <li key={index} className="pb-4">
                  <div className="flex space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <UserCircleIcon className="h-6 w-6 text-gray-600" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {comment.author}
                        {comment.isAdminComment && (
                          <span className="ml-2 inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                            Admin
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-500">{new Date(comment.timestamp).toLocaleString()}</p>
                      <div className="mt-2 text-sm text-gray-700">
                        <p>{comment.text}</p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Add Comment Form */}
          <div className="mt-6">
            <form onSubmit={handleCommentSubmit}>
              <div className="flex space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <UserCircleIcon className="h-6 w-6 text-gray-600" aria-hidden="true" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div>
                    <label htmlFor="comment" className="sr-only">
                      Add your comment
                    </label>
                    <textarea
                      id="comment"
                      name="comment"
                      rows={3}
                      className="input-field"
                      placeholder="Add your comment..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-end">
                    <button
                      type="submit"
                      className="btn-primary inline-flex items-center space-x-2"
                    >
                      <ChatBubbleLeftRightIcon className="h-5 w-5" />
                      <span>Comment</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminComplaintDetail;