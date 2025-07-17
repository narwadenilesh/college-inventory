import React from 'react';
import { 
  Edit, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Clock,
  AlertTriangle,
  Wrench
} from 'lucide-react';

const InventoryGrid = ({ items, onEdit, onDelete, onRequestRepair, loading }) => {
  // Helper function to render status badge
  const getStatusBadge = (status) => {
    if (status === 'working') {
      return (
        <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full flex items-center">
          <CheckCircle2 size={12} className="mr-1" />
          Working
        </span>
      );
    } else if (status === 'damaged') {
      return (
        <span className="bg-red-100 text-red-800 text-xs px-2.5 py-1 rounded-full flex items-center">
          <XCircle size={12} className="mr-1" />
          Damaged
        </span>
      );
    } else {
      return (
        <span className="bg-yellow-100 text-yellow-800 text-xs px-2.5 py-1 rounded-full flex items-center">
          <Clock size={12} className="mr-1" />
          Under Repair
        </span>
      );
    }
  };

  // Get icon based on item type
  const getItemTypeIcon = (type) => {
    const iconSize = 18;
    const iconClass = "text-indigo-500 bg-indigo-50 p-1 rounded";
    
    // These would be properly imported and rendered in a real app
    // Icons are placeholders
    const icons = {
      'Computer': <div className={iconClass}>💻</div>,
      'Laptop': <div className={iconClass}>💻</div>,
      'Printer': <div className={iconClass}>🖨️</div>,
      'Projector': <div className={iconClass}>📽️</div>,
      'Network': <div className={iconClass}>🌐</div>,
      'Scientific Equipment': <div className={iconClass}>🔬</div>,
      'Furniture': <div className={iconClass}>🪑</div>,
      'Other': <div className={iconClass}>📦</div>
    };
    
    return icons[type] || icons['Other'];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="ml-3 text-indigo-500 font-medium">Loading inventory...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-xl border border-gray-200">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 mb-4">
          <AlertTriangle className="text-indigo-500" size={24} />
        </div>
        <h3 className="text-lg font-medium text-gray-900">No items found</h3>
        <p className="mt-2 text-gray-500">Try changing your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {items.map((item) => (
        <div
          key={item.id}
          className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow group"
        >
          <div
            className={`h-1.5 ${
              item.status === "working"
                ? "bg-green-500"
                : item.status === "damaged"
                ? "bg-red-500"
                : "bg-yellow-500"
            }`}
          ></div>
          <div className="p-5">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                {getItemTypeIcon(item.type)}
                <div>
                  <h3 className="font-semibold text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.type}</p>
                </div>
              </div>
              {getStatusBadge(item.status)}
            </div>

            <div className="border-t border-b border-gray-100 py-3 my-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500">Lab Location</span>
                <span className="text-sm font-medium bg-gray-100 px-2 py-0.5 rounded">
                  {item.lab}
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
              <div>
                <p className="text-gray-500">Serial Number</p>
                <p className="font-medium truncate" title={item.serialNumber}>{item.serialNumber}</p>
              </div>
              <div>
                <p className="text-gray-500">Price</p>
                <p className="font-medium">₹{typeof item.price === 'number' ? Math.round(item.price).toLocaleString('en-IN') : item.price}</p>
              </div>
              <div>
                <p className="text-gray-500">Purchase Date</p>
                <p className="font-medium">
                  {new Date(item.purchaseDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Vendor</p>
                <p className="font-medium truncate" title={item.vendor}>{item.vendor}</p>
              </div>
            </div>
            
            {/* Actions */}
            <div className="pt-3 border-t border-gray-100">
              <div className="flex gap-1">
                <button 
                  onClick={() => onEdit(item)}
                  className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Edit item"
                >
                  <Edit size={16} />
                </button>
                <button 
                  onClick={() => onDelete(item.id)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete item"
                >
                  <Trash2 size={16} />
                </button>
                {item.status === 'damaged' && (
                  <button 
                    onClick={() => onRequestRepair(item)}
                    className="p-2 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                    title="Request repair"
                  >
                    <Wrench size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default InventoryGrid; 