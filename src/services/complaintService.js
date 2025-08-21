import api from './api';

export const complaintService = {
  // Get all complaints (with optional filters)
  getComplaints: async (params = {}) => {
    try {
      const response = await api.get('/complaints', { params });
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get user's complaints
  getUserComplaints: async (params = {}) => {
    try {
      const response = await api.get('/complaints/my-complaints', { params });
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get complaint by ID
  getComplaintById: async (id) => {
    try {
      const response = await api.get(`/complaints/${id}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Create a new complaint
  createComplaint: async (complaintData) => {
    try {
      // If complaint data includes files, use FormData
      if (complaintData.images && complaintData.images.length > 0) {
        const formData = new FormData();
        
        // Append text fields
        Object.keys(complaintData).forEach(key => {
          if (key !== 'images') {
            formData.append(key, complaintData[key]);
          }
        });
        
        // Append images
        complaintData.images.forEach(image => {
          formData.append('images', image);
        });
        
        const response = await api.post('/complaints', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } else {
        // Regular JSON request if no files
        const response = await api.post('/complaints', complaintData);
        return response.data;
      }
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Update a complaint
  updateComplaint: async (id, complaintData) => {
    try {
      // Handle FormData for image uploads similar to createComplaint
      if (complaintData.images && complaintData.images.length > 0) {
        const formData = new FormData();
        
        Object.keys(complaintData).forEach(key => {
          if (key !== 'images') {
            formData.append(key, complaintData[key]);
          }
        });
        
        complaintData.images.forEach(image => {
          if (typeof image === 'string') {
            // If it's a URL string, it's an existing image
            formData.append('existingImages', image);
          } else {
            // If it's a File object, it's a new image
            formData.append('images', image);
          }
        });
        
        const response = await api.put(`/complaints/${id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } else {
        const response = await api.put(`/complaints/${id}`, complaintData);
        return response.data;
      }
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Delete a complaint
  deleteComplaint: async (id) => {
    try {
      const response = await api.delete(`/complaints/${id}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Add a comment to a complaint
  addComment: async (complaintId, commentData) => {
    try {
      const response = await api.post(`/complaints/${complaintId}/comments`, commentData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get comments for a complaint
  getComments: async (complaintId) => {
    try {
      const response = await api.get(`/complaints/${complaintId}/comments`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Update complaint status (admin/staff only)
  updateStatus: async (complaintId, statusData) => {
    try {
      const response = await api.put(`/complaints/${complaintId}/status`, statusData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Assign complaint to staff (admin only)
  assignComplaint: async (complaintId, assignmentData) => {
    try {
      const response = await api.put(`/complaints/${complaintId}/assign`, assignmentData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Rate a resolved complaint
  rateComplaint: async (complaintId, ratingData) => {
    try {
      const response = await api.post(`/complaints/${complaintId}/rate`, ratingData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get complaint statistics (admin/staff dashboard)
  getStatistics: async () => {
    try {
      const response = await api.get('/complaints/statistics');
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get complaint categories
  getCategories: async () => {
    try {
      const response = await api.get('/complaints/categories');
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },
};