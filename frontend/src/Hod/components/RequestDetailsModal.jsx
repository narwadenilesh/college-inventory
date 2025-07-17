import React, { useState } from 'react';
import { X, ShoppingCart, Wrench, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { api } from '../../utlis';
import axios from 'axios';
import { API_URL, TOKEN_KEY } from '../../../src/config';

const RequestDetailsModal = ({ request, onClose, onStatusChange }) => {
  const [processing, setProcessing] = useState(false);
  const [reason, setReason] = useState('');
  const [showReasonField, setShowReasonField] = useState(false);
  const [action, setAction] = useState(null);
  const [error, setError] = useState(null);

  if (!request) return null;

  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Get request type icon
  const getRequestTypeIcon = (type) => {
    return type === 'procurement' 
      ? <ShoppingCart size={20} className="text-indigo-600" />
      : <Wrench size={20} className="text-indigo-600" />;
  };

  const getAuthToken = () => {
    return localStorage.getItem(TOKEN_KEY);
  };

  const handleApprove = async () => {
    setProcessing(true);
    setError(null);
    
    try {
      console.log('Approving request:', request._id);
      const token = getAuthToken();
      
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        setProcessing(false);
        return;
      }
      
      // Direct API call bypassing the api instance
      const response = await axios({
        method: 'PUT',
        url: `${API_URL}/requests/${request._id}`,
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        data: {
          status: 'approved',
          remarks: reason || 'Approved by HOD'
        }
      });
      
      console.log('Approval response:', response.data);
      
      // If this is a repair request, update the inventory item status to under_repair
      if (request.type === 'repair' && request.item) {
        console.log('Updating inventory item status:', request.item);
        
        try {
          // Direct API call for inventory update
          const inventoryResponse = await axios({
            method: 'PUT',
            url: `${API_URL}/inventory/${request.item}/status`,
            headers: {
              'Content-Type': 'application/json',
              'x-auth-token': token
            },
            data: {
              status: 'under_repair'
            }
          });
          
          console.log('Inventory update response:', inventoryResponse.data);
        } catch (inventoryError) {
          console.error('Error updating inventory status:', inventoryError);
          // Continue with request approval even if inventory update fails
        }
      }
      
      // Call the onStatusChange callback to update parent component
      onStatusChange(request._id, 'approved');
      onClose();
    } catch (error) {
      console.error('Error approving request:', error);
      
      // More detailed error handling
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        setError(`Failed to approve the request: ${error.response.data.error || error.response.statusText}`);
      } else if (error.request) {
        console.error('No response received:', error.request);
        setError('Failed to approve the request: No response from server');
      } else {
        console.error('Error message:', error.message);
        setError(`Failed to approve the request: ${error.message}`);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!reason) {
      setError('Please provide a reason for rejection');
      return;
    }
    
    setProcessing(true);
    setError(null);
    
    try {
      console.log('Rejecting request:', request._id);
      const token = getAuthToken();
      
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        setProcessing(false);
        return;
      }
      
      // Direct API call bypassing the api instance
      const response = await axios({
        method: 'PUT',
        url: `${API_URL}/requests/${request._id}`,
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        data: {
          status: 'rejected',
          remarks: reason
        }
      });
      
      console.log('Rejection response:', response.data);
      
      // Call the onStatusChange callback to update parent component
      onStatusChange(request._id, 'rejected');
      onClose();
    } catch (error) {
      console.error('Error rejecting request:', error);
      
      // More detailed error handling
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        setError(`Failed to reject the request: ${error.response.data.error || error.response.statusText}`);
      } else if (error.request) {
        console.error('No response received:', error.request);
        setError('Failed to reject the request: No response from server');
      } else {
        console.error('Error message:', error.message);
        setError(`Failed to reject the request: ${error.message}`);
      }
    } finally {
      setProcessing(false);
    }
  };

  const prepareAction = (actionType) => {
    setError(null);
    setAction(actionType);
    if (actionType === 'reject') {
      setShowReasonField(true);
      setReason(''); // Clear previous reason
    } else {
      // For approve, let's just proceed with approval directly
      console.log('Direct approval initiated - pressing Approve Request button');
      handleApprove();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 bg-indigo-50 flex justify-between items-center">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-white mr-3">
              {getRequestTypeIcon(request.type)}
            </div>
            <h2 className="text-xl font-bold text-gray-800">
              Request Details
            </h2>
          </div>
          <button
            className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-full p-1"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">{request.title}</h3>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Request Type</p>
                  <p className="text-base font-medium capitalize">{request.type}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="text-base font-medium">
                    {request.status === 'pending' && (
                      <span className="inline-flex items-center text-amber-600">
                        <Clock size={16} className="mr-1" /> Pending
                      </span>
                    )}
                    {request.status === 'approved' && (
                      <span className="inline-flex items-center text-green-600">
                        <CheckCircle size={16} className="mr-1" /> Approved
                      </span>
                    )}
                    {request.status === 'rejected' && (
                      <span className="inline-flex items-center text-red-600">
                        <XCircle size={16} className="mr-1" /> Rejected
                      </span>
                    )}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Lab</p>
                  <p className="text-base font-medium">{request.lab?.name || 'Unknown'}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Requested By</p>
                  <p className="text-base font-medium">{request.requestedBy?.name || 'Unknown'}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Submitted On</p>
                  <p className="text-base font-medium">{formatDate(request.createdAt)}</p>
                </div>
                
                {request.type === 'repair' && request.item && (
                  <div>
                    <p className="text-sm text-gray-500">Item to Repair</p>
                    <p className="text-base font-medium">{request.itemDetails?.name || request.item}</p>
                  </div>
                )}
                
                {request.type === 'procurement' && request.estimatedCost && (
                  <div>
                    <p className="text-sm text-gray-500">Estimated Cost</p>
                    <p className="text-base font-medium">₹{request.estimatedCost}</p>
                  </div>
                )}
              </div>
              
              <div className="mt-6">
                <p className="text-sm text-gray-500 mb-2">Description</p>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{request.description}</p>
                </div>
              </div>
              
              {error && (
                <div className="mt-4 p-2 bg-red-50 text-red-700 rounded-md border border-red-200">
                  {error}
                </div>
              )}
              
              {showReasonField && (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for {action === 'reject' ? 'Rejection' : 'Approval'}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder={`Please provide a reason for ${action === 'reject' ? 'rejecting' : 'approving'} this request...`}
                  />
                </div>
              )}
            </div>
          </div>
          
          {request.status === 'pending' && (
            <div className="mt-8 flex justify-end space-x-3">
              {!showReasonField ? (
                <>
                  <button
                    onClick={() => prepareAction('reject')}
                    className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    disabled={processing}
                  >
                    Reject Request
                  </button>
                  <button
                    onClick={() => prepareAction('approve')}
                    className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    disabled={processing}
                  >
                    Approve Request
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowReasonField(false)}
                    className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    disabled={processing}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={action === 'reject' ? handleReject : handleApprove}
                    className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : (action === 'reject' ? 'Confirm Rejection' : 'Confirm Approval')}
                  </button>
                </>
              )}
            </div>
          )}
          
          {request.status !== 'pending' && (
            <div className="mt-8 border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-500">Status History</h4>
              <p className="mt-2 text-sm text-gray-700">
                {request.status === 'approved' 
                  ? 'This request was approved'
                  : 'This request was rejected'}
                {request.updatedAt && ` on ${formatDate(request.updatedAt)}`}
                {request.remarks && `: "${request.remarks}"`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestDetailsModal; 