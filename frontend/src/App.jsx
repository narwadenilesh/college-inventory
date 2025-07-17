import { Routes, Route } from "react-router-dom";
import Login from "./Login";
import Homepage from "./Homepage";
import ProtectedRoute from "./components/ProtectedRoute";

import HODDashboard from "./Hod/HODDashboard";
import LabInchargeDashboard from "./LabIncharge/LabInchargeDashboard";
import LabAssistantDashboard from "./LabAssistant/LabAssistantDashboard";

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* <Navbar /> */}
      <div className="flex flex-grow">
        <div className="flex-grow">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Homepage />} />
            <Route path="/login" element={<Login />} />

            {/* Protected routes - require authentication */}
            <Route path="/dashboard/hod" element={
              <ProtectedRoute>
                <HODDashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/dashboard/lab-incharge" element={
              <ProtectedRoute>
                <LabInchargeDashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/dashboard/lab-assistant" element={
              <ProtectedRoute>
                <LabAssistantDashboard />
              </ProtectedRoute>
            } />
            
          </Routes>
        </div>
      </div>
      {/* <Footer /> */}
    </div>
  );
}

export default App;
