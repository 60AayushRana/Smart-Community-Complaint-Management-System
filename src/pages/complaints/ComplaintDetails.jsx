import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChatBubbleLeftRightIcon, ClockIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/20/solid';

function ComplaintDetails({ user }) {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);

  useEffect(() => {
    fetchComplaintDetails();
  }, [id]);

  const fetchComplaintDetails = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/complaints/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch complaint details');
      }

      const data = await response.json();
      setComplaint(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/complaints/${id}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: comment }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      const data = await response.json();
      setComplaint(prevState => ({
        ...prevState,
        comments: [...prevState.comments, data],
      }));
      setComment('');
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return;

    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/complaints/${id}/rating`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating, feedback: comment }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit rating');
      }

      const data = await response.json();
      setComplaint(prevState => ({
        ...prevState,
        rating: data.rating,
        feedback: data.feedback,
      }));
      setRating(0);
      setComment('');
    } catch (err) {
      console.error('Error submitting rating:', err);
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
        <Link to="/dashboard" className="mt-4 inline-block btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Complaint Not Found</h2>
        <p className="mt-2 text-gray-600">The complaint you're looking for doesn't exist or you don't have permission to view it.</p>
        <Link to="/dashboard" className="mt-4 inline-block btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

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

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-6">
        <Link to="/dashboard" className="text-primary hover:text-primary/90">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Complaint Header */}
        <div className="px-6 py-4 border-b border-gray-200">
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
        </div>

        {/* Complaint Details */}
        <div className="px-6 py-4">
          <div className="prose max-w-none">
            <p>{complaint.description}</p>
          </div>

          {complaint.location && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-500">Location</h3>
              <p className="mt-1 text-sm text-gray-900">{complaint.location}</p>
            </div>
          )}

          {complaint.images && complaint.images.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Attachments</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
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
                      <p className="text-sm font-medium text-gray-900">{comment.author}</p>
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

        {/* Rating Form (only shown for resolved complaints) */}
        {complaint.status === 'Resolved' && !complaint.rating && (
          <div className="px-6 py-4 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Rate Resolution</h3>
            <p className="mt-1 text-sm text-gray-500">
              Please rate how satisfied you are with the resolution of your complaint.
            </p>

            <form onSubmit={handleRatingSubmit} className="mt-4">
              <div className="flex items-center">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="p-1"
                      onClick={() => setRating(star)}
                    >
                      <StarIcon
                        className={`h-6 w-6 ${rating >= star ? 'text-yellow-400' : 'text-gray-300'}`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                <p className="ml-2 text-sm text-gray-500">
                  {rating > 0 ? `${rating} star${rating > 1 ? 's' : ''}` : 'Select rating'}
                </p>
              </div>

              <div className="mt-4">
                <label htmlFor="feedback" className="block text-sm font-medium text-gray-700">
                  Feedback (optional)
                </label>
                <textarea
                  id="feedback"
                  name="feedback"
                  rows={3}
                  className="input-field mt-1"
                  placeholder="Share your feedback about the resolution..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <div className="mt-4 flex justify-end">
                <button type="submit" className="btn-primary" disabled={rating === 0}>
                  Submit Rating
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default ComplaintDetails;