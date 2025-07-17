import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Wrench
} from 'lucide-react';
// import { Tool } from 'lucide-react';

const DamagedEquipment = ({ items, loading, onRequestRepair }) => {
  // Filter items that are damaged
  const damagedItems = items.filter(
    (item) => item.status === "damaged"
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="ml-3 text-indigo-500 font-medium">Loading damaged equipment...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <AlertTriangle size={18} className="text-amber-500" />
          Damaged Equipment
        </h2>
        <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800 flex items-center">
          View All
          <ChevronRight size={16} className="ml-1" />
        </button>
      </div>

      {damagedItems.length > 0 ? (
        <div className="space-y-4">
          {damagedItems.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={18} className="text-red-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-500">
                    {item.lab} • {item.serialNumber}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right mr-3">
                  <p className="text-sm font-medium text-gray-700">Purchase Date</p>
                  <p className="text-xs text-gray-500">
                    {new Date(item.purchaseDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
          
          {damagedItems.length > 5 && (
            <p className="text-center text-sm text-gray-500 pt-2">
              Showing 5 of {damagedItems.length} damaged items.{" "}
              <button className="text-indigo-600 hover:text-indigo-800">
                View all
              </button>
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-10 bg-gray-50 rounded-lg">
          <CheckCircle2 size={48} className="mx-auto text-green-500 mb-3" />
          <p className="text-gray-600 font-medium">No damaged equipment found</p>
          <p className="text-sm text-gray-500 mt-1">
            All equipment is in working condition.
          </p>
        </div>
      )}
    </div>
  );
};

export default DamagedEquipment; 