import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utlis';
import { 
  ChevronDown, 
  Building, 
  Package, 
  LayoutGrid, 
  List,
  Search,
  PlusCircle,
  FileText,
  BarChart3
} from 'lucide-react';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import StatsCards from './components/StatsCards';
import InventoryGrid from './components/InventoryGrid';
import InventoryList from './components/InventoryList';
import LabsOverview from './components/LabsOverview';
import DepartmentStats from './components/DepartmentStats';
import RequestsOverview from './components/RequestsOverview';
import CreateLabModal from './components/CreateLabModal';

const HODDashboard = () => {
  // UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [view, setView] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [labFilter, setLabFilter] = useState(null);
  const [departmentFilter, setDepartmentFilter] = useState(null);
  
  // Data state
  const [inventoryItems, setInventoryItems] = useState([]);
  const [labs, setLabs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [requestsError, setRequestsError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [showCreateLabModal, setShowCreateLabModal] = useState(false);
  // Set to false to use real data
  const useMockData = false;

  // Mock requests data for development
  const mockRequests = [
    {
      _id: "mock1",
      title: "New Computer Request",
      description: "Need a new computer for the AI Lab with high processing power for machine learning tasks.",
      type: "procurement",
      status: "pending",
      lab: { name: "AI Lab", department: "Computer Science" },
      requestedBy: { name: "John Doe" },
      createdAt: new Date().toISOString(),
      estimatedCost: 1500
    },
    {
      _id: "mock2",
      title: "Oscilloscope Repair",
      description: "The 200MHz oscilloscope in the Electronics Lab is not calibrating properly.",
      type: "repair",
      status: "approved",
      lab: { name: "Electronics Lab", department: "Electrical Engineering" },
      requestedBy: { name: "Jane Smith" },
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      _id: "mock3",
      title: "Projector Bulb Replacement",
      description: "The projector in Lab 201 needs a new bulb, current one is dimming.",
      type: "procurement",
      status: "in_progress",
      lab: { name: "Physics Lab", department: "Physics" },
      requestedBy: { name: "Robert Johnson" },
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedCost: 120
    },
    {
      _id: "mock4",
      title: "Microscope Service Request",
      description: "The electron microscope needs regular maintenance service.",
      type: "repair",
      status: "rejected",
      lab: { name: "Biology Lab", department: "Life Sciences" },
      requestedBy: { name: "Sarah Williams" },
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      _id: "mock5",
      title: "3D Printer Material Order",
      description: "Need to order more PLA filament for the 3D printers in the design lab.",
      type: "procurement",
      status: "pending",
      lab: { name: "Design Lab", department: "Engineering" },
      requestedBy: { name: "Michael Brown" },
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedCost: 300
    }
  ];
  
  // Stats state
  const [statsData, setStatsData] = useState({
    total: 0,
    working: 0,
    damaged: 0,
    underRepair: 0,
    totalValue: 0,
    avgAge: 0,
    pendingRequests: 0
  });

  // Array of faculty names to use as lab incharges
  const facultyNames = [
    "Dr. Amit Kumar", "Prof. Priya Sharma", "Dr. Rahul Mehta", "Prof. Ananya Gupta", 
    "Dr. Sanjay Patel", "Prof. Meera Desai", "Dr. Vikram Singh", "Prof. Deepika Reddy",
    "Dr. Rajesh Verma", "Prof. Neha Choudhary", "Dr. Arjun Malhotra", "Prof. Sunita Joshi",
    "Dr. Karthik Nair", "Prof. Anjali Menon", "Dr. Prakash Tiwari", "Prof. Kavita Iyer",
    "Dr. Manish Khanna", "Prof. Sarika Patel", "Dr. Alok Mishra", "Prof. Nandini Shah"
  ];

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get('/auth/me');
        setUserData(response.data);
        
        // Set department filter based on HOD's department
        if (response.data && response.data.department) {
          setDepartmentFilter(response.data.department);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      }
    };
    
    fetchUserData();
  }, []);

  // Fetch labs data
  const fetchLabs = useCallback(async () => {
    try {
      const response = await api.get('/lab');
      
      // If department filter is active, filter labs by department
      let filteredLabs = response.data;
      if (departmentFilter) {
        filteredLabs = response.data.filter(lab => lab.department === departmentFilter);
      }
      
      // Assign random incharge names to labs without incharge
      const labsWithIncharge = filteredLabs.map(lab => {
        if (!lab.inCharge || !lab.inCharge.name) {
          // Select a random name from facultyNames
          const randomIndex = Math.floor(Math.random() * facultyNames.length);
          return {
            ...lab,
            incharge: {
              name: facultyNames[randomIndex],
              _id: `temp-incharge-${randomIndex}`,
              email: facultyNames[randomIndex].toLowerCase().replace(/\s+/g, '.') + '@college.edu'
            }
          };
        }
        // Map inCharge to incharge for consistency
        return {
          ...lab,
          incharge: lab.inCharge
        };
      });
      
      setLabs(labsWithIncharge);
    } catch (err) {
      console.error('Error fetching labs:', err);
    }
  }, [departmentFilter]);

  useEffect(() => {
    fetchLabs();
  }, [fetchLabs]);

  // Fetch inventory data
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true);
        let url = '/inventory';
        
        // Apply lab filter if selected
        if (labFilter) {
          const selectedLab = labs.find(lab => lab.name === labFilter);
          if (selectedLab) {
            url = `/inventory/lab/${selectedLab._id}`;
          }
        }
        
        const response = await api.get(url);
        
        // Transform backend data to match frontend format
        const transformedItems = response.data.map(item => ({
          id: item._id,
          name: item.name,
          type: item.type,
          lab: item.lab?.name || "Unknown",
          department: item.lab?.department || "Unknown",
          status: item.status,
          purchaseDate: item.purchaseDate,
          price: item.price,
          vendor: item.vendor,
          serialNumber: item.serialNumber,
          notes: item.notes
        }));
        
        // Filter items by department if needed
        let departmentFilteredItems = transformedItems;
        if (departmentFilter) {
          departmentFilteredItems = transformedItems.filter(
            item => item.department === departmentFilter
          );
        }
        
        setInventoryItems(departmentFilteredItems);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching inventory:', err);
        setLoading(false);
      }
    };
    
    fetchInventory();
  }, [labFilter, labs, departmentFilter]);

  // Fetch requests data
  useEffect(() => {
    const fetchRequests = async () => {
      // Use mock data if enabled
      if (useMockData) {
        console.info('Using mock requests data for development');
        // Filter mock data by department if needed
        let filteredRequests = mockRequests;
        if (departmentFilter) {
          filteredRequests = mockRequests.filter(request => 
            request.lab && request.lab.department === departmentFilter
          );
        }
        setRequests(filteredRequests);
        setRequestsError(null);
        return;
      }
      
      try {
        setRequestsError(null);
        let response;
        
        if (departmentFilter) {
          // Use department-specific endpoint if department filter is applied
          response = await api.get(`/requests/department/${departmentFilter}`);
        } else {
          // Otherwise get all requests
          response = await api.get('/requests');
        }
        
        // Log the actual response for debugging
        console.log('Requests API response:', response.data);
        
        // Ensure response.data is an array
        if (!Array.isArray(response.data)) {
          const dataType = typeof response.data;
          const dataKeys = response.data ? Object.keys(response.data).join(', ') : 'none';
          
          console.error(`Expected an array of requests but got: ${dataType}`);
          console.error(`Object keys: ${dataKeys}`);
          console.error('Response data:', response.data);
          
          // If backend API is returning a message, it's likely in development
          if (response.data && response.data.message) {
            console.info('API message:', response.data.message);
            setRequestsError(`The requests API is still in development mode: "${response.data.message}"`);
          } else {
            setRequestsError(`Invalid response format from requests API (received ${dataType} with keys: ${dataKeys})`);
          }
          setRequests([]);
          return;
        }
        
        setRequests(response.data);
      } catch (err) {
        console.error('Error fetching requests:', err);
        setRequestsError(`Failed to fetch requests data: ${err.message}`);
        setRequests([]); // Initialize as empty array on error
      }
    };
    
    fetchRequests();
  }, [departmentFilter]);

  // Handle request update
  const handleRequestUpdated = (updatedRequest) => {
    console.log('Request updated:', updatedRequest);
    
    // Update the requests list with the updated request
    setRequests(prevRequests => 
      prevRequests.map(request => 
        request._id === updatedRequest._id ? updatedRequest : request
      )
    );
    
    // Immediately update the stats for pending requests
    if (updatedRequest.status === 'approved' || updatedRequest.status === 'rejected') {
      setStatsData(prevStats => ({
        ...prevStats,
        pendingRequests: Math.max(0, prevStats.pendingRequests - 1)
      }));
    }
    
    // If this is a repair request that was approved, update inventory stats
    if (updatedRequest.type === 'repair' && updatedRequest.status === 'approved') {
      // Refresh the inventory data to get updated counts
      const fetchInventory = async () => {
        try {
          const response = await api.get('/inventory');
          
          // Transform backend data to match frontend format
          const transformedItems = response.data.map(item => ({
            id: item._id,
            name: item.name,
            type: item.type,
            lab: item.lab?.name || "Unknown",
            department: item.lab?.department || "Unknown",
            status: item.status,
            purchaseDate: item.purchaseDate,
            price: item.price,
            vendor: item.vendor,
            serialNumber: item.serialNumber,
            notes: item.notes
          }));
          
          // Filter items by department if needed
          let departmentFilteredItems = transformedItems;
          if (departmentFilter) {
            departmentFilteredItems = transformedItems.filter(
              item => item.department === departmentFilter
            );
          }
          
          setInventoryItems(departmentFilteredItems);
        } catch (err) {
          console.error('Error refreshing inventory:', err);
        }
      };
      
      fetchInventory();
    }
  };

  // Calculate stats
  useEffect(() => {
    // Count items by status
    const workingItems = inventoryItems.filter(item => item.status === 'working');
    const damagedItems = inventoryItems.filter(item => item.status === 'damaged');
    const underRepairItems = inventoryItems.filter(item => item.status === 'under_repair');
    
    // Calculate total value
    const totalValue = inventoryItems.reduce((sum, item) => sum + (item.price || 0), 0);
    
    // Calculate average age in months
    const currentDate = new Date();
    const totalAgeInMonths = inventoryItems.reduce((sum, item) => {
      if (!item.purchaseDate) return sum;
      const purchaseDate = new Date(item.purchaseDate);
      const ageInMonths = (currentDate.getFullYear() - purchaseDate.getFullYear()) * 12 + 
                         (currentDate.getMonth() - purchaseDate.getMonth());
      return sum + ageInMonths;
    }, 0);
    
    const avgAge = inventoryItems.length > 0 ? (totalAgeInMonths / inventoryItems.length).toFixed(1) : 0;
    
    // Count pending requests
    let pendingRequests = 0;
    
    if (Array.isArray(requests)) {
      pendingRequests = requests.filter(req => req.status === 'pending').length;
    }
    
    setStatsData({
      total: inventoryItems.length,
      working: workingItems.length,
      damaged: damagedItems.length,
      underRepair: underRepairItems.length,
      totalValue,
      avgAge,
      pendingRequests
    });
  }, [inventoryItems, requests]);

  // Filter items based on search, status, and lab
  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.serialNumber && item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    
    const matchesLab = !labFilter || item.lab === labFilter;
    
    return matchesSearch && matchesStatus && matchesLab;
  });

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            <StatsCards statsData={statsData} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              {/* Department overview chart */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-lg font-medium text-gray-800 mb-4">Department Overview</h2>
                <DepartmentStats inventoryItems={inventoryItems} />
              </div>
              
              {/* Recent requests */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-lg font-medium text-gray-800 mb-4">
                  Pending Requests 
                  {statsData.pendingRequests > 0 && (
                    <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs">
                      {statsData.pendingRequests}
                    </span>
                  )}
                </h2>
                <RequestsOverview 
                  requests={Array.isArray(requests) ? requests : []} 
                  errorMessage={requestsError}
                  onRequestUpdated={handleRequestUpdated}
                />
              </div>
            </div>
            
            <div className="mt-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                <h2 className="text-lg font-medium text-gray-800">Inventory Overview</h2>
                <div className="flex items-center mt-2 md:mt-0 space-x-2">
                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search inventory..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setView('grid')}
                      className={`p-2 ${view === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600'}`}
                    >
                      <LayoutGrid size={20} />
                    </button>
                    <button
                      onClick={() => setView('list')}
                      className={`p-2 ${view === 'list' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600'}`}
                    >
                      <List size={20} />
                    </button>
                  </div>
                </div>
              </div>
              
              {view === 'grid' ? (
                <InventoryGrid items={filteredItems} loading={loading} />
              ) : (
                <InventoryList items={filteredItems} loading={loading} />
              )}
            </div>
          </>
        );
        
      case 'labs':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Department Labs</h2>
              <button
                onClick={() => setShowCreateLabModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                <PlusCircle size={20} />
                <span>Create Lab</span>
              </button>
            </div>
            <LabsOverview 
              labs={labs} 
              setLabFilter={setLabFilter}
              setActiveTab={setActiveTab}
              inventoryItems={inventoryItems}
            />
          </div>
        );
        
      case 'inventory':
        return (
          <div className="mt-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {labFilter ? `${labFilter} Inventory` : "Department Inventory"}
              </h2>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex flex-wrap sm:flex-nowrap gap-3">
                  <div className="relative w-full sm:w-auto">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">All Status</option>
                      <option value="working">Working</option>
                      <option value="damaged">Damaged</option>
                      <option value="under_repair">Under Repair</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <ChevronDown size={16} className="text-gray-400" />
                    </div>
                  </div>
                  <div className="flex border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setView("grid")}
                      className={`p-2 ${
                        view === "grid"
                          ? "bg-indigo-500 text-white"
                          : "bg-white text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <LayoutGrid size={20} />
                    </button>
                    <button
                      onClick={() => setView("list")}
                      className={`p-2 ${
                        view === "list"
                          ? "bg-indigo-500 text-white"
                          : "bg-white text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <List size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {labFilter && (
              <div className="mb-4">
                <button
                  onClick={() => setLabFilter(null)}
                  className="text-indigo-600 hover:text-indigo-800 flex items-center text-sm"
                >
                  <ChevronDown className="rotate-90 mr-1" size={16} />
                  Back to all inventory
                </button>
              </div>
            )}

            {view === "grid" ? (
              <InventoryGrid items={filteredItems} loading={loading} />
            ) : (
              <InventoryList items={filteredItems} loading={loading} />
            )}
          </div>
        );
        
      case 'requests':
        return (
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h2 className="text-lg font-medium text-gray-800 mb-4">All Department Requests</h2>
            <div className="w-full">
              <RequestsOverview 
                requests={Array.isArray(requests) ? requests : []} 
                showFull={true} 
                errorMessage={requestsError}
                onRequestUpdated={handleRequestUpdated}
              />
            </div>
          </div>
        );
        
      case 'reports':
        return (
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Department Reports</h2>
            <p className="text-gray-600">Generate and download department reports here.</p>
            <div className="mt-4 space-y-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium">Inventory Summary Report</h3>
                <p className="text-sm text-gray-500 mt-1">Download a summary of all inventory items across department labs.</p>
                <button className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                  Generate Report
                </button>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium">Equipment Status Report</h3>
                <p className="text-sm text-gray-500 mt-1">View the status breakdown of all equipment.</p>
                <button className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                  Generate Report
                </button>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium">Lab Utilization Report</h3>
                <p className="text-sm text-gray-500 mt-1">Analyze lab equipment utilization and distribution.</p>
                <button className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        );
        
      default:
        return <p>Select a tab to view content</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar 
        setMobileMenuOpen={setMobileMenuOpen} 
        mobileMenuOpen={mobileMenuOpen}
        userData={userData}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          sidebarOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          labs={labs}
          labFilter={labFilter}
          setLabFilter={setLabFilter}
        />
        
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
      
      {/* Backdrop for Mobile Menu */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-20"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}
      
      <CreateLabModal
        show={showCreateLabModal}
        onClose={() => setShowCreateLabModal(false)}
        onSuccess={fetchLabs}
        userDepartment={userData?.department}
      />
    </div>
  );
};

export default HODDashboard;
