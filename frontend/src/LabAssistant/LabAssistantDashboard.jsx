import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  LayoutGrid, 
  List, 
  Search, 
  Filter, 
  PlusCircle,
  ChevronDown,
  BarChart3,
  Menu,
  X,
  BellRing,
  LogOut
} from "lucide-react";
import { API_URL, TOKEN_KEY } from '../config';

import Navbar from "./Navbar";
import Sidebar from "./components/Sidebar";
import InventoryGrid from "./components/InventoryGrid";
import InventoryList from "./components/InventoryList";
import DamagedEquipment from "./components/DamagedEquipment";
import StatsCards from "./components/StatsCards";
import ReportGenerator from "./components/ReportGenerator";
import AddInventoryModal from "./Model/AddInventoryModal";
import EditInventoryModal from "./Model/EditInventoryModal";
import RequestFormModal from "./Model/RequestFormModal";
import Toast from "./components/Toast";

// Create axios instance
const api = axios.create({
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

const LabAssistantDashboard = () => {
  // UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(true); // Default open
  const [view, setView] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [labFilter, setLabFilter] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Modals state
  const [showAddInventory, setShowAddInventory] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showEditInventory, setShowEditInventory] = useState(false);
  
  // Data state
  const [inventoryItems, setInventoryItems] = useState([]);
  const [labs, setLabs] = useState([]);
  const [userLab, setUserLab] = useState(null);
  const [statsData, setStatsData] = useState({
    total: 0,
    working: 0,
    damaged: 0,
    pendingRequests: 0,
  });
  const [loading, setLoading] = useState(true);

  // Form data state
  const [newItemData, setNewItemData] = useState({
    name: "",
    type: "Computer",
    lab: "",
    status: "working",
    serialNumber: "",
    price: "",
    purchaseDate: new Date().toISOString().split("T")[0],
    vendor: "",
    notes: "",
  });

  const [editItemData, setEditItemData] = useState({
    id: "", 
    name: "",
    type: "",
    lab: "",
    status: "",
    serialNumber: "",
    price: "",
    purchaseDate: "",
    vendor: "",
    notes: "",
  });

  const [requestData, setRequestData] = useState({
    type: "procurement",
    title: "",
    description: "",
    lab: "",
    item: "",
    estimatedCost: "",
  });

  // Toast state
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    type: 'success'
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

  // Fetch user data and assigned lab
  useEffect(() => {
    const fetchUserAndLab = async () => {
      try {
        // Get token from localStorage
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) return;
        
        // Decode JWT to get user ID
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const { userId } = JSON.parse(jsonPayload);
        
        // Fetch user details
        const userResponse = await api.get(`/auth/me`);
        
        // Fetch labs and find user's assigned lab
        const labsResponse = await api.get('/lab');
        setLabs(labsResponse.data);
        
        // Find lab where user is assigned as an assistant
        const assignedLab = labsResponse.data.find(lab => 
          lab.assistants && lab.assistants.includes(userId)
        );
        
        if (assignedLab) {
          setUserLab(assignedLab);
          setLabFilter(assignedLab.name);
          
          // Update form defaults to use assigned lab
          setNewItemData(prev => ({
            ...prev,
            lab: assignedLab._id
          }));
          
          setRequestData(prev => ({
            ...prev,
            lab: assignedLab._id
          }));
        }
      } catch (err) {
        console.error('Error fetching user data and lab:', err);
      }
    };
    
    fetchUserAndLab();
  }, []);

  // Fetch inventory items based on user's lab
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true);
        
        // If user has an assigned lab, only fetch items for that lab
        let url = "/inventory";
        if (userLab) {
          url = `/inventory/lab/${userLab._id}`;
        }

        const response = await api.get(url);
        
        // Transform backend data to match frontend format
        const transformedItems = response.data.map((item) => ({
          id: item._id,
          name: item.name,
          type: item.type,
          lab: item.lab?.name || "Unknown",
          status: item.status,
          purchaseDate: item.purchaseDate,
          price: item.price,
          vendor: item.vendor,
          serialNumber: item.serialNumber,
          notes: item.notes,
        }));

        setInventoryItems(transformedItems);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching inventory:", err);
        setLoading(false);
        showToast("Failed to load inventory. Please refresh the page.", "error");
      }
    };

    fetchInventory();
  }, [userLab]);

  // Fetch stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Get inventory stats
        const inventoryStatsResponse = await api.get("/inventory/stats/summary");
        
        // Get pending requests count
        const requestsStatsResponse = await api.get("/requests/stats/pending");
        
        setStatsData({
          total: inventoryStatsResponse.data.total || 0,
          working: inventoryStatsResponse.data.working || 0,
          damaged: inventoryStatsResponse.data.damaged || 0,
          pendingRequests: requestsStatsResponse.data.count || 0,
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
        // Fallback to calculating from local data if API fails
        setStatsData({
          total: inventoryItems.length || 0,
          working: inventoryItems.filter(item => item.status === 'working').length || 0,
          damaged: inventoryItems.filter(item => item.status === 'damaged').length || 0,
          pendingRequests: 0
        });
      }
    };

    fetchStats();
  }, [inventoryItems]); 

  const handleNewItemInputChange = (e) => {
    setNewItemData({
      ...newItemData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRequestInputChange = (e) => {
    setRequestData({
      ...requestData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEditItemInputChange = (e) => {
    setEditItemData({
      ...editItemData,
      [e.target.name]: e.target.value,
    });
  };

  const handleOpenEditModal = (item) => {
    // Format the date as YYYY-MM-DD for input[type="date"]
    const formattedDate = item.purchaseDate
      ? new Date(item.purchaseDate).toISOString().split("T")[0]
      : "";

    // Find the lab ID based on the lab name
    const labObj = labs.find((lab) => lab.name === item.lab);
    const labId = labObj ? labObj._id : "";

    setEditItemData({
      id: item.id,
      name: item.name,
      type: item.type,
      lab: labId,
      status: item.status,
      serialNumber: item.serialNumber || "",
      price: item.price || "",
      purchaseDate: formattedDate,
      vendor: item.vendor || "",
      notes: item.notes || "",
    });

    setShowEditInventory(true);
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!editItemData.lab) {
        showToast("Please select a lab.", "error");
        return;
      }

      if (!editItemData.serialNumber) {
        showToast("Serial number is required.", "error");
        return;
      }

      // Create the request object with proper data handling
      const requestData = {
        name: editItemData.name,
        type: editItemData.type,
        lab: editItemData.lab,
        status: editItemData.status,
        serialNumber: editItemData.serialNumber,
        purchaseDate: editItemData.purchaseDate,
        vendor: editItemData.vendor,
        notes: editItemData.notes,
      };

      // Handle price separately to avoid NaN
      if (editItemData.price && editItemData.price.toString().trim() !== '') {
        requestData.price = parseInt(editItemData.price, 10);
      } else {
        requestData.price = 0; // Default to 0 if price is empty
      }

      await api.put(`/inventory/${editItemData.id}`, requestData);

      // Update local state
      setInventoryItems(
        inventoryItems.map((item) =>
          item.id === editItemData.id
            ? {
                ...item,
                name: editItemData.name,
                type: editItemData.type,
                lab: labs.find((lab) => lab._id === editItemData.lab)?.name || "Unknown",
                status: editItemData.status,
                serialNumber: editItemData.serialNumber,
                price: requestData.price, // Use the same price we sent to the API
                purchaseDate: editItemData.purchaseDate,
                vendor: editItemData.vendor,
                notes: editItemData.notes,
              }
            : item
        )
      );

      // Close modal
      setShowEditInventory(false);

      // Show success message with toast
      showToast("Item updated successfully!");
    } catch (err) {
      console.error("Error updating item:", err);
      
      // Handle specific error responses
      if (err.response) {
        if (err.response.status === 400) {
          if (err.response.data.message && err.response.data.message.includes('Serial number already in use')) {
            showToast("This serial number is already in use by another item. Please enter a unique serial number.", "error");
            return;
          }
        }
        
        if (err.response.status === 404 && err.response.data.message === 'Lab not found') {
          showToast("Selected lab not found. Please select a valid lab.", "error");
          return;
        }
      }
      
      showToast("Failed to update item. Please try again.", "error");
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!newItemData.lab) {
        showToast("Please select a lab.", "error");
        return;
      }

      if (!newItemData.serialNumber) {
        showToast("Serial number is required.", "error");
        return;
      }

      // Create the request object with proper data handling
      const requestData = {
        name: newItemData.name,
        type: newItemData.type,
        lab: newItemData.lab,
        status: newItemData.status,
        serialNumber: newItemData.serialNumber,
        purchaseDate: newItemData.purchaseDate,
        vendor: newItemData.vendor,
        notes: newItemData.notes,
      };

      // Handle price separately to avoid NaN
      if (newItemData.price && newItemData.price.trim() !== '') {
        requestData.price = parseInt(newItemData.price, 10);
      } else {
        requestData.price = 0; // Default to 0 if price is empty
      }

      const response = await api.post("/inventory", requestData);

      // Add new item to local state
      const newItem = {
        id: response.data._id,
        name: response.data.name,
        type: response.data.type,
        lab: response.data.lab.name,
        status: response.data.status,
        serialNumber: response.data.serialNumber,
        price: response.data.price,
        purchaseDate: response.data.purchaseDate,
        vendor: response.data.vendor,
        notes: response.data.notes,
      };

      setInventoryItems([newItem, ...inventoryItems]);

      // Reset form and close modal
      setNewItemData({
        name: "",
        type: "Computer",
        lab: userLab ? userLab._id : "",
        status: "working",
        serialNumber: "",
        price: "",
        purchaseDate: new Date().toISOString().split("T")[0],
        vendor: "",
        notes: "",
      });
      setShowAddInventory(false);

      // Show success message
      showToast("Item added successfully!");
    } catch (err) {
      console.error("Error adding item:", err);
      
      // Handle specific error responses
      if (err.response) {
        if (err.response.status === 400) {
          if (err.response.data.message && err.response.data.message.includes('Serial number already in use')) {
            showToast("This serial number is already in use. Please enter a unique serial number.", "error");
            return;
          }
        }
        
        if (err.response.status === 404 && err.response.data.message === 'Lab not found') {
          showToast("Selected lab not found. Please select a valid lab.", "error");
          return;
        }
      }
      
      showToast("Failed to add item. Please try again.", "error");
    }
  };

  const handleAddRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post("/requests", {
        type: requestData.type,
        title: requestData.title,
        description: requestData.description,
        lab: requestData.lab,
        item: requestData.item,
        estimatedCost: requestData.estimatedCost,
      });

      // Reset form and close modal
      setRequestData({
        type: "procurement",
        title: "",
        description: "",
        lab: userLab ? userLab._id : "",
        item: "",
        estimatedCost: "",
      });
      setShowRequestForm(false);

      // Refresh stats to show the new pending request
      const requestsStatsResponse = await api.get("/requests/stats/pending");
      setStatsData((prev) => ({
        ...prev,
        pendingRequests: requestsStatsResponse.data.count,
      }));

      // Show success message
      showToast("Request submitted successfully!");
    } catch (err) {
      console.error("Error submitting request:", err);
      showToast("Failed to submit request. Please try again.", "error");
    }
  };

  // Delete an inventory item
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await api.delete(`/inventory/${id}`);
        setInventoryItems(inventoryItems.filter((item) => item.id !== id));
        showToast("Item deleted successfully!");
      } catch (err) {
        console.error("Error deleting item:", err);
        showToast("Failed to delete item. Please try again.", "error");
      }
    }
  };

  // Request repair for damaged item
  const handleRequestRepair = (item) => {
    // Pre-populate the request form with the item's information
    setRequestData({
      type: "repair",
      title: `Repair request for ${item.name}`,
      description: `Request to repair damaged ${item.type} (${item.serialNumber})`,
      lab: userLab ? userLab._id : "",
      item: item.id,
      estimatedCost: "",
    });
    
    // Open the request form modal
    setShowRequestForm(true);
  };

  // Filter items based on search and status
  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.serialNumber && item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    
    // Apply lab filter if selected
    const matchesLab = !labFilter || item.lab === labFilter;

    return matchesSearch && matchesStatus && matchesLab;
  });

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({
      visible: true,
      message,
      type
    });
  };

  // Hide toast notification
  const hideToast = () => {
    setToast(prev => ({
      ...prev,
      visible: false
    }));
  };

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <>
            <StatsCards statsData={statsData} />
            <div className="mt-4 md:mt-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  Inventory Overview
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
                    <button
                      onClick={() => setShowAddInventory(true)}
                      className="flex items-center justify-center bg-indigo-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-indigo-700 whitespace-nowrap"
                    >
                      <PlusCircle size={18} className="mr-1 sm:mr-2" />
                      <span className="hidden xs:inline">Add Item</span>
                      <span className="xs:hidden">Add</span>
                    </button>
                  </div>
                </div>
              </div>

              {view === "grid" ? (
                <InventoryGrid
                  items={filteredItems}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDelete}
                  onRequestRepair={handleRequestRepair}
                  loading={loading}
                />
              ) : (
                <InventoryList
                  items={filteredItems}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDelete}
                  onRequestRepair={handleRequestRepair}
                  loading={loading}
                />
              )}
            </div>
          </>
        );
      case "damaged":
        return (
          <DamagedEquipment
            items={inventoryItems.filter((item) => item.status === "damaged")}
            loading={loading}
            onRequestRepair={handleRequestRepair}
          />
        );
      case "reports":
        return <ReportGenerator />;
      case "inventory":
        return (
          <div className="mt-4 md:mt-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Inventory Items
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
                  <button
                    onClick={() => setShowAddInventory(true)}
                    className="flex items-center justify-center bg-indigo-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-indigo-700 whitespace-nowrap"
                  >
                    <PlusCircle size={18} className="mr-1 sm:mr-2" />
                    <span className="hidden xs:inline">Add Item</span>
                    <span className="xs:hidden">Add</span>
                  </button>
                </div>
              </div>
            </div>

            {view === "grid" ? (
              <InventoryGrid
                items={filteredItems}
                onEdit={handleOpenEditModal}
                onDelete={handleDelete}
                onRequestRepair={handleRequestRepair}
                loading={loading}
              />
            ) : (
              <InventoryList
                items={filteredItems}
                onEdit={handleOpenEditModal}
                onDelete={handleDelete}
                onRequestRepair={handleRequestRepair}
                loading={loading}
              />
            )}
          </div>
        );
      default:
        return <p>Select a tab from the sidebar</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar setMobileMenuOpen={setMobileMenuOpen} mobileMenuOpen={mobileMenuOpen} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          sidebarOpen={mobileMenuOpen} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          labs={labs}
          labFilter={labFilter}
          setLabFilter={setLabFilter}
          statsData={statsData}
          setShowAddInventory={setShowAddInventory}
          setShowRequestForm={setShowRequestForm}
          setMobileMenuOpen={setMobileMenuOpen}
        />
        
        <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-auto">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      {showAddInventory && (
        <AddInventoryModal
          show={showAddInventory}
          onClose={() => setShowAddInventory(false)}
          formData={newItemData}
          handleInputChange={handleNewItemInputChange}
          handleSubmit={handleAddItem}
          labs={labs}
        />
      )}

      {showEditInventory && (
        <EditInventoryModal
          show={showEditInventory}
          onClose={() => setShowEditInventory(false)}
          formData={editItemData}
          handleInputChange={handleEditItemInputChange}
          handleSubmit={handleUpdateItem}
          labs={labs}
        />
      )}

      {showRequestForm && (
        <RequestFormModal
          show={showRequestForm}
          onClose={() => setShowRequestForm(false)}
          formData={requestData}
          handleInputChange={handleRequestInputChange}
          handleSubmit={handleAddRequest}
          labs={labs}
          items={inventoryItems}
        />
      )}

      {/* Toast notification */}
      <Toast 
        type={toast.type}
        message={toast.message}
        isVisible={toast.visible}
        onClose={hideToast}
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

export default LabAssistantDashboard; 