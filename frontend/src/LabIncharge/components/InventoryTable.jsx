import React from 'react';
import { getStatusDisplay, formatCurrency, formatDate } from '../utils/helpers';
import { ChevronRight, ArrowUpDown, Info } from 'lucide-react';

const InventoryTable = ({ 
  items, 
  onSelectItem = () => {},
  sortConfig = { key: null, direction: 'ascending' },
  onSort = () => {} 
}) => {

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={14} className="ml-1 text-gray-400" />;
    }
    return sortConfig.direction === 'ascending'
      ? <ArrowUpDown size={14} className="ml-1 text-indigo-500" />
      : <ArrowUpDown size={14} className="ml-1 text-indigo-500 rotate-180" />;
  };

  const handleSort = (key) => {
    onSort(key);
  };

  return (
    <div className="overflow-hidden border border-gray-200 rounded-xl shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th 
              scope="col" 
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              onClick={() => handleSort('name')}
            >
              <div className="flex items-center">
                Item <div className="flex items-center">{getSortIndicator('name')}</div>
              </div>
            </th>
            <th 
              scope="col" 
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              onClick={() => handleSort('type')}
            >
              <div className="flex items-center">
                Type <div className="flex items-center">{getSortIndicator('type')}</div>
              </div>
            </th>
            <th 
              scope="col" 
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              onClick={() => handleSort('lab')}
            >
              <div className="flex items-center">
                Lab <div className="flex items-center">{getSortIndicator('lab')}</div>
              </div>
            </th>
            <th 
              scope="col" 
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              onClick={() => handleSort('status')}
            >
              <div className="flex items-center">
                Status <div className="flex items-center">{getSortIndicator('status')}</div>
              </div>
            </th>
            <th 
              scope="col" 
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              onClick={() => handleSort('purchaseDate')}
            >
              <div className="flex items-center">
                Purchase Date <div className="flex items-center">{getSortIndicator('purchaseDate')}</div>
              </div>
            </th>
            <th 
              scope="col" 
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              onClick={() => handleSort('price')}
            >
              <div className="flex items-center">
                Price <div className="flex items-center">{getSortIndicator('price')}</div>
              </div>
            </th>
            <th scope="col" className="relative px-4 py-3">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {items.map((item) => {
            const status = getStatusDisplay(item.status);
            
            return (
              <tr 
                key={item.id} 
                className="hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => onSelectItem(item)}
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                      <div className="text-xs text-gray-500">{item.serialNumber}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{item.type}</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{item.lab}</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs ${status.bgColor} ${status.textColor} border ${status.borderColor}`}>
                    {status.icon}
                    {status.label}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{formatDate(item.purchaseDate)}</div>
                  <div className="text-xs text-gray-500">{item.age} {item.age === 1 ? 'year' : 'years'} old</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{formatCurrency(item.price)}</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    className="text-indigo-600 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 rounded-full p-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectItem(item);
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      {items.length === 0 && (
        <div className="py-12 text-center bg-white">
          <Info className="mx-auto text-gray-400 mb-3" size={36} />
          <p className="text-gray-500">No items found matching the current filters</p>
        </div>
      )}
    </div>
  );
};

export default InventoryTable; 