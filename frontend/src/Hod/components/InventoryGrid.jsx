import React from 'react';
import { Loader2, AlertTriangle, Wrench } from 'lucide-react';

const InventoryGrid = ({ items, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <span className="ml-2 text-gray-600">Loading inventory...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6 text-center">
        <p className="text-gray-500">No inventory items found matching your criteria.</p>
      </div>
    );
  }

  // Helper function to get status icon and color
  const getStatusDetails = (status) => {
    switch (status) {
      case 'working':
        return {
          bgColor: 'bg-green-100',
          textColor: 'text-green-700',
          icon: null
        };
      case 'damaged':
        return {
          bgColor: 'bg-red-100',
          textColor: 'text-red-700',
          icon: <AlertTriangle size={14} className="mr-1" />
        };
      case 'under_repair':
        return {
          bgColor: 'bg-amber-100',
          textColor: 'text-amber-700',
          icon: <Wrench size={14} className="mr-1" />
        };
      default:
        return {
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-700',
          icon: null
        };
    }
  };

  // Function to format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((item) => {
        const statusDetails = getStatusDetails(item.status);
        
        return (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium text-gray-800 truncate">{item.name}</h3>
                <div className={`px-2 py-1 rounded-full text-xs flex items-center ${statusDetails.bgColor} ${statusDetails.textColor}`}>
                  {statusDetails.icon}
                  {item.status.replace('_', ' ')}
                </div>
              </div>
              
              <p className="text-sm text-gray-500 mb-4 truncate">{item.type}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Lab:</span>
                  <span className="text-gray-700 font-medium">{item.lab}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Serial #:</span>
                  <span className="text-gray-700 font-medium">{item.serialNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Purchased:</span>
                  <span className="text-gray-700 font-medium">{formatDate(item.purchaseDate)}</span>
                </div>
                {item.price !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Value:</span>
                    <span className="text-gray-700 font-medium">
                      ${typeof item.price === 'number' ? item.price.toLocaleString() : item.price}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default InventoryGrid; 