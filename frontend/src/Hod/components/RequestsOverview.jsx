import React, { useState } from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, ShoppingCart, Wrench, ChevronDown, Eye } from 'lucide-react';
import RequestDetailsModal from './RequestDetailsModal';
import { api } from '../../utlis';
import axios from 'axios';
import { API_URL, TOKEN_KEY } from '../../../src/config';

const RequestsOverview = ({ requests = [], showFull = false, errorMessage = null, onRequestUpdated = () => {} }) => {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [localRequests, setLocalRequests] = useState(requests);

  // Update local requests when the prop changes
  React.useEffect(() => {
    setLocalRequests(requests);
  }, [requests]);

  // Function to format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };
  
  // Function to get status details
  const getStatusDetails = (status) => {
    switch (status) {
      case 'pending':
        return {
          icon: <Clock size={16} className="text-amber-500" />,
          text: 'Pending',
          color: 'text-amber-500',
          bgColor: 'bg-amber-50'
        };
      case 'approved':
        return {
          icon: <CheckCircle size={16} className="text-green-500" />,
          text: 'Approved',
          color: 'text-green-500',
          bgColor: 'bg-green-50'
        };
      case 'rejected':
        return {
          icon: <XCircle size={16} className="text-red-500" />,
          text: 'Rejected',
          color: 'text-red-500',
          bgColor: 'bg-red-50'
        };
      case 'in_progress':
        return {
          icon: <AlertCircle size={16} className="text-blue-500" />,
          text: 'In Progress',
          color: 'text-blue-500',
          bgColor: 'bg-blue-50'
        };
      default:
        return {
          icon: <Clock size={16} className="text-gray-500" />,
          text: status,
          color: 'text-gray-500',
          bgColor: 'bg-gray-50'
        };
    }
  };

  // Function to get request type icon
  const getRequestTypeIcon = (type) => {
    return type === 'procurement' 
      ? <ShoppingCart size={16} className="mr-1" />
      : <Wrench size={16} className="mr-1" />;
  };

  // Handle status change
  const handleStatusChange = async (requestId, newStatus) => {
    console.log(`Status changed for request ${requestId} to ${newStatus}`);
    
    // Update request in local state first
    const updatedLocalRequests = localRequests.map(req => {
      if (req._id === requestId) {
        return {
          ...req,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          // Add remarks field to show in the UI
          remarks: req.remarks || (newStatus === 'approved' ? 'Approved by HOD' : '')
        };
      }
      return req;
    });
    
    setLocalRequests(updatedLocalRequests);
    
    // Find the updated request to pass to parent
    const updatedRequest = updatedLocalRequests.find(req => req._id === requestId);
    if (updatedRequest) {
      // Notify parent component of the update
      onRequestUpdated(updatedRequest);
    }
  };

  // View request details
  const handleViewRequest = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  // Filter requests by status
  const filteredRequests = statusFilter === 'all' 
    ? localRequests 
    : localRequests.filter(req => req.status === statusFilter);

  // Direct action handler for debugging
  const handleDirectAction = async (request, newStatus) => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        console.error('No auth token found');
        return;
      }
      
      console.log(`Direct ${newStatus} action for request:`, request._id);
      
      const response = await axios({
        method: 'PUT',
        url: `${API_URL}/requests/${request._id}`,
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        data: {
          status: newStatus,
          remarks: newStatus === 'approved' ? 'Approved by HOD (direct action)' : 'Rejected by HOD (direct action)'
        }
      });
      
      console.log('Direct action response:', response.data);
      
      // Update local state
      handleStatusChange(request._id, newStatus);
    } catch (error) {
      console.error('Error with direct action:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
    }
  };

  // If there's an error message
  if (errorMessage) {
    return (
      <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircle className="h-5 w-5 text-amber-400" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-amber-700">{errorMessage}</p>
          </div>
        </div>
      </div>
    );
  }
  
  // If there are no requests
  if (!localRequests || localRequests.length === 0) {
    return (
      <div className="text-center p-6 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No requests available</p>
      </div>
    );
  }

  // For simplified view (dashboard)
  if (!showFull) {
    // For dashboard view, only show pending requests
    const dashboardRequests = filteredRequests.filter(req => req.status === 'pending');
    
    // If no pending requests
    if (dashboardRequests.length === 0) {
      return (
        <div className="space-y-3">
          <div className="text-center p-6 bg-gray-50 rounded-lg">
            <p className="text-gray-500">No pending requests</p>
          </div>
        </div>
      );
    }
    
    return (
      <div className="space-y-3">
        {dashboardRequests.map(request => {
          const statusDetails = getStatusDetails(request.status);
          
          return (
            <div key={request._id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer" onClick={() => handleViewRequest(request)}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-800 flex items-center">
                    {getRequestTypeIcon(request.type)}
                    {request.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    From: {request.lab?.name || 'Unknown Lab'} • {formatDate(request.createdAt)}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${statusDetails.color} ${statusDetails.bgColor}`}>
                  {statusDetails.icon}
                  <span className="ml-1">{statusDetails.text}</span>
                </span>
              </div>
            </div>
          );
        })}
        
        <div className="text-center pt-2">
          <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
            View All Requests
          </button>
        </div>
      </div>
    );
  }

  // Full view (requests page)
  return (
    <div className="space-y-4 max-w-full">
      <div className="flex flex-wrap justify-between mb-4">
        <div className="flex flex-wrap space-x-2 mb-2">
          <button 
            className={`px-3 py-1 text-sm rounded-lg mb-2 ${statusFilter === 'all' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            onClick={() => setStatusFilter('all')}
          >
            All
          </button>
          <button 
            className={`px-3 py-1 text-sm rounded-lg mb-2 ${statusFilter === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            onClick={() => setStatusFilter('pending')}
          >
            Pending
          </button>
          <button 
            className={`px-3 py-1 text-sm rounded-lg mb-2 ${statusFilter === 'approved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            onClick={() => setStatusFilter('approved')}
          >
            Approved
          </button>
          <button 
            className={`px-3 py-1 text-sm rounded-lg mb-2 ${statusFilter === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            onClick={() => setStatusFilter('rejected')}
          >
            Rejected
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 table-fixed">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="w-[20%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Request
                </th>
                <th scope="col" className="w-[10%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th scope="col" className="w-[15%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lab
                </th>
                <th scope="col" className="w-[15%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted By
                </th>
                <th scope="col" className="w-[10%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="w-[10%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="w-[20%] px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map(request => {
                const statusDetails = getStatusDetails(request.status);
                
                return (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-800 truncate max-w-[200px]">{request.title}</div>
                      <div className="text-xs text-gray-500 mt-1 truncate max-w-[200px]">{request.description?.substring(0, 50)}...</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center text-sm text-gray-500">
                        {getRequestTypeIcon(request.type)}
                        <span className="capitalize truncate">{request.type}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-500 truncate">{request.lab?.name || 'Unknown'}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-500 truncate">{request.requestedBy?.name || 'Unknown'}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500">
                      {formatDate(request.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusDetails.bgColor} ${statusDetails.color}`}>
                        {statusDetails.icon}
                        <span className="ml-1">{statusDetails.text}</span>
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button 
                          className="text-indigo-600 hover:text-indigo-800 inline-flex items-center"
                          onClick={() => handleViewRequest(request)}
                        >
                          <Eye size={16} className="mr-1" /> View
                        </button>
                        
                        {request.status === 'pending' && (
                          <>
                            <button 
                              className="text-green-600 hover:text-green-800 text-xs border border-green-300 bg-green-50 px-2 py-1 rounded"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDirectAction(request, 'approved');
                              }}
                            >
                              Approve
                            </button>
                            <button 
                              className="text-red-600 hover:text-red-800 text-xs border border-red-300 bg-red-50 px-2 py-1 rounded"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDirectAction(request, 'rejected');
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Details Modal */}
      {showDetailsModal && (
        <RequestDetailsModal 
          request={selectedRequest} 
          onClose={() => setShowDetailsModal(false)} 
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default RequestsOverview; 