import React, { useState } from 'react';

const DepartmentStats = ({ inventoryItems }) => {
  const [chartType, setChartType] = useState('status');
  
  // Count items by status
  const statusCounts = {
    working: inventoryItems.filter(item => item.status === 'working').length,
    damaged: inventoryItems.filter(item => item.status === 'damaged').length,
    under_repair: inventoryItems.filter(item => item.status === 'under_repair').length
  };
  
  // Count items by lab
  const labCounts = {};
  inventoryItems.forEach(item => {
    if (!labCounts[item.lab]) {
      labCounts[item.lab] = 0;
    }
    labCounts[item.lab]++;
  });
  
  // Count items by type
  const typeCounts = {};
  inventoryItems.forEach(item => {
    if (!typeCounts[item.type]) {
      typeCounts[item.type] = 0;
    }
    typeCounts[item.type]++;
  });
  
  // Sort labs by count for display
  const sortedLabs = Object.entries(labCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5); // Get top 5
  
  // Sort types by count for display
  const sortedTypes = Object.entries(typeCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5); // Get top 5
  
  const renderStatusChart = () => {
    const total = statusCounts.working + statusCounts.damaged + statusCounts.under_repair;
    if (total === 0) return <p className="text-gray-500">No inventory data available.</p>;
    
    const workingPercent = (statusCounts.working / total) * 100;
    const damagedPercent = (statusCounts.damaged / total) * 100;
    const repairPercent = (statusCounts.under_repair / total) * 100;
    
    return (
      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
          <div className="flex h-4 rounded-full overflow-hidden">
            <div 
              className="bg-green-500" 
              style={{ width: `${workingPercent}%` }}
              title={`Working: ${statusCounts.working} (${workingPercent.toFixed(1)}%)`}
            ></div>
            <div 
              className="bg-red-500" 
              style={{ width: `${damagedPercent}%` }}
              title={`Damaged: ${statusCounts.damaged} (${damagedPercent.toFixed(1)}%)`}
            ></div>
            <div 
              className="bg-amber-500" 
              style={{ width: `${repairPercent}%` }}
              title={`Under Repair: ${statusCounts.under_repair} (${repairPercent.toFixed(1)}%)`}
            ></div>
          </div>
        </div>
        
        <div className="flex flex-wrap justify-center gap-6">
          <div className="flex items-center">
            <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
            <span className="text-sm">
              Working ({statusCounts.working} - {workingPercent.toFixed(1)}%)
            </span>
          </div>
          <div className="flex items-center">
            <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
            <span className="text-sm">
              Damaged ({statusCounts.damaged} - {damagedPercent.toFixed(1)}%)
            </span>
          </div>
          <div className="flex items-center">
            <span className="w-3 h-3 bg-amber-500 rounded-full mr-2"></span>
            <span className="text-sm">
              Under Repair ({statusCounts.under_repair} - {repairPercent.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>
    );
  };
  
  const renderLabChart = () => {
    if (sortedLabs.length === 0) return <p className="text-gray-500">No lab data available.</p>;
    
    const maxCount = sortedLabs[0][1];
    
    return (
      <div className="mt-4 space-y-3">
        {sortedLabs.map(([lab, count], index) => (
          <div key={lab} className="relative">
            <div className="flex items-center mb-1">
              <span className="text-sm font-medium truncate max-w-[150px]">{lab}</span>
              <span className="ml-auto text-sm text-gray-500">{count}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full ${['bg-indigo-500', 'bg-blue-500', 'bg-green-500', 'bg-teal-500', 'bg-cyan-500'][index % 5]}`}
                style={{ width: `${(count / maxCount) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  const renderTypeChart = () => {
    if (sortedTypes.length === 0) return <p className="text-gray-500">No type data available.</p>;
    
    const maxCount = sortedTypes[0][1];
    
    return (
      <div className="mt-4 space-y-3">
        {sortedTypes.map(([type, count], index) => (
          <div key={type} className="relative">
            <div className="flex items-center mb-1">
              <span className="text-sm font-medium truncate max-w-[150px]">{type}</span>
              <span className="ml-auto text-sm text-gray-500">{count}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full ${['bg-purple-500', 'bg-pink-500', 'bg-rose-500', 'bg-orange-500', 'bg-amber-500'][index % 5]}`}
                style={{ width: `${(count / maxCount) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <div>
      {/* Chart type selector */}
      <div className="flex border-b border-gray-200">
        <button 
          className={`px-4 py-2 text-sm font-medium ${chartType === 'status' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setChartType('status')}
        >
          Status Distribution
        </button>
        <button 
          className={`px-4 py-2 text-sm font-medium ${chartType === 'lab' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setChartType('lab')}
        >
          Items by Lab
        </button>
        <button 
          className={`px-4 py-2 text-sm font-medium ${chartType === 'type' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setChartType('type')}
        >
          Items by Type
        </button>
      </div>
      
      {/* Chart content */}
      <div className="py-4">
        {chartType === 'status' && renderStatusChart()}
        {chartType === 'lab' && renderLabChart()}
        {chartType === 'type' && renderTypeChart()}
      </div>
    </div>
  );
};

export default DepartmentStats; 