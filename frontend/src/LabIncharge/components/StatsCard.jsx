import React from 'react';

const StatsCard = ({ title, value, icon, color }) => {
  // Extract color classes
  const bgColor = color || 'bg-blue-50';
  const textColor = color?.replace('bg-', 'text-') || 'text-blue-600';
  const borderColor = color?.replace('bg-', 'border-').replace('50', '100') || 'border-blue-100';
  
  return (
    <div className={`${bgColor} border ${borderColor} rounded-xl overflow-hidden shadow-sm`}>
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 rounded-md p-3 bg-white">
            {icon}
          </div>
          <div className="ml-5 w-0 flex-1">
            <dt className="text-sm font-medium text-gray-500 truncate">
              {title}
            </dt>
            <dd>
              <p className={`text-2xl font-semibold ${textColor}`}>
                {value}
              </p>
            </dd>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard; 