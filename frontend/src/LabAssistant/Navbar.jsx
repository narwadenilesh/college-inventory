import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Menu, 
  X, 
  Bell, 
  LogOut, 
  Settings,
  ChevronDown,
  User
} from 'lucide-react';
import { handleLogout } from '../utils/authUtils';
import { api } from '../utlis';
import { TOKEN_KEY, USER_TYPE_KEY } from '../config';

const Navbar = ({ setMobileMenuOpen, mobileMenuOpen }) => {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [userData, setUserData] = useState(null);
  const [labInfo, setLabInfo] = useState(null);
  
  const userMenuRef = useRef(null);
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  // Fetch user data and allocated lab on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get user data from localStorage or API
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) return;
        
        const userType = localStorage.getItem(USER_TYPE_KEY);
        
        // Decode JWT to get user ID
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const { userId } = JSON.parse(jsonPayload);
        
        // Fetch user details from API
        const response = await api.get(`/auth/me`);
        setUserData(response.data);
        
        // Fetch allocated lab for the user
        if (response.data) {
          const labsResponse = await api.get('/lab');
          
          // Find lab where user is assigned as an assistant
          const userLab = labsResponse.data.find(lab => 
            lab.assistants && lab.assistants.includes(userId)
          );
          
          if (userLab) {
            setLabInfo(userLab);
          }
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      }
    };
    
    fetchUserData();
  }, []);

  const onLogout = () => {
    handleLogout(navigate);
  };

  return (
    <nav className="bg-indigo-700 text-white shadow-md sticky top-0 z-40">
      <div className="px-3 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="p-1.5 rounded-lg hover:bg-indigo-600 focus:outline-none"
            aria-label="Toggle sidebar"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="md:flex items-center">
            <h1 className="text-base md:text-xl font-bold truncate max-w-[150px] sm:max-w-none">College Inventory</h1>
          </div>
        </div>
        
        {/* Display lab information */}
        {labInfo && (
          <div className="hidden md:flex items-center">
            <div className="text-center">
              <p className="text-sm font-medium">
                {labInfo.name} - {labInfo.department}
              </p>
            </div>
          </div>
        )}
        
        <div className="flex items-center space-x-1 md:space-x-3">
          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-1 focus:outline-none"
              aria-label="User menu"
            >
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium">{userData?.name || 'Lab Assistant'}</p>
                <p className="text-xs opacity-80">{userData?.department || 'Lab Assistant'}</p>
              </div>
              <div className="relative">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500 text-center font-semibold">
                  {userData ? userData.name.substring(0, 2).toUpperCase() : <User size={16} />}
                </span>
                <span className="absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-indigo-700"></span>
              </div>
              <ChevronDown size={16} className="hidden md:block" />
            </button>
            
            {/* Dropdown menu */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 text-gray-800 z-50">
                {labInfo && (
                  <div className="block md:hidden px-4 py-2 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Current Lab</p>
                    <p className="text-sm font-medium">{labInfo.name}</p>
                  </div>
                )}
                <a href="#profile" className="block px-4 py-2 hover:bg-gray-100 text-sm">
                  <span className="flex items-center">
                    <User size={14} className="mr-2" />
                    Profile
                  </span>
                </a>
                <a href="#settings" className="block px-4 py-2 hover:bg-gray-100 text-sm flex items-center">
                  <Settings size={14} className="mr-2" />
                  Settings
                </a>
                <div className="border-t border-gray-100 my-1"></div>
                <button 
                  onClick={onLogout}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600 flex items-center focus:outline-none"
                >
                  <LogOut size={14} className="mr-2" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 