import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import ComplaintForm from '../components/ComplaintForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

function NewComplaint() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await complaintService.getCategories();
        setCategories(data);
      } catch (err) {
        setError(err.message || 'Failed to load categories');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, []);

  // Handle form submission
  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      setError(null);
      
      const newComplaint = await complaintService.createComplaint(formData);
      
      // Navigate to the new complaint detail page
      navigate(`/complaints/${newComplaint.id}`, { replace: true });
      
      return newComplaint;
    } catch (err) {
      setError(err.message || 'Failed to submit complaint');
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          to="/complaints"
          className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
        >
          <ArrowLeftIcon className="mr-1 h-4 w-4" />
          Back to Complaints
        </Link>
      </div>
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Submit a New Complaint</h1>
        <p className="mt-2 text-sm text-gray-500">
          Please provide detailed information about your complaint to help us address it effectively.
        </p>
      </div>
      
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner text="Loading form..." />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading form</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ComplaintForm
          categories={categories}
          onSubmit={handleSubmit}
          isLoading={submitting}
        />
      )}
    </div>
  );
}

export default NewComplaint;

// Import ExclamationTriangleIcon
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';