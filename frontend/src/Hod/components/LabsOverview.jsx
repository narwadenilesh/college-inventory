import React from 'react';
import { Building, Users, Package, AlertTriangle, CheckCircle } from 'lucide-react';

const LabsOverview = ({ labs = [], setLabFilter = () => {}, setActiveTab = () => {}, inventoryItems = [] }) => {
  if (labs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 text-center">
        <p className="text-gray-500">No labs found for your department.</p>
      </div>
    );
  }

  // Function to handle view lab details button click
  const handleViewLabDetails = (lab) => {
    // Set the lab filter to the selected lab
    setLabFilter(lab.name);
    // Switch to the inventory tab to view lab-specific inventory
    setActiveTab('inventory');
  };

  // Function to count equipment by lab and status
  const getLabStats = (labName) => {
    const labItems = inventoryItems.filter(item => item.lab === labName);
    
    return {
      total: labItems.length,
      working: labItems.filter(item => item.status === 'working').length,
      damaged: labItems.filter(item => item.status === 'damaged').length,
    };
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Department Labs</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {labs.map(lab => {
          const stats = getLabStats(lab.name);
          
          return (
            <div key={lab._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-4">
                <div className="flex items-center mb-3">
                  <span className="p-2 rounded-lg bg-indigo-100 text-indigo-600 mr-3">
                    <Building size={20} />
                  </span>
                  <div>
                    <h3 className="font-medium text-gray-800">{lab.name}</h3>
                    <p className="text-sm text-gray-500">{lab.department}</p>
                  </div>
                </div>
                
                <div className="space-y-2 mt-4">
                  <div className="flex items-center justify-between py-1 border-b border-gray-100">
                    <div className="flex items-center text-sm text-gray-600">
                      <Users size={16} className="mr-2" />
                      <span>Lab Incharge</span>
                    </div>
                    <span className="text-sm font-medium">{lab.incharge ? lab.incharge.name : 'Not Assigned'}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-1 border-b border-gray-100">
                    <div className="flex items-center text-sm text-gray-600">
                      <Package size={16} className="mr-2" />
                      <span>Total Equipment</span>
                    </div>
                    <span className="text-sm font-medium">{stats.total}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-1 border-b border-gray-100">
                    <div className="flex items-center text-sm text-gray-600">
                      <CheckCircle size={16} className="mr-2" />
                      <span>Working</span>
                    </div>
                    <span className="text-sm font-medium text-green-600">{stats.working}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-1">
                    <div className="flex items-center text-sm text-gray-600">
                      <AlertTriangle size={16} className="mr-2" />
                      <span>Damaged</span>
                    </div>
                    <span className="text-sm font-medium text-red-600">{stats.damaged}</span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <button 
                    className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-medium text-sm transition-colors"
                    onClick={() => handleViewLabDetails(lab)}
                  >
                    View Lab Details
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LabsOverview; 