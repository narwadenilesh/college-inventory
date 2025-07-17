import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  List,
  AlertTriangle,
  Search,
  Filter,
  BarChart3,
  ChevronDown,
  Clock,
  FileText,
  Printer,
  Download,
  CreditCard,
  Package,
  Building,
  DollarSign,
  Users,
  Calendar,
  HardDrive,
  Layers,
  Settings,
  LogOut,
  Menu,
  X,
  CheckCircle2,
} from "lucide-react";

// Import components
import StatusChart from "./components/StatusChart";
import ValueChart from "./components/ValueChart";
import AgeChart from "./components/AgeChart";
import StatsCard from "./components/StatsCard";
import ReportModal from "./components/ReportModal";
import InventoryCard from "./components/InventoryCard";
import InventoryTable from "./components/InventoryTable";
import FilePdf from "./components/FilePdf";
import Navbar from "./components/Navbar";
import ReportGenerator from "./components/ReportGenerator";

// Import utilities
import { 
  api, 
  calculateAge, 
  getStatusDisplay, 
  formatCurrency, 
  formatDate,
  formatPercentage,
  calculatePercentage
} from "./utils/helpers";
import { handleLogout } from "../utils/authUtils";
import { TOKEN_KEY } from '../config';

const LabInchargeDashboard = () => {
  const navigate = useNavigate();
  // View state
  const [view, setView] = useState("grid");
  const [selectedLab, setSelectedLab] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showSidebar, setShowSidebar] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(true);
  
  // User state
  const [userData, setUserData] = useState(null);
  
  // Report state
  const [showReportModal, setShowReportModal] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  
  // Data state
  const [inventoryItems, setInventoryItems] = useState([]);
  const [labs, setLabs] = useState([]);
  const [statsData, setStatsData] = useState({
    total: 0,
    working: 0,
    damaged: 0,
    underRepair: 0,
    oldestItem: null,
    averageAge: 0,
    totalAssetValue: 0,
  });
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: 'name',
    direction: 'ascending'
  });
  const [activePage, setActivePage] = useState('dashboard');
  
  // Report form state
  const [reportFormData, setReportFormData] = useState({
    title: "Inventory Status Report",
    lab: "",
    status: "all",
    date: new Date().toISOString().split("T")[0],
    includeDetails: true,
    includeCharts: true,
    includePrinting: false,
  });

  // Handle window resize for responsive design
  useEffect(() => {
    const handleResize = () => {
      // Auto-close sidebar on small screens
      if (window.innerWidth < 768) {
        setMobileMenuOpen(false);
      } else {
        setMobileMenuOpen(true);
      }
    };

    // Set initial state based on screen size
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get token from localStorage
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
          console.log('No authentication token found');
          // Redirect to login page if needed
          // navigate('/login'); 
          return;
        }
        
        // Check if token is valid by decoding and checking expiration
        try {
          // Decode JWT to get user ID and expiration
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          
          const decodedToken = JSON.parse(jsonPayload);
          
          // Check if token has expired
          const currentTime = Math.floor(Date.now() / 1000);
          if (decodedToken.exp && decodedToken.exp < currentTime) {
            console.log('Token has expired');
            // Clear token and redirect to login
            localStorage.removeItem(TOKEN_KEY);
            // navigate('/login');
            return;
          }
          
          // Fetch user details
          const userResponse = await api.get(`/auth/me`);
          setUserData(userResponse.data);
        } catch (decodeError) {
          console.error('Error decoding token:', decodeError);
          localStorage.removeItem(TOKEN_KEY);
          // navigate('/login');
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        // If unauthorized, clear token
        if (err.response && err.response.status === 401) {
          console.log('Authentication failed. Clearing token.');
          localStorage.removeItem(TOKEN_KEY);
          // navigate('/login');
        }
      }
    };
    
    fetchUserData();
  }, []);

  // Fetch labs
  useEffect(() => {
    const fetchLabs = async () => {
      try {
        const response = await api.get("/lab");
        setLabs(response.data);

        if (response.data.length > 0 && !reportFormData.lab) {
          setReportFormData((prev) => ({
            ...prev,
            lab: response.data[0]._id,
          }));
        }
      } catch (err) {
        console.error("Error fetching labs:", err);
      }
    };

    fetchLabs();
  }, []);

  // Fetch inventory items
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true);
        let url = "/inventory";

        // If a lab is selected, fetch only items for that lab
        if (selectedLab) {
          const selectedLabObj = labs.find((lab) => lab.name === selectedLab);
          if (selectedLabObj) {
            url = `/inventory/lab/${selectedLabObj._id}`;
          }
        }

        const response = await api.get(url);

        // Transform backend data to match frontend format
        const transformedItems = response.data.map((item) => {
          let labName = "Unknown Lab";
          let labId = item.lab;
          
          // Handle different lab data structures from API
          if (item.lab) {
            if (typeof item.lab === 'object' && item.lab.name) {
              // Populated lab object
              labName = item.lab.name;
              labId = item.lab._id;
            } else if (typeof item.lab === 'string') {
              // Just lab ID, find in labs array
              const labItem = labs.find(lab => lab._id === item.lab);
              if (labItem) {
                labName = labItem.name;
                labId = item.lab;
              }
            }
          }
          
          return {
            id: item._id,
            name: item.name,
            type: item.type,
            labId: labId,
            lab: labName,
            status: item.status,
            purchaseDate: item.purchaseDate,
            price: item.price || 0,
            vendor: item.vendor || "N/A",
            serialNumber: item.serialNumber || "N/A",
            notes: item.notes || "",
            age: calculateAge(item.purchaseDate),
          };
        });

        setInventoryItems(transformedItems);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching inventory:", err);
        setLoading(false);
        setError("Failed to load inventory data. Please try again later.");
      }
    };

    fetchInventory();
  }, [selectedLab, labs]);

  // Calculate stats
  useEffect(() => {
    if (inventoryItems.length > 0) {
      // Calculate stats from inventory items
      const working = inventoryItems.filter(
        (item) => item.status === "working"
      ).length;
      const damaged = inventoryItems.filter(
        (item) => item.status === "damaged"
      ).length;
      const underRepair = inventoryItems.filter(
        (item) => item.status === "under_repair"
      ).length;
      
      // Find oldest item by purchase date
      const sortedByDate = [...inventoryItems].sort(
        (a, b) => new Date(a.purchaseDate) - new Date(b.purchaseDate)
      );
      const oldestItem = sortedByDate.length > 0 ? sortedByDate[0] : null;
      
      // Calculate average age of items
      const totalAge = inventoryItems.reduce((sum, item) => sum + item.age, 0);
      const averageAge = inventoryItems.length > 0 ? totalAge / inventoryItems.length : 0;
      
      // Calculate total asset value
      const totalAssetValue = inventoryItems.reduce(
        (sum, item) => sum + Number(item.price || 0),
        0
      );

      setStatsData({
        total: inventoryItems.length,
        working,
        damaged,
        underRepair,
        oldestItem,
        averageAge: Math.round(averageAge * 10) / 10, // Round to 1 decimal place
        totalAssetValue,
      });
    }
  }, [inventoryItems]);

  // Handle sorting
  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Sort items
  const sortedItems = React.useMemo(() => {
    if (!sortConfig.key) return inventoryItems;
    
    return [...inventoryItems].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
  }, [inventoryItems, sortConfig]);

  // Filter items based on selected lab, search term, status filter, and type filter
  const filteredItems = sortedItems.filter((item) => {
    const matchesSearch =
      searchTerm === "" ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.serialNumber && item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus =
      statusFilter === "all" ? true : item.status === statusFilter;
    
    const matchesType =
      typeFilter === "all" ? true : item.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Get unique item types for filter
  const itemTypes = ["all", ...new Set(inventoryItems.map((item) => item.type))];

  // Handle report form input changes
  const handleReportFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setReportFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Generate report data
  const generateReport = async () => {
    setIsGeneratingReport(true);
    
    try {
      // Filter items based on report criteria
      let reportItems = [...inventoryItems];
      
      if (reportFormData.lab !== "") {
        reportItems = reportItems.filter(item => item.labId === reportFormData.lab);
      }
      
      if (reportFormData.status !== "all") {
        reportItems = reportItems.filter(item => item.status === reportFormData.status);
      }
      
      // Calculate stats for the report
      const reportStats = {
        total: reportItems.length,
        working: reportItems.filter(item => item.status === "working").length,
        damaged: reportItems.filter(item => item.status === "damaged").length,
        underRepair: reportItems.filter(item => item.status === "under_repair").length,
        totalValue: reportItems.reduce((sum, item) => sum + Number(item.price || 0), 0),
      };
      
      // Get lab name
      const labName = reportFormData.lab === "" 
        ? "All Labs" 
        : labs.find(lab => lab._id === reportFormData.lab)?.name || "Unknown Lab";
      
      // Prepare report data
      const report = {
        title: reportFormData.title,
        date: reportFormData.date,
        lab: labName,
        status: reportFormData.status === "all" ? "All Status" : reportFormData.status,
        stats: reportStats,
        items: reportItems,
        includeDetails: reportFormData.includeDetails,
        includeCharts: reportFormData.includeCharts,
      };
      
      setReportData(report);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsGeneratingReport(false);
      
    } catch (err) {
      console.error("Error generating report:", err);
      setIsGeneratingReport(false);
      alert("Failed to generate report. Please try again.");
    }
  };

  // Simulate downloading the report
  const downloadReport = () => {
    if (!reportData) {
      alert("Please generate a report first.");
      return;
    }
    
    alert("In a real implementation, this would download a PDF file. Report data is ready to be sent to a backend service for PDF generation.");
  };

  // Function to get navigation item class
  const getNavItemClass = (page) => {
    return `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
      activePage === page 
        ? 'bg-indigo-50 text-indigo-700 font-medium' 
        : 'text-gray-600 hover:bg-gray-100'
    }`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Add the Navbar component */}
      <Navbar setMobileMenuOpen={setMobileMenuOpen} mobileMenuOpen={mobileMenuOpen} userData={userData} />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside 
          className={`fixed md:static z-30 h-[calc(100vh-3.5rem)] md:h-auto bg-white border-r border-gray-200 shadow-lg md:shadow-none transition-all duration-300 ease-in-out
            ${mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 w-64 md:w-64'} md:flex flex-shrink-0 overflow-hidden`}
        >
          <div className="h-full flex flex-col overflow-y-auto">
            {/* Logo and Brand */}
            <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
              <div className="w-9 h-9 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-lg">
                CI
              </div>
              <div>
                <h1 className="font-bold text-lg text-gray-800">CollegeInv</h1>
                <p className="text-xs text-gray-500">Inventory Management</p>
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
                        setActivePage('dashboard');
                        setMobileMenuOpen(false);
                      }}
                    >
                      <BarChart3 size={20} />
                      <span>Dashboard</span>
                    </a>
                  </li>
                  <li>
                    <a 
                      href="#" 
                      className={getNavItemClass('inventory')}
                      onClick={(e) => {
                        e.preventDefault();
                        setActivePage('inventory');
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Package size={20} />
                      <span>Inventory</span>
                    </a>
                  </li>
                  <li>
                    <a 
                      href="#" 
                      className={getNavItemClass('reports')}
                      onClick={(e) => {
                        e.preventDefault();
                        setActivePage('reports');
                        setMobileMenuOpen(false);
                      }}
                    >
                      <FileText size={20} />
                      <span>Reports</span>
                    </a>
                  </li>
                </ul>
              </div>

              <div className="mb-6">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-3 mb-2">
                  Labs
                </p>
                <ul className="space-y-1 max-h-48 md:max-h-64 overflow-y-auto pr-1 thin-scrollbar">
                  <li>
                    <a 
                      href="#" 
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        selectedLab === null 
                          ? 'bg-indigo-50 text-indigo-700 font-medium' 
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedLab(null);
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Building size={20} />
                      <span>All Labs</span>
                    </a>
                  </li>
                  {labs.map((lab) => (
                    <li key={lab._id}>
                      <a 
                        href="#" 
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          selectedLab === lab.name 
                            ? 'bg-indigo-50 text-indigo-700 font-medium' 
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedLab(lab.name);
                          setMobileMenuOpen(false);
                        }}
                      >
                        <Building size={20} />
                        <div>
                          <span className="block">{lab.name}</span>
                          <span className="text-xs text-gray-500 block">{ lab.department}</span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* <div className="mb-6">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-3 mb-2">
                  Other
                </p>
                <ul className="space-y-1">
                  <li>
                    <a 
                      href="#" 
                      className={getNavItemClass('settings')}
                      onClick={(e) => {
                        e.preventDefault();
                        setActivePage('settings');
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Settings size={20} />
                      <span>Settings</span>
                    </a>
                  </li>
                </ul>
              </div> */}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-auto w-full">
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md shadow-sm">
              <div className="flex items-center">
                <AlertTriangle className="mr-2" size={20} />
                <p>{error}</p>
              </div>
            </div>
          )}

          {activePage === 'dashboard' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                <StatsCard 
                  title="Total Items"
                  value={statsData.total.toString()}
                  icon={<Package size={24} className="text-blue-500" />}
                  color="bg-blue-50"
                />
                <StatsCard 
                  title="Working Items"
                  value={statsData.working.toString()}
                  icon={<CheckCircle2 size={24} className="text-green-500" />}
                  color="bg-green-50"
                />
                <StatsCard 
                  title="Damaged Items"
                  value={statsData.damaged.toString()}
                  icon={<AlertTriangle size={24} className="text-red-500" />}
                  color="bg-red-50"
                />
                <StatsCard 
                  title="Under Repair"
                  value={statsData.underRepair.toString()}
                  icon={<Clock size={24} className="text-amber-500" />}
                  color="bg-amber-50"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Status Distribution</h2>
                    <div className="text-sm text-gray-500 hidden xs:block">Total: {statsData.total} items</div>
                  </div>
                  <StatusChart stats={statsData} />
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Value Distribution</h2>
                    <div className="text-sm text-gray-500 hidden xs:block">Total: {formatCurrency(statsData.totalAssetValue)}</div>
                  </div>
                  <ValueChart inventoryItems={inventoryItems} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Age Distribution</h2>
                    <div className="text-sm text-gray-500 hidden xs:block">Average: {statsData.averageAge} years</div>
                  </div>
                  <AgeChart inventoryItems={inventoryItems} />
                </div>

                <div className="col-span-1 lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Activity</h2>
                    <a 
                      href="#" 
                      className="text-sm text-indigo-600 hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        setActivePage('inventory');
                      }}
                    >
                      View all
                    </a>
                  </div>
                  {loading ? (
                    <div className="py-12 flex justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {inventoryItems.slice(0, 4).map((item) => {
                        const status = getStatusDisplay(item.status);
                        return (
                          <div key={item.id} className="py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${status.bgColor}`}>
                                {status.icon}
                              </div>
                              <div>
                                <p className="font-medium text-gray-800 text-sm sm:text-base truncate max-w-[120px] sm:max-w-none">{item.name}</p>
                                <p className="text-xs text-gray-500">{item.lab} • {item.type}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-800">{formatCurrency(item.price)}</p>
                              <p className="text-xs text-gray-500">{formatDate(item.purchaseDate)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 overflow-hidden">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 sm:mb-6">
                  <h2 className="text-lg font-semibold text-gray-800">Inventory Overview</h2>
                  
                  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                    <div className="relative w-full sm:w-auto">
                      <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={16}
                      />
                      <input
                        type="text"
                        placeholder="Search items..."
                        className="w-full sm:w-auto pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>

                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                      <button
                        className={`p-2 ${
                          view === "grid"
                            ? "bg-indigo-50 text-indigo-600"
                            : "text-gray-500 hover:bg-gray-50"
                        }`}
                        onClick={() => setView("grid")}
                      >
                        <LayoutGrid size={18} />
                      </button>
                      <button
                        className={`p-2 ${
                          view === "list"
                            ? "bg-indigo-50 text-indigo-600"
                            : "text-gray-500 hover:bg-gray-50"
                        }`}
                        onClick={() => setView("list")}
                      >
                        <List size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="relative">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                    <select
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="working">Working</option>
                      <option value="damaged">Damaged</option>
                      <option value="under_repair">Under Repair</option>
                    </select>
                    <ChevronDown
                      className="absolute right-3 top-[60%] transform -translate-y-1/2 text-gray-400 pointer-events-none"
                      size={16}
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                    <select
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                    >
                      {itemTypes.map((type) => (
                        <option key={type} value={type}>
                          {type === "all" ? "All Types" : type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="absolute right-3 top-[60%] transform -translate-y-1/2 text-gray-400 pointer-events-none"
                      size={16}
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Lab</label>
                    <select
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      value={selectedLab || ""}
                      onChange={(e) => setSelectedLab(e.target.value || null)}
                    >
                      <option value="">All Labs</option>
                      {labs.map((lab) => (
                        <option key={lab._id} value={lab.name}>
                          {lab.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="absolute right-3 top-[60%] transform -translate-y-1/2 text-gray-400 pointer-events-none"
                      size={16}
                    />
                  </div>
                </div>

                {loading ? (
                  <div className="py-12 sm:py-16 flex justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="py-12 sm:py-16 text-center">
                    <AlertTriangle className="mx-auto text-amber-500 mb-4" size={36} />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Try adjusting your filters or search query to find what you're looking for.
                    </p>
                  </div>
                ) : view === "grid" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {filteredItems.slice(0, 6).map((item) => (
                      <InventoryCard key={item.id} item={item} />
                    ))}
                  </div>
                ) : (
                  <InventoryTable 
                    items={filteredItems.slice(0, 10)} 
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                )}

                {filteredItems.length > (view === "grid" ? 6 : 10) && (
                  <div className="mt-6 text-center">
                    <button 
                      className="px-4 py-2 text-sm font-medium text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors"
                      onClick={() => setActivePage('inventory')}
                    >
                      View All {filteredItems.length} Items
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activePage === 'inventory' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 sm:mb-6">
                <h2 className="text-lg font-semibold text-gray-800">Inventory Management</h2>
                
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-auto w-full sm:w-auto">
                    <Search
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                      size={16}
                    />
                    <input
                      type="text"
                      placeholder="Search items..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      className={`p-2 ${
                        view === "grid"
                          ? "bg-indigo-50 text-indigo-600"
                          : "text-gray-500 hover:bg-gray-50"
                      }`}
                      onClick={() => setView("grid")}
                    >
                      <LayoutGrid size={18} />
                    </button>
                    <button
                      className={`p-2 ${
                        view === "list"
                          ? "bg-indigo-50 text-indigo-600"
                          : "text-gray-500 hover:bg-gray-50"
                      }`}
                      onClick={() => setView("list")}
                    >
                      <List size={18} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="relative">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                  <select
                    className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="working">Working</option>
                    <option value="damaged">Damaged</option>
                    <option value="under_repair">Under Repair</option>
                  </select>
                  <ChevronDown
                    className="absolute right-3 top-[60%] transform -translate-y-1/2 text-gray-400 pointer-events-none"
                    size={16}
                  />
                </div>

                <div className="relative">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                  <select
                    className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    {itemTypes.map((type) => (
                      <option key={type} value={type}>
                        {type === "all" ? "All Types" : type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="absolute right-3 top-[60%] transform -translate-y-1/2 text-gray-400 pointer-events-none"
                    size={16}
                  />
                </div>

                <div className="relative">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Lab</label>
                  <select
                    className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    value={selectedLab || ""}
                    onChange={(e) => setSelectedLab(e.target.value || null)}
                  >
                    <option value="">All Labs</option>
                    {labs.map((lab) => (
                      <option key={lab._id} value={lab.name}>
                        {lab.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="absolute right-3 top-[60%] transform -translate-y-1/2 text-gray-400 pointer-events-none"
                    size={16}
                  />
                </div>
              </div>

              {loading ? (
                <div className="py-16 flex justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="py-16 text-center">
                  <AlertTriangle className="mx-auto text-amber-500 mb-4" size={36} />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Try adjusting your filters or search query to find what you're looking for.
                  </p>
                </div>
              ) : view === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredItems.map((item) => (
                    <InventoryCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <InventoryTable 
                  items={filteredItems} 
                  sortConfig={sortConfig}
                  onSort={handleSort}
                />
              )}
            </div>
          )}

          {activePage === 'reports' && (
            <ReportGenerator />
          )}

          {activePage === 'settings' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-6">Settings</h2>
              <p className="text-gray-600">Settings page would go here.</p>
            </div>
          )}
        </main>
      </div>

      {/* Report Modal */}
      <ReportModal
        showReportModal={showReportModal}
        setShowReportModal={setShowReportModal}
        reportFormData={reportFormData}
        handleReportFormChange={handleReportFormChange}
        generateReport={generateReport}
        downloadReport={downloadReport}
        reportData={reportData}
        isGeneratingReport={isGeneratingReport}
        labs={labs}
      />
      
      {/* Backdrop for Mobile Menu */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-20"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default LabInchargeDashboard; 