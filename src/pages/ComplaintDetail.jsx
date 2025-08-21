import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { complaintService } from '../services/complaintService';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import PriorityBadge from '../components/PriorityBadge';
import CommentSection from '../components/CommentSection';
import RatingStars from '../components/RatingStars';
import MapComponent from '../components/MapComponent';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import { 
  ArrowLeftIcon,
  ClockIcon,
  UserIcon,
  MapPinIcon,
  PencilSquareIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';

function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isAdmin, isStaff } = useAuth();
  
  const [complaint, setComplaint] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [rating, setRating] = useState(0);
  const [showRatingSection, setShowRatingSection] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(null);

  // Fetch complaint details
  useEffect(() => {
    const fetchComplaintDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await complaintService.getComplaintById(id);
        setComplaint(data);
        setComments(data.comments || []);
        setRating(data.rating || 0);
        setShowRatingSection(data.status === 'resolved' && data.user?.id === currentUser?.id && !data.rating);
      } catch (err) {
        setError(err.message || 'Failed to load complaint details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchComplaintDetails();
  }, [id, currentUser?.id]);

  // Handle comment submission
  const handleAddComment = async (commentData) => {
    try {
      const newComment = await complaintService.addComment(id, commentData.text);
      setComments(prevComments => [...prevComments, newComment]);
      return newComment;
    } catch (err) {
      throw new Error(err.message || 'Failed to add comment');
    }
  };

  // Handle complaint deletion
  const handleDelete = async () => {
    try {
      setDeleting(true);
      await complaintService.deleteComplaint(id);
      setShowDeleteModal(false);
      navigate('/complaints', { replace: true });
    } catch (err) {
      setAlert({
        show: true,
        type: 'error',
        message: err.message || 'Failed to delete complaint',
      });
      setShowDeleteModal(false);
      setDeleting(false);
    }
  };

  // Handle rating submission
  const handleRatingSubmit = async () => {
    if (rating === 0) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Please select a rating',
      });
      return;
    }
    
    try {
      setSubmittingRating(true);
      await complaintService.rateComplaint(id, rating);
      setComplaint(prev => ({ ...prev, rating }));
      setShowRatingSection(false);
      setAlert({
        show: true,
        type: 'success',
        message: 'Thank you for your feedback!',
      });
    } catch (err) {
      setAlert({
        show: true,
        type: 'error',
        message: err.message || 'Failed to submit rating',
      });
    } finally {
      setSubmittingRating(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    });
  };

  // Check if user can edit
  const canEdit = () => {
    if (!complaint || !currentUser) return false;
    if (isAdmin) return true;
    return complaint.user?.id === currentUser.id && complaint.status === 'pending';
  };

  // Check if user can delete
  const canDelete = () => {
    if (!complaint || !currentUser) return false;
    if (isAdmin) return true;
    return complaint.user?.id === currentUser.id && ['pending', 'rejected'].includes(complaint.status);
  };

  // Handle image click
  const handleImageClick = (index) => {
    setActiveImageIndex(index);
  };

  // Close image modal
  const closeImageModal = () => {
    setActiveImageIndex(null);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center">
        <LoadingSpinner text="Loading complaint details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading complaint</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <Link
                  to="/complaints"
                  className="text-sm font-medium text-red-600 hover:text-red-500"
                >
                  Go back to complaints
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Complaint not found</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>The complaint you are looking for does not exist or has been removed.</p>
              </div>
              <div className="mt-4">
                <Link
                  to="/complaints"
                  className="text-sm font-medium text-yellow-600 hover:text-yellow-500"
                >
                  Go back to complaints
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {alert.show && (
        <Alert
          type={alert.type}
          title={alert.type === 'success' ? 'Success!' : 'Error!'}
          message={alert.message}
          onClose={() => setAlert({ show: false, type: '', message: '' })}
          autoClose={5000}
          className="mb-6"
        />
      )}
      
      {/* Back button and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center mb-4 sm:mb-0">
          <Link
            to="/complaints"
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeftIcon className="mr-1 h-4 w-4" />
            Back to Complaints
          </Link>
        </div>
        
        <div className="flex space-x-3">
          {canEdit() && (
            <Link
              to={`/complaints/${id}/edit`}
              className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
            >
              <PencilSquareIcon className="-ml-0.5 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
              Edit
            </Link>
          )}
          
          {canDelete() && (
            <button
              type="button"
              className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-red-600 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              onClick={() => setShowDeleteModal(true)}
            >
              <TrashIcon className="-ml-0.5 mr-1.5 h-5 w-5 text-red-500" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Complaint details */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <h1 className="text-xl font-semibold text-gray-900">{complaint.title}</h1>
            <div className="mt-2 md:mt-0">
              <StatusBadge status={complaint.status} size="lg" />
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="md:col-span-2 space-y-6">
              {/* Description */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-2">Description</h2>
                <p className="text-gray-700 whitespace-pre-line">{complaint.description}</p>
              </div>
              
              {/* Attachments */}
              {complaint.attachments && complaint.attachments.length > 0 && (
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-2">Attachments</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {complaint.attachments.map((attachment, index) => (
                      <div 
                        key={index} 
                        className="relative group cursor-pointer border border-gray-200 rounded-lg overflow-hidden"
                        onClick={() => handleImageClick(index)}
                      >
                        {attachment.type?.startsWith('image/') ? (
                          <img 
                            src={attachment.url} 
                            alt={`Attachment ${index + 1}`} 
                            className="w-full h-32 object-cover"
                          />
                        ) : (
                          <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                            <PhotoIcon className="h-10 w-10 text-gray-400" />
                            <span className="sr-only">View attachment</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-opacity duration-200"></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Location Map */}
              {complaint.latitude && complaint.longitude && (
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-2">Location</h2>
                  <div className="h-64 border border-gray-200 rounded-lg overflow-hidden">
                    <MapComponent
                      initialCenter={{
                        lat: complaint.latitude,
                        lng: complaint.longitude,
                      }}
                      markers={[
                        {
                          id: complaint.id,
                          position: { lat: complaint.latitude, lng: complaint.longitude },
                          title: complaint.location,
                          status: complaint.status,
                        },
                      ]}
                      interactive={false}
                    />
                  </div>
                  <p className="mt-2 text-sm text-gray-500">{complaint.location}</p>
                </div>
              )}
              
              {/* Rating Section */}
              {showRatingSection && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h2 className="text-lg font-medium text-blue-900 mb-2">Rate this resolution</h2>
                  <p className="text-sm text-blue-700 mb-4">
                    Your complaint has been resolved. Please rate your satisfaction with the resolution.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <RatingStars
                      value={rating}
                      onChange={setRating}
                      size="large"
                      color="primary"
                      showValue
                      disabled={submittingRating}
                    />
                    
                    <button
                      type="button"
                      className="mt-4 sm:mt-0 inline-flex items-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleRatingSubmit}
                      disabled={submittingRating || rating === 0}
                    >
                      {submittingRating ? (
                        <LoadingSpinner size="small" text="" />
                      ) : (
                        'Submit Rating'
                      )}
                    </button>
                  </div>
                </div>
              )}
              
              {/* Display Rating */}
              {complaint.rating > 0 && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <h2 className="text-lg font-medium text-gray-900 mb-2">User Rating</h2>
                  <div className="flex items-center">
                    <RatingStars
                      value={complaint.rating}
                      size="medium"
                      color="primary"
                      disabled
                      showValue
                    />
                    <span className="ml-2 text-sm text-gray-500">
                      Rated by {complaint.user?.name || 'User'}
                    </span>
                  </div>
                </div>
              )}
              
              {/* Comments Section */}
              <CommentSection
                complaintId={id}
                comments={comments}
                onAddComment={handleAddComment}
                loading={false}
              />
            </div>
            
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Metadata */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Details</h2>
                
                <div className="space-y-3">
                  <div>
                    <div className="text-sm font-medium text-gray-500">Category</div>
                    <div className="mt-1">
                      <CategoryBadge category={complaint.category} />
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-500">Priority</div>
                    <div className="mt-1">
                      <PriorityBadge priority={complaint.priority} />
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-500">Submitted by</div>
                    <div className="mt-1 flex items-center">
                      <UserIcon className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-gray-900">{complaint.user?.name || 'Anonymous'}</span>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-500">Submitted on</div>
                    <div className="mt-1 flex items-center">
                      <ClockIcon className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-gray-900">{formatDate(complaint.createdAt)}</span>
                    </div>
                  </div>
                  
                  {complaint.location && !complaint.latitude && !complaint.longitude && (
                    <div>
                      <div className="text-sm font-medium text-gray-500">Location</div>
                      <div className="mt-1 flex items-center">
                        <MapPinIcon className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-gray-900">{complaint.location}</span>
                      </div>
                    </div>
                  )}
                  
                  {complaint.assignedTo && (
                    <div>
                      <div className="text-sm font-medium text-gray-500">Assigned to</div>
                      <div className="mt-1 flex items-center">
                        <UserIcon className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-gray-900">{complaint.assignedTo.name}</span>
                      </div>
                    </div>
                  )}
                  
                  {complaint.resolvedAt && (
                    <div>
                      <div className="text-sm font-medium text-gray-500">Resolved on</div>
                      <div className="mt-1 flex items-center">
                        <ClockIcon className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-gray-900">{formatDate(complaint.resolvedAt)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Status Timeline */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Status Updates</h2>
                
                <div className="relative">
                  <div className="absolute top-0 bottom-0 left-3 w-0.5 bg-gray-200"></div>
                  
                  <div className="space-y-6">
                    {complaint.statusUpdates?.map((update, index) => (
                      <div key={index} className="relative pl-8">
                        <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-white border-2 border-primary flex items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-primary"></div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            <StatusBadge status={update.status} size="sm" />
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {formatDate(update.timestamp)}
                          </div>
                          {update.comment && (
                            <div className="mt-1 text-sm text-gray-700">
                              {update.comment}
                            </div>
                          )}
                        </div>
                      </div>
                    )) || (
                      <div className="relative pl-8">
                        <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-white border-2 border-primary flex items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-primary"></div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            <StatusBadge status={complaint.status} size="sm" />
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {formatDate(complaint.createdAt)}
                          </div>
                          <div className="mt-1 text-sm text-gray-700">
                            Complaint submitted
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Complaint"
        size="md"
      >
        <div className="p-6">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <ExclamationTriangleIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-medium text-center text-gray-900 mb-2">
            Are you sure you want to delete this complaint?
          </h3>
          <p className="text-sm text-center text-gray-500 mb-6">
            This action cannot be undone. All data associated with this complaint will be permanently removed.
          </p>
          <div className="flex justify-center space-x-4">
            <button
              type="button"
              className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              onClick={() => setShowDeleteModal(false)}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <LoadingSpinner size="small" text="" />
              ) : (
                'Delete'
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* Image Viewer Modal */}
      <Modal
        isOpen={activeImageIndex !== null}
        onClose={closeImageModal}
        size="lg"
      >
        {activeImageIndex !== null && complaint.attachments && complaint.attachments[activeImageIndex] && (
          <div className="p-4">
            <div className="flex justify-center">
              {complaint.attachments[activeImageIndex].type?.startsWith('image/') ? (
                <img
                  src={complaint.attachments[activeImageIndex].url}
                  alt={`Attachment ${activeImageIndex + 1}`}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-8">
                  <PhotoIcon className="h-16 w-16 text-gray-400 mb-4" />
                  <p className="text-gray-700">
                    This attachment is not an image and cannot be previewed.
                  </p>
                  <a
                    href={complaint.attachments[activeImageIndex].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Download File
                  </a>
                </div>
              )}
            </div>
            <div className="mt-4 flex justify-between items-center">
              <button
                type="button"
                className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : complaint.attachments.length - 1))}
                disabled={complaint.attachments.length <= 1}
              >
                Previous
              </button>
              <span className="text-sm text-gray-500">
                {activeImageIndex + 1} of {complaint.attachments.length}
              </span>
              <button
                type="button"
                className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                onClick={() => setActiveImageIndex(prev => (prev < complaint.attachments.length - 1 ? prev + 1 : 0))}
                disabled={complaint.attachments.length <= 1}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ComplaintDetail;