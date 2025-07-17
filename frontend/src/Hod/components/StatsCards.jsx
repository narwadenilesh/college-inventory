import React from 'react';
import { 
  Package, 
  CheckCircle, 
  AlertTriangle, 
  Wrench, 
  DollarSign,
  Clock,
  ClipboardList,
  IndianRupee
} from 'lucide-react';

const StatsCards = ({ statsData }) => {
  // Format currency in Indian Rupees
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const cards = [
    {
      title: 'Total Inventory',
      value: statsData.total,
      icon: <Package size={24} className="text-indigo-500" />,
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-700'
    },
    {
      title: 'Working Equipment',
      value: statsData.working,
      icon: <CheckCircle size={24} className="text-green-500" />,
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Damaged Equipment',
      value: statsData.damaged,
      icon: <AlertTriangle size={24} className="text-red-500" />,
      bgColor: 'bg-red-50',
      textColor: 'text-red-700'
    },
    {
      title: 'Under Repair',
      value: statsData.underRepair,
      icon: <Wrench size={24} className="text-amber-500" />,
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700'
    },
    {
      title: 'Total Asset Value',
      value: formatCurrency(statsData.totalValue),
      icon: <IndianRupee size={24} className="text-emerald-500" />,
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700'
    },
    {
      title: 'Average Age',
      value: `${statsData.avgAge} mo`,
      icon: <Clock size={24} className="text-blue-500" />,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Pending Requests',
      value: statsData.pendingRequests,
      icon: <ClipboardList size={24} className="text-purple-500" />,
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div 
          key={index}
          className={`p-4 rounded-lg shadow-sm ${card.bgColor} transition-all hover:shadow-md`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium">{card.title}</p>
              <h3 className={`text-2xl font-bold mt-1 ${card.textColor}`}>{card.value}</h3>
            </div>
            <div className="p-2 rounded-lg bg-white bg-opacity-60">
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards; 