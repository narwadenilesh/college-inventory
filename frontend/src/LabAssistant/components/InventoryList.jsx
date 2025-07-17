import React from 'react';
import { 
  Edit, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Copy,
  AlertTriangle,
  Wrench
} from 'lucide-react';

const InventoryList = ({ items, onEdit, onDelete, onRequestRepair, loading }) => {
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
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Item Details
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Lab
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Serial Number
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Price
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Purchase Date
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-indigo-50 rounded-lg">
                    {item.type.charAt(0)}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-500">{item.type}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">{item.lab}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(item.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex items-center">
                  <span className="truncate max-w-[120px]" title={item.serialNumber}>
                    {item.serialNumber}
                  </span>
                  <button 
                    className="ml-1 text-gray-400 hover:text-gray-600" 
                    title="Copy serial number"
                    onClick={() => navigator.clipboard.writeText(item.serialNumber)}
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ₹{typeof item.price === 'number' ? Math.round(item.price).toLocaleString('en-IN') : item.price}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(item.purchaseDate).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end items-center space-x-2">
                  <button
                    onClick={() => onEdit(item)}
                    className="text-indigo-600 hover:text-indigo-900 p-1"
                    title="Edit"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="text-red-600 hover:text-red-900 p-1"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                  {item.status === 'damaged' && (
                    <button
                      onClick={() => onRequestRepair(item)}
                      className="text-amber-600 hover:text-amber-900 p-1"
                      title="Request repair"
                    >
                      <Wrench size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryList; 