import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, User, ChevronDown, LogOut, Settings } from 'lucide-react';
import { handleLogout } from '../../utils/authUtils';

const Navbar = ({ setMobileMenuOpen, mobileMenuOpen, userData }) => {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const userMenuRef = useRef(null);
  
  // Close user dropdown when clicking outside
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
          
          <div className="flex items-center space-x-2">
            <h1 className="text-base md:text-xl font-bold">College Inventory</h1>
            <span className="bg-indigo-500 text-xs px-2 py-1 rounded">HOD</span>
          </div>
        </div>
        
        {userData && userData.department && (
          <div className="hidden md:flex items-center">
            <div className="text-center">
              <p className="text-sm font-medium">
                {userData.department} Department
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
                <p className="text-sm font-medium">{userData?.name || 'Department Head'}</p>
                <p className="text-xs opacity-80">{userData?.department || 'HOD'}</p>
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
                {userData && userData.department && (
                  <div className="block md:hidden px-4 py-2 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Department</p>
                    <p className="text-sm font-medium">{userData.department}</p>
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