import React from 'react';
import { 
  LayoutDashboard,
  Package,
  Building,
  FileText,
  AlertTriangle
} from 'lucide-react';

const Sidebar = ({ 
  labs = [],
  labFilter, 
  setLabFilter, 
  statsData = { total: 0, working: 0, damaged: 0, pendingRequests: 0 },
  setShowAddInventory, 
  sidebarOpen,
  activeTab,
  setActiveTab,
  setMobileMenuOpen
}) => {
  // Function to get navigation item class
  const getNavItemClass = (page) => {
    return `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
      activeTab === page 
        ? 'bg-indigo-50 text-indigo-700 font-medium' 
        : 'text-gray-600 hover:bg-gray-100'
    }`;
  };

  // Function to close sidebar on mobile after clicking a link
  const handleNavClick = (tab) => {
    setActiveTab(tab);
    // Close sidebar on mobile devices
    if (window.innerWidth < 768) {
      setMobileMenuOpen(false);
    }
  };

  // Function to handle lab filter change with mobile closing
  const handleLabFilterChange = (lab) => {
    setLabFilter(lab);
    // Close sidebar on mobile devices
    if (window.innerWidth < 768) {
      setMobileMenuOpen(false);
    }
  };

  return (
    <aside 
      className={`fixed md:static z-30 h-[calc(100vh-3.5rem)] md:h-auto bg-white border-r border-gray-200 shadow-lg md:shadow-none transition-all duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 w-64 md:w-64'} md:flex flex-shrink-0 overflow-hidden`}
    >
      <div className="h-full flex flex-col overflow-y-auto">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
          <div className="w-9 h-9 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-lg">
            CI
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-800">CollegeInv</h1>
            <p className="text-xs text-gray-500">Lab Assistant</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
          <div className="mb-6">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-3 mb-2">
              Main
            </p>
            <ul className="space-y-1">
              <li>
                <a 
                  href="#" 
                  className={getNavItemClass('dashboard')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('dashboard');
                  }}
                >
                  <LayoutDashboard size={20} />
                  <span>Dashboard</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={getNavItemClass('inventory')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('inventory');
                  }}
                >
                  <Package size={20} />
                  <span>Inventory</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={getNavItemClass('damaged')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('damaged');
                  }}
                >
                  <AlertTriangle size={20} />
                  <span>Damaged Equipment</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={getNavItemClass('reports')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('reports');
                  }}
                >
                  <FileText size={20} />
                  <span>Reports</span>
                </a>
              </li>
            </ul>
          </div>

          {setLabFilter && labs.length > 0 && (
            <div className="mb-6">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-3 mb-2">
                Labs
              </p>
              <ul className="space-y-1 max-h-48 md:max-h-64 overflow-y-auto pr-1 thin-scrollbar">
                <li>
                  <a 
                    href="#" 
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      labFilter === null 
                        ? 'bg-indigo-50 text-indigo-700 font-medium' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLabFilterChange(null);
                    }}
                  >
                    <Building size={20} />
                    <span>All Labs</span>
                  </a>
                </li>
                {Array.isArray(labs) && labs.map((lab) => (
                  <li key={lab._id}>
                    <a 
                      href="#" 
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        labFilter === lab.name 
                          ? 'bg-indigo-50 text-indigo-700 font-medium' 
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLabFilterChange(lab.name);
                      }}
                    >
                      <Building size={20} />
                      <div>
                        <span className="block">{lab.name}</span>
                        </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="px-3 mt-6">
            <button
              onClick={() => {
                setShowAddInventory(true);
                // Close sidebar on mobile devices
                if (window.innerWidth < 768) {
                  setMobileMenuOpen(false);
                }
              }}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 00-1 1v5H4a1 1 0 100 2h5v5a1 1 0 102 0v-5h5a1 1 0 100-2h-5V4a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>Add Inventory</span>
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar; 