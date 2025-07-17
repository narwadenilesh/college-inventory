import React from 'react';
import { 
  Server, 
  CheckCircle, 
  AlertTriangle, 
  Clock 
} from 'lucide-react';

const StatsCards = ({ statsData }) => {
  const stats = [
    {
      title: 'Total Inventory',
      value: statsData.total,
      icon: <Server size={24} className="text-blue-500" />,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Working Equipment',
      value: statsData.working,
      icon: <CheckCircle size={24} className="text-green-500" />,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Damaged Equipment',
      value: statsData.damaged,
      icon: <AlertTriangle size={24} className="text-red-500" />,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-100',
      textColor: 'text-red-600'
    },
    {
      title: 'Pending Requests',
      value: statsData.pendingRequests,
      icon: <Clock size={24} className="text-amber-500" />,
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100',
      textColor: 'text-amber-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div 
          key={index} 
          className={`${stat.bgColor} border ${stat.borderColor} rounded-xl overflow-hidden shadow-sm`}
        >
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 rounded-md p-3 bg-white">
                {stat.icon}
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  {stat.title}
                </dt>
                <dd>
                  <p className={`text-2xl font-semibold ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </dd>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards; 