import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from './LoadingSpinner';

function CommentSection({
  complaintId,
  comments = [],
  onAddComment,
  loading = false,
  className = '',
}) {
  const { currentUser } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handle comment submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      setError('Comment cannot be empty');
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      await onAddComment({
        text: newComment.trim(),
        complaintId,
      });
      
      setNewComment('');
    } catch (err) {
      setError(err.message || 'Failed to add comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    });
  };

  // Get user role badge
  const getUserRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
            Admin
          </span>
        );
      case 'staff':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
            Staff
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <h3 className="text-lg font-medium text-gray-900">Comments</h3>
      
      {/* Comment Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="relative">
                <textarea
                  rows={3}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={submitting}
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  className="inline-flex items-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={submitting || !newComment.trim()}
                >
                  {submitting ? (
                    <LoadingSpinner size="small" text="" />
                  ) : (
                    <>
                      <PaperAirplaneIcon className="-ml-0.5 mr-1.5 h-4 w-4" aria-hidden="true" />
                      Post
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <LoadingSpinner text="Loading comments..." />
        ) : comments.length === 0 ? (
          <p className="text-center text-gray-500 py-4">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                    {comment.user?.name?.charAt(0) || 'U'}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center">
                    <p className="text-sm font-medium text-gray-900">
                      {comment.user?.name || 'Anonymous'}
                    </p>
                    {comment.user?.role && (
                      <div className="ml-2">
                        {getUserRoleBadge(comment.user.role)}
                      </div>
                    )}
                    <p className="ml-auto text-xs text-gray-500">
                      {formatDate(comment.createdAt)}
                    </p>
                  </div>
                  <div className="mt-1 text-sm text-gray-700 whitespace-pre-line">
                    {comment.text}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentSection;