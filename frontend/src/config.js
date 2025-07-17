/**
 * Global application configuration
 */

// API base URL from environment variables with fallback
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Other global configuration can be added here
export const APP_NAME = 'College Inventory System';

// Token storage keys
export const TOKEN_KEY = 'token';
export const USER_TYPE_KEY = 'userType';

// Toast configuration
export const TOAST_CONFIG = {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
}; 