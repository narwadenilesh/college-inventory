import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../utils/authUtils';

/**
 * ProtectedRoute component that redirects to login page if user is not authenticated
 * @param {Object} props - Component props 
 * @param {JSX.Element} props.children - Child components to render if authenticated
 * @returns {JSX.Element} Protected child component or redirect to login
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  
  if (!isAuthenticated()) {
    // Redirect to login page with the current path
    // This will allow us to redirect back to the intended page after login
    return <Navigate to="/" state={{ from: location.pathname }} replace />;
  }
  
  return children;
};

export default ProtectedRoute; 