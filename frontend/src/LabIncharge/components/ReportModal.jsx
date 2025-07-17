import React from 'react';
import { formatCurrency, formatDate, getStatusDisplay, calculatePercentage } from '../utils/helpers';
import { FileDown, X, CheckCircle2, BarChart3, FileText, Printer } from 'lucide-react';

const ReportModal = ({
  showReportModal,
  setShowReportModal,
  reportFormData,
  handleReportFormChange,
  generateReport,
  downloadReport,
  reportData,
  isGeneratingReport,
  labs,
}) => {
  if (!showReportModal) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 md:p-0">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex justify-between items-center z-10">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
              <FileText size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">
              Generate Inventory Report
            </h2>
          </div>
          <button
            className="text-gray-400 hover:text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
            onClick={() => setShowReportModal(false)}
          >
            <X size={18} />
          </button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); generateReport(); }}>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-6">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Report Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={reportFormData.title}
                  onChange={handleReportFormChange}
                  className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={reportFormData.date}
                  onChange={handleReportFormChange}
                  className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Lab
                </label>
                <select
                  name="lab"
                  value={reportFormData.lab}
                  onChange={handleReportFormChange}
                  className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                >
                  <option value="">All Labs</option>
                  {labs.map((lab) => (
                    <option key={lab._id} value={lab._id}>
                      {lab.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  name="status"
                  value={reportFormData.status}
                  onChange={handleReportFormChange}
                  className="w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                >
                  <option value="all">All Status</option>
                  <option value="working">Working</option>
                  <option value="damaged">Damaged</option>
                  <option value="under_repair">Under Repair</option>
                </select>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-700 mb-3">Report Options</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="includeDetails"
                    name="includeDetails"
                    checked={reportFormData.includeDetails}
                    onChange={handleReportFormChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="includeDetails" className="ml-2 flex items-center gap-2 text-sm text-gray-700">
                    <FileText size={16} />
                    Include detailed item information
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="includeCharts"
                    name="includeCharts"
                    checked={reportFormData.includeCharts}
                    onChange={handleReportFormChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="includeCharts" className="ml-2 flex items-center gap-2 text-sm text-gray-700">
                    <BarChart3 size={16} />
                    Include statistical charts
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="includePrinting"
                    name="includePrinting"
                    checked={reportFormData.includePrinting}
                    onChange={handleReportFormChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="includePrinting" className="ml-2 flex items-center gap-2 text-sm text-gray-700">
                    <Printer size={16} />
                    Print-friendly layout
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                className="py-2.5 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                onClick={() => setShowReportModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2.5 px-5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                disabled={isGeneratingReport}
              >
                {isGeneratingReport ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "Generate Report"
                )}
              </button>
            </div>
            
            {reportData && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <div className="bg-green-100 text-green-600 p-1.5 rounded-full">
                      <CheckCircle2 size={16} />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Report Generated</h3>
                  </div>
                  <button
                    type="button"
                    onClick={downloadReport}
                    className="flex items-center gap-2 py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <FileDown size={16} />
                    Download Report
                  </button>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="p-5 border-b border-gray-100">
                    <h4 className="font-bold text-xl text-gray-800">{reportData.title}</h4>
                    <p className="text-sm text-gray-500">Generated on {formatDate(reportData.date)}</p>
                  </div>
                  
                  <div className="p-5 bg-gray-50 border-b border-gray-100">
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Lab:</span>
                        <span className="text-sm font-medium">{reportData.lab}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Status:</span>
                        <span className="text-sm font-medium">{reportData.status === 'all' ? 'All Status' : reportData.status}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Items:</span>
                        <span className="text-sm font-medium">{reportData.stats.total}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-500">Total Items</p>
                        <p className="text-xl font-bold text-gray-800">{reportData.stats.total}</p>
                        <div className="h-1 w-full bg-gray-100 rounded-full mt-2">
                          <div className="h-1 bg-blue-500 rounded-full" style={{width: '100%'}}></div>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-500">Working</p>
                        <p className="text-xl font-bold text-green-600">{reportData.stats.working}</p>
                        <div className="h-1 w-full bg-gray-100 rounded-full mt-2">
                          <div className="h-1 bg-green-500 rounded-full" style={{width: `${calculatePercentage(reportData.stats.working, reportData.stats.total)}%`}}></div>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-500">Damaged</p>
                        <p className="text-xl font-bold text-red-600">{reportData.stats.damaged}</p>
                        <div className="h-1 w-full bg-gray-100 rounded-full mt-2">
                          <div className="h-1 bg-red-500 rounded-full" style={{width: `${calculatePercentage(reportData.stats.damaged, reportData.stats.total)}%`}}></div>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-500">Total Value</p>
                        <p className="text-xl font-bold text-indigo-600">{formatCurrency(reportData.stats.totalValue)}</p>
                      </div>
                    </div>
                    
                    {reportData.includeDetails && reportData.items.length > 0 && (
                      <div className="mt-6">
                        <h5 className="font-medium text-gray-700 mb-3">Item Details</h5>
                        <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100">
                          {reportData.items.slice(0, 5).map(item => (
                            <div key={item.id} className="p-3">
                              <div className="flex flex-wrap justify-between gap-2">
                                <div>
                                  <p className="font-medium text-gray-800">{item.name}</p>
                                  <p className="text-xs text-gray-500">{item.type} • {item.serialNumber}</p>
                                </div>
                                <div className="flex items-center">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${getStatusDisplay(item.status).bgColor} ${getStatusDisplay(item.status).textColor}`}>
                                    {getStatusDisplay(item.status).icon}
                                    {getStatusDisplay(item.status).label}
                                  </span>
                                  <span className="ml-3 text-sm font-medium">{formatCurrency(item.price)}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                          {reportData.items.length > 5 && (
                            <div className="p-2 text-center text-sm text-gray-500">
                              And {reportData.items.length - 5} more items...
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportModal; 