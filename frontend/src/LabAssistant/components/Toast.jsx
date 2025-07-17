import React, { useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  X,
  Info 
} from 'lucide-react';

const Toast = ({ 
  type = 'success', 
  message, 
  isVisible, 
  onClose, 
  duration = 3000 
}) => {
  useEffect(() => {
    let timer;
    if (isVisible && duration > 0) {
      timer = setTimeout(() => {
        onClose();
      }, duration);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  // Configure toast appearance based on type
  const configs = {
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      textColor: 'text-green-800',
      icon: <CheckCircle size={20} className="text-green-500" />
    },
    error: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      textColor: 'text-red-800', 
      icon: <XCircle size={20} className="text-red-500" />
    },
    warning: {
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-500',
      textColor: 'text-amber-800',
      icon: <AlertCircle size={20} className="text-amber-500" />
    },
    info: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-800',
      icon: <Info size={20} className="text-blue-500" />
    }
  };

  const config = configs[type] || configs.info;

  return (
    <div className="fixed top-5 right-5 z-50 animate-slide-in">
      <div className={`${config.bgColor} border-l-4 ${config.borderColor} p-4 rounded shadow-lg max-w-md flex items-start`}>
        <div className="flex-shrink-0 mr-3 mt-0.5">
          {config.icon}
        </div>
        <div className="flex-grow">
          <p className={`${config.textColor} text-sm`}>{message}</p>
        </div>
        <button 
          onClick={onClose} 
          className="ml-4 flex-shrink-0 text-gray-400 hover:text-gray-600"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default Toast; 