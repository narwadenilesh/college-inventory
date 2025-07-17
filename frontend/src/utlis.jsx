import axios from "axios";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { API_URL, TOKEN_KEY } from "./config";

// Create axios instance
export const api = axios.create({
  baseURL: API_URL,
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

// Calculate age of item in years
export const calculateAge = (purchaseDate) => {
  const purchased = new Date(purchaseDate);
  const now = new Date();
  const diffTime = Math.abs(now - purchased);
  const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365);
  return Math.round(diffYears * 10) / 10; // Round to 1 decimal place
};

// Get status text and color class
export const getStatusDisplay = (status) => {
  switch (status) {
    case "working":
      return {
        label: "Working",
        bgColor: "bg-green-100",
        textColor: "text-green-800",
        icon: <CheckCircle2 size={12} className="mr-1" />,
      };
    case "damaged":
      return {
        label: "Damaged",
        bgColor: "bg-red-100",
        textColor: "text-red-800",
        icon: <XCircle size={12} className="mr-1" />,
      };
    case "under_repair":
      return {
        label: "Under Repair",
        bgColor: "bg-yellow-100",
        textColor: "text-yellow-800",
        icon: <Clock size={12} className="mr-1" />,
      };
    default:
      return {
        label: status,
        bgColor: "bg-gray-100",
        textColor: "text-gray-800",
        icon: null,
      };
  };
};