import React, { useState, useEffect } from 'react';
import { api } from '../utils/helpers';
import { FileText, Download, FileSpreadsheet, CheckCircle, Filter } from 'lucide-react';
import { TOKEN_KEY } from '../../config';

const ReportGenerator = () => {
  const [labs, setLabs] = useState([]);
  const [selectedLab, setSelectedLab] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [generating, setGenerating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    // Check for token
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setAuthError(true);
      setError('You need to be logged in to access reports.');
      return;
    }

    // Fetch labs for filter
    const fetchLabs = async () => {
      try {
        const response = await api.get('/lab');
        setLabs(response.data);
      } catch (err) {
        console.error('Error fetching labs:', err);
        if (err.response && err.response.status === 401) {
          setAuthError(true);
          setError('Authentication failed. Please log in again.');
        }
      }
    };

    fetchLabs();
  }, []);

  const handleGenerateReport = async (format) => {
    try {
      // Check token again before making the request
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        setAuthError(true);
        setError('You need to be logged in to generate reports.');
        return;
      }

      setGenerating(true);
      setError('');
      
      // Build query params
      let params = new URLSearchParams();
      if (selectedLab) params.append('lab', selectedLab);
      if (selectedStatus) params.append('status', selectedStatus);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      // Use the api instance which includes auth headers
      const response = await api.get(`/reports/inventory/${format}?${params.toString()}`, {
        responseType: 'blob' // Important for handling file downloads
      });
      
      // Create a blob URL from the response data
      const blob = new Blob([response.data], {
        type: format === 'pdf' 
          ? 'application/pdf' 
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      const url = window.URL.createObjectURL(blob);
      
      // Create a hidden anchor to trigger download
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `inventory-report-${Date.now()}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      
      // Add to document, click and remove
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setGenerating(false);
      setSuccess(true);
      
      // Reset success message after 3 seconds
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch (err) {
      console.error(`Error generating ${format} report:`, err);
      setGenerating(false);
      setError('Failed to generate report. Please try again.');
      
      // If the error is related to authorization
      if (err.response && err.response.status === 401) {
        setAuthError(true);
        setError('Authentication failed. Please log in again.');
        localStorage.removeItem(TOKEN_KEY); // Clear invalid token
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Inventory Reports</h2>
        {success && (
          <div className="flex items-center text-green-600">
            <CheckCircle size={16} className="mr-1" />
            <span className="text-sm">Report generated successfully!</span>
          </div>
        )}
      </div>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {authError ? (
        <div className="text-center py-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-8 h-8 text-red-600">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H9m3-4V9m0 0V7m0 2h2M9 9h2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Authentication Required</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            You need to be logged in to access and generate reports. Please log in to continue.
          </p>
          <a 
            href="/login" 
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Go to Login
          </a>
        </div>
      ) : (
        <>
          <div className="bg-indigo-50 p-4 rounded-lg mb-6">
            <div className="flex items-center mb-2">
              <Filter size={16} className="text-indigo-700 mr-2" />
              <h3 className="font-medium text-indigo-800">Filter Options</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lab</label>
                <select
                  value={selectedLab}
                  onChange={(e) => setSelectedLab(e.target.value)}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">All Labs</option>
                  {labs.map((lab) => (
                    <option key={lab._id} value={lab._id}>
                      {lab.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">All Statuses</option>
                  <option value="working">Working</option>
                  <option value="damaged">Damaged</option>
                  <option value="under_repair">Under Repair</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-6 rounded-lg flex flex-col md:flex-row items-center justify-center gap-6">
            <button
              onClick={() => handleGenerateReport('pdf')}
              disabled={generating}
              className="flex items-center justify-center bg-red-600 hover:bg-red-700 text-white py-3 px-5 rounded-lg shadow-sm w-full md:w-auto"
            >
              <FileText size={18} className="mr-2" />
              {generating ? 'Generating PDF...' : 'Export as PDF'}
            </button>
            
            <button
              onClick={() => handleGenerateReport('excel')}
              disabled={generating}
              className="flex items-center justify-center bg-green-600 hover:bg-green-700 text-white py-3 px-5 rounded-lg shadow-sm w-full md:w-auto"
            >
              <FileSpreadsheet size={18} className="mr-2" />
              {generating ? 'Generating Excel...' : 'Export as Excel'}
            </button>
          </div>
          
          <div className="mt-8 text-sm text-gray-500">
            <p>
              <strong>Note:</strong> Reports include all inventory items matching your filter criteria.
              You can filter by lab, status, and purchase date range.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportGenerator; 