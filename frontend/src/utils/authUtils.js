import { toast } from 'react-toastify';
import { TOAST_CONFIG, TOKEN_KEY, USER_TYPE_KEY } from '../config';

/**
 * Logs out the user by clearing the local storage and redirecting to login page
 * @param {Function} navigate - React Router's navigate function
 */
export const handleLogout = (navigate) => {
  try {
    // Clear local storage
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_TYPE_KEY);
    
    // Show success message
    toast.success('Logged out successfully', TOAST_CONFIG);
    
    // Redirect to login page
    navigate('/');
  } catch (error) {
    console.error('Error during logout:', error);
    toast.error('Error logging out', TOAST_CONFIG);
  }
};

/**
 * Checks if user is authenticated
 * @returns {boolean} True if authenticated
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem(TOKEN_KEY);
}; 