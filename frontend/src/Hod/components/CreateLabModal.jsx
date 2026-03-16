import React, { useState } from 'react';
import { X, Building, AlertCircle } from 'lucide-react';

const CreateLabModal = ({ show, onClose, onSuccess, userDepartment }) => {
  const [formData, setFormData] = useState({
    name: '',
    department: userDepartment || '',
    labnumber: '',
    capacity: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Lab name is required';
    }
    
    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    }
    
    if (!formData.labnumber.trim()) {
      newErrors.labnumber = 'Lab number is required';
    }
    
    if (formData.capacity && (isNaN(formData.capacity) || parseInt(formData.capacity) < 0)) {
      newErrors.capacity = 'Capacity must be a positive number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const { api } = await import('../../utlis');
      const payload = {
        name: formData.name.trim(),
        department: formData.department.trim(),
        labnumber: formData.labnumber.trim(),
        capacity: formData.capacity ? parseInt(formData.capacity) : 0
      };
      
      const response = await api.post('/lab', payload);
      
      // Reset form
      setFormData({
        name: '',
        department: userDepartment || '',
        labnumber: '',
        capacity: ''
      });
      setErrors({});
      
      // Call success callback to refresh labs list
      if (onSuccess) {
        onSuccess(response.data);
      }
      
      onClose();
    } catch (err) {
      console.error('Error creating lab:', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Failed to create lab. Please try again.';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      department: userDepartment || '',
      labnumber: '',
      capacity: ''
    });
    setErrors({});
    onClose();
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <Building className="mr-2" size={20} />
              Create New Lab
            </h2>
            <button
              className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-full p-1"
              onClick={handleClose}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {errors.submit && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
              <AlertCircle size={16} className="mr-2" />
              <span className="text-sm">{errors.submit}</span>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lab Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                placeholder="e.g., Computer Lab 1"
                required
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department *
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={`w-full border ${errors.department ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                required
              >
                <option value="">Select Department</option>
                <option value="Computer">Computer Engineering</option>
                <option value="Electronic and Telecommunication">Electronic and Telecommunication</option>
                <option value="Information Technology">Information Technology</option>
              </select>
              {errors.department && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.department}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lab Number *
              </label>
              <input
                type="text"
                name="labnumber"
                value={formData.labnumber}
                onChange={handleChange}
                className={`w-full border ${errors.labnumber ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                placeholder="e.g., A1-101"
                required
              />
              {errors.labnumber && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.labnumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Capacity (Optional)
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="0"
                className={`w-full border ${errors.capacity ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                placeholder="e.g., 30"
              />
              {errors.capacity && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.capacity}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              className="py-2.5 px-5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2.5 px-5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Lab'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateLabModal;

