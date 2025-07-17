import React, { useState, useEffect } from 'react';
import { X, Calendar, Hash, DollarSign, Box, Tag, AlertCircle } from 'lucide-react';
import { getEquipmentCategoriesForLab, DEFAULT_EQUIPMENT_CATEGORIES } from '../../utils/labEquipmentCategories';

const EditInventoryModal = ({ 
  show,
  onClose,
  formData, 
  handleInputChange, 
  handleSubmit, 
  labs 
}) => {
  const [errors, setErrors] = useState({});
  const [equipmentCategories, setEquipmentCategories] = useState([]);

  // Update equipment categories when lab changes
  useEffect(() => {
    if (formData.lab) {
      // Find the selected lab name
      const selectedLab = labs.find(lab => lab._id === formData.lab);
      if (selectedLab) {
        const categories = getEquipmentCategoriesForLab(selectedLab.name);
        setEquipmentCategories(categories);
        
        // If current type is not in the new categories, set the first category as default
        if ((!formData.type || !categories.includes(formData.type)) && categories.length > 0) {
          handleInputChange({
            target: {
              name: 'type',
              value: categories[0]
            }
          });
        }
      }
    } else {
      // Clear equipment categories when no lab is selected
      setEquipmentCategories([]);
      // Clear the type value
      handleInputChange({
        target: {
          name: 'type',
          value: ''
        }
      });
    }
  }, [formData.lab, labs]);

  const validateForm = (e) => {
    e.preventDefault();
    let isValid = true;
    const newErrors = {};

    // Required field validations
    if (!formData.name || formData.name.trim() === '') {
      newErrors.name = "Item name is required";
      isValid = false;
    }

    if (!formData.lab) {
      newErrors.lab = "Please select a lab";
      isValid = false;
    }

    if (!formData.type) {
      newErrors.type = "Please select a type";
      isValid = false;
    }

    if (!formData.serialNumber || formData.serialNumber.trim() === '') {
      newErrors.serialNumber = "Serial number is required";
      isValid = false;
    }

    // If price is a string (from form input), validate it
    if (typeof formData.price === 'string') {
      if (!formData.price || formData.price.trim() === '') {
        newErrors.price = "Price is required";
        isValid = false;
      } else if (isNaN(parseInt(formData.price, 10)) || parseInt(formData.price, 10) < 0) {
        newErrors.price = "Price must be a valid integer";
        isValid = false;
      }
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = "Purchase date is required";
      isValid = false;
    }

    if (!formData.vendor || formData.vendor.trim() === '') {
      newErrors.vendor = "Vendor is required";
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
      handleSubmit(e);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">
              Edit Inventory Item
            </h2>
            <button
              className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-full p-1"
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <form onSubmit={validateForm} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Item Name*
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                  placeholder="Enter item name"
                  required
                />
                <Box className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.name}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lab*
              </label>
              <select
                name="lab"
                value={formData.lab}
                onChange={handleInputChange}
                className={`w-full border ${errors.lab ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                required
              >
                <option value="">Select a lab</option>
                {labs && labs.length > 0 && labs.map((lab) => (
                  <option key={lab._id} value={lab._id}>
                    {lab.name}
                  </option>
                ))}
              </select>
              {errors.lab && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.lab}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type*
              </label>
              <div className="relative">
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className={`w-full appearance-none border ${errors.type ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500 pr-8 ${!formData.lab ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  required
                  disabled={!formData.lab}
                >
                  {!formData.lab ? (
                    <option value="">Please select a lab first</option>
                  ) : (
                    equipmentCategories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))
                  )}
                </select>
                <Tag className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.type}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status*
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="working">Working</option>
                <option value="damaged">Damaged</option>
                <option value="under_repair">Under Repair</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Serial Number*
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.serialNumber ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                  placeholder="Enter serial number"
                  required
                />
                <Hash className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
              {errors.serialNumber && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.serialNumber}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₹)*
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.price ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 pl-8 focus:ring-indigo-500 focus:border-indigo-500`}
                  placeholder="0"
                  step="1"
                  min="0"
                  required
                />
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">₹</span>
              </div>
              {errors.price && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.price}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Date*
              </label>
              <div className="relative">
                <input
                  type="date"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.purchaseDate ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                  required
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
              {errors.purchaseDate && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.purchaseDate}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vendor*
              </label>
              <input
                type="text"
                name="vendor"
                value={formData.vendor}
                onChange={handleInputChange}
                className={`w-full border ${errors.vendor ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500`}
                placeholder="Enter vendor name"
                required
              />
              {errors.vendor && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" /> {errors.vendor}
                </p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="3"
              className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Add additional information about this item..."
            ></textarea>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="py-2.5 px-5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2.5 px-5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditInventoryModal;
 