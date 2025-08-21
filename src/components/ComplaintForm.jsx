import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import FileUpload from './FileUpload';
import LoadingSpinner from './LoadingSpinner';
import Alert from './Alert';
import MapComponent from './MapComponent';

function ComplaintForm({
  initialData = null,
  onSubmit,
  categories = [],
  isLoading = false,
  isEdit = false,
}) {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    priority: 'normal',
    latitude: null,
    longitude: null,
    attachments: [],
    ...initialData,
  });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [mapVisible, setMapVisible] = useState(false);

  // Reset form when initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: '',
        description: '',
        category: '',
        location: '',
        priority: 'normal',
        latitude: null,
        longitude: null,
        attachments: [],
        ...initialData,
      });
    }
  }, [initialData]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Handle file uploads
  const handleFileUpload = (files) => {
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files],
    }));
  };

  // Handle file removal
  const handleFileRemove = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  // Handle location selection on map
  const handleLocationSelect = (lat, lng) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
    setMapVisible(false);
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }
    
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }
    
    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Please fix the errors in the form',
      });
      return;
    }
    
    try {
      await onSubmit(formData);
      
      if (!isEdit) {
        // Reset form after successful submission (only for new complaints)
        setFormData({
          title: '',
          description: '',
          category: '',
          location: '',
          priority: 'normal',
          latitude: null,
          longitude: null,
          attachments: [],
        });
      }
      
      setAlert({
        show: true,
        type: 'success',
        message: `Complaint ${isEdit ? 'updated' : 'submitted'} successfully!`,
      });
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message: error.message || `Failed to ${isEdit ? 'update' : 'submit'} complaint. Please try again.`,
      });
    }
  };

  return (
    <div className="bg-white shadow-sm rounded-lg p-6">
      {alert.show && (
        <Alert
          type={alert.type}
          title={alert.type === 'success' ? 'Success!' : 'Error!'}
          message={alert.message}
          onClose={() => setAlert({ show: false, type: '', message: '' })}
          autoClose={5000}
          className="mb-4"
        />
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ${errors.title ? 'ring-red-300' : 'ring-gray-300'} placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6`}
            placeholder="Brief title of your complaint"
            disabled={isLoading}
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ${errors.description ? 'ring-red-300' : 'ring-gray-300'} placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6`}
            placeholder="Detailed description of the issue"
            disabled={isLoading}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ${errors.category ? 'ring-red-300' : 'ring-gray-300'} focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6`}
            disabled={isLoading}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id || category.value} value={category.value || category}>
                {category.label || category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category}</p>
          )}
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700">
            Location <span className="text-red-500">*</span>
          </label>
          <div className="mt-1 flex rounded-md shadow-sm">
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className={`block w-full rounded-l-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ${errors.location ? 'ring-red-300' : 'ring-gray-300'} placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6`}
              placeholder="Address or location description"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setMapVisible(!mapVisible)}
              className="relative -ml-px inline-flex items-center gap-x-1.5 rounded-r-md px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              disabled={isLoading}
            >
              {mapVisible ? 'Hide Map' : 'Show Map'}
            </button>
          </div>
          {errors.location && (
            <p className="mt-1 text-sm text-red-600">{errors.location}</p>
          )}
          
          {mapVisible && (
            <div className="mt-2 h-64 border border-gray-300 rounded-md overflow-hidden">
              <MapComponent
                initialCenter={{
                  lat: formData.latitude || 40.7128,
                  lng: formData.longitude || -74.0060,
                }}
                markers={formData.latitude && formData.longitude ? [
                  {
                    id: 'selected-location',
                    position: { lat: formData.latitude, lng: formData.longitude },
                    title: 'Selected Location',
                  },
                ] : []}
                onMapClick={handleLocationSelect}
                interactive={true}
              />
            </div>
          )}
          
          {formData.latitude && formData.longitude && (
            <p className="mt-1 text-xs text-gray-500">
              Selected coordinates: {formData.latitude.toFixed(6)}, {formData.longitude.toFixed(6)}
            </p>
          )}
        </div>

        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
            disabled={isLoading}
          >
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Attachments */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Attachments
          </label>
          <FileUpload
            onFileUpload={handleFileUpload}
            onFileRemove={handleFileRemove}
            files={formData.attachments}
            maxFiles={5}
            maxSize={5 * 1024 * 1024} // 5MB
            acceptedTypes={{
              'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
              'application/pdf': ['.pdf'],
              'application/msword': ['.doc'],
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            }}
            disabled={isLoading}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex justify-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner size="small" text="" />
            ) : (
              isEdit ? 'Update Complaint' : 'Submit Complaint'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ComplaintForm;