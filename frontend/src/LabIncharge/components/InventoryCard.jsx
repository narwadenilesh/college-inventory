import React from 'react';
import { getStatusDisplay, formatCurrency, formatDate } from '../utils/helpers';
import { Clock, Tag, DollarSign, CalendarDays, Building, FileText } from 'lucide-react';

const InventoryCard = ({ item }) => {
  const status = getStatusDisplay(item.status);
  
  return (
    <div className="group bg-white border border-gray-200 hover:border-gray-300 rounded-xl shadow-sm hover:shadow transition-all duration-200 overflow-hidden">
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-800 truncate text-lg group-hover:text-indigo-600 transition-colors">
            {item.name}
          </h3>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs ${status.bgColor} ${status.textColor} border ${status.borderColor}`}>
            {status.icon}
            {status.label}
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 mb-4 text-gray-500 text-sm">
          <Tag size={14} />
          <span>{item.type}</span>
          <span className="mx-1">•</span>
          <span className="text-xs font-medium bg-gray-100 px-2 py-0.5 rounded-md">{item.serialNumber}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="flex items-center gap-1.5 text-sm">
            <div className="p-1.5 bg-indigo-50 text-indigo-500 rounded">
              <CalendarDays size={14} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Purchased</p>
              <p className="text-sm font-medium">{formatDate(item.purchaseDate)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-sm">
            <div className="p-1.5 bg-green-50 text-green-500 rounded">
              <DollarSign size={14} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Price</p>
              <p className="text-sm font-medium">{formatCurrency(item.price)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-sm">
            <div className="p-1.5 bg-amber-50 text-amber-500 rounded">
              <Clock size={14} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Age</p>
              <p className="text-sm font-medium">{item.age} {item.age === 1 ? 'year' : 'years'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-sm">
            <div className="p-1.5 bg-blue-50 text-blue-500 rounded">
              <Building size={14} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Vendor</p>
              <p className="text-sm font-medium truncate max-w-[80px]">{item.vendor}</p>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-sm mb-1">
            <div className="p-1.5 bg-purple-50 text-purple-500 rounded">
              <Building size={14} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Lab</p>
              <p className="text-sm font-medium">{item.lab || "Unknown Lab"}</p>
            </div>
          </div>
        </div>
        
        {item.notes && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-start gap-1.5 text-sm">
              <FileText size={14} className="text-gray-400 mt-0.5" />
              <p className="text-sm text-gray-600 line-clamp-2">{item.notes}</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default InventoryCard; 