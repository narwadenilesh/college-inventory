import React from 'react';
import { X, FileText, DollarSign } from 'lucide-react';

const RequestFormModal = ({ 
  show,
  onClose,
  formData, 
  handleInputChange, 
  handleSubmit, 
  labs,
  items 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 bg-indigo-50">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="bg-indigo-100 p-2 rounded-lg mr-3">
                <FileText size={24} className="text-indigo-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  New Request Form
                </h2>
                <p className="text-sm text-gray-600">Request new equipment or repairs</p>
              </div>
            </div>
            <button
              className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-full p-1"
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Request Type*
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div 
                  className={`border rounded-lg p-4 cursor-pointer ${
                    formData.type === "procurement" 
                      ? "border-indigo-500 bg-indigo-50" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => handleInputChange({ target: { name: 'type', value: 'procurement' } })}
                >
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="type"
                      value="procurement"
                      checked={formData.type === "procurement"}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                    />
                    <label className="ml-3 block text-sm font-medium text-gray-700">
                      Procurement Request
                    </label>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Request new equipment or supplies for the lab
                  </p>
                </div>
                
                <div 
                  className={`border rounded-lg p-4 cursor-pointer ${
                    formData.type === "repair" 
                      ? "border-indigo-500 bg-indigo-50" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => handleInputChange({ target: { name: 'type', value: 'repair' } })}
                >
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="type"
                      value="repair"
                      checked={formData.type === "repair"}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                    />
                    <label className="ml-3 block text-sm font-medium text-gray-700">
                      Repair Request
                    </label>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Request repairs for damaged equipment
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Request Title*
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter a brief title for your request"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lab Location*
              </label>
              <select
                name="lab"
                value={formData.lab}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="">Select a lab</option>
                {labs && labs.length > 0 && labs.map((lab) => (
                  <option key={lab._id} value={lab._id}>
                    {lab.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description*
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Provide details about your request..."
                required
              ></textarea>
            </div>
            
            {formData.type === "procurement" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estimated Cost (₹)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="estimatedCost"
                    value={formData.estimatedCost}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 pl-8 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0.00"
                  />
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                </div>
              </div>
            )}
            
            {formData.type === "repair" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item to Repair
                </label>
                <select
                  name="item"
                  value={formData.item}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select an item</option>
                  {items && items.filter(item => item.status === 'damaged').map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} - {item.serialNumber}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-8">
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
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestFormModal; 