import axios from 'axios';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { API_URL, TOKEN_KEY } from '../../config';

// API setup
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers["x-auth-token"] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Calculate age in years from a date
export const calculateAge = (purchaseDate) => {
  const purchased = new Date(purchaseDate);
  const today = new Date();
  const diffTime = Math.abs(today - purchased);
  const diffYears = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365.25));
  return diffYears;
};

// Get status display information (text, colors, icons)
export const getStatusDisplay = (status) => {
  switch (status) {
    case 'working':
      return {
        label: 'Working',
        textColor: 'text-green-700',
        bgColor: 'bg-green-100',
        icon: <CheckCircle2 className="mr-1" size={14} />,
        borderColor: 'border-green-200',
      };
    case 'damaged':
      return {
        label: 'Damaged',
        textColor: 'text-red-700',
        bgColor: 'bg-red-100',
        icon: <XCircle className="mr-1" size={14} />,
        borderColor: 'border-red-200',
      };
    case 'under_repair':
      return {
        label: 'Under Repair',
        textColor: 'text-amber-700',
        bgColor: 'bg-amber-100',
        icon: <Clock className="mr-1" size={14} />,
        borderColor: 'border-amber-200',
      };
    default:
      return {
        label: 'Unknown',
        textColor: 'text-gray-700',
        bgColor: 'bg-gray-100',
        icon: null,
        borderColor: 'border-gray-200',
      };
  }
};

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format percentage
export const formatPercentage = (value) => {
  return `${Math.round(value)}%`;
};

// Get random color from palette for charts
export const getChartColors = (count) => {
  const colors = [
    '#4f46e5', // indigo-600
    '#0891b2', // cyan-600
    '#16a34a', // green-600
    '#ca8a04', // yellow-600
    '#dc2626', // red-600
    '#9333ea', // purple-600 
    '#2563eb', // blue-600
    '#db2777', // pink-600
  ];
  
  // If we need more colors than available, cycle through them
  return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
};

// Calculate percentage
export const calculatePercentage = (value, total) => {
  if (!total) return 0;
  return (value / total) * 100;
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}; 