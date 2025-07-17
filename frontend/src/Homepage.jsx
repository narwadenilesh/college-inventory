import { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Building, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { API_URL, TOKEN_KEY, USER_TYPE_KEY, TOAST_CONFIG } from './config';
import { isAuthenticated } from './utils/authUtils';

// Add custom CSS for the logo container
const logoContainerStyle = `
  .logo-container {
    position: relative;
    width: 150px;
    height: 150px;
    border-radius: 50%;
    background-color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: visible;
  }

  .logo-container::before,
  .logo-container::after {
    content: '';
    position: absolute;
    background-color: white;
    width: 20px;
    height: 40px;
    z-index: -1;
  }

  .logo-container::before {
    left: -10px;
    top: 50%;
    transform: translateY(-50%);
    border-top-left-radius: 10px;
    border-bottom-left-radius: 10px;
  }

  .logo-container::after {
    right: -10px;
    top: 50%;
    transform: translateY(-50%);
    border-top-right-radius: 10px;
    border-bottom-right-radius: 10px;
  }
`;

export default function Homepage() {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('hod');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    department: ''
  });
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        ...formData,
        userType
      });

      // Successful login
      toast.success('Login successful!', TOAST_CONFIG);
      
      // Store token in localStorage
      localStorage.setItem(TOKEN_KEY, response.data.token);
      localStorage.setItem(USER_TYPE_KEY, response.data.userType);

      // Redirect based on role
      setTimeout(() => {
        // If we were redirected from another page, go back there after login
        const destination = location.state?.from || `/dashboard/${userType}`;
        navigate(destination);
      }, 1000); // Short delay to show the toast

    } catch (err) {
      // Show error message
      const errorMessage = err.response?.data?.error || 'Login failed. Please try again.';
      toast.error(errorMessage, TOAST_CONFIG);
      console.error("Login error:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-600 flex flex-col overflow-hidden">
      {/* Add the style tag for the logo container */}
      <style dangerouslySetInnerHTML={{ __html: logoContainerStyle }} />
      
      {/* Navigation */}
      <nav className="bg-blue-700 py-4 px-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <BookOpen className="text-white" size={24} />
          <span className="text-white font-bold text-xl">PICT IMS</span>
        </div>
      </nav>
      
      {/* Main Content */}
      <div className="flex flex-1 items-stretch">
        {/* Left Side - College Info */}
        <div className="hidden md:flex md:w-1/2 p-12 flex-col justify-center items-center text-white">
          <div className="max-w-md mx-auto text-center">
            <div className="mb-8 flex justify-center">
              <div className="logo-container">
                <img 
                  src="/img/pict_logo.png" 
                  alt="College Logo" 
                  className="w-32 h-32 object-contain"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/150?text=PICT+LOGO";
                  }}
                />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">College Inventory<br />Management System</h1>
            <h2 className="text-2xl font-semibold mt-4">Pune Institute of Computer<br />Technology</h2>
          </div>
        </div>
        
        {/* Right Side - Login Form */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-6">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-8">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800">Login</h2>
              <p className="text-gray-600 mt-2">Please login to your account</p>
            </div>
            
            <div className="flex rounded-md overflow-hidden border border-gray-300 mb-6">
              {[
                { id: 'hod', label: 'HOD' },
                { id: 'lab-assistant', label: 'LAB ASSISTANT' },
                { id: 'lab-incharge', label: 'LAB INCHARGE' }
              ].map(role => (
                <button
                  key={role.id}
                  type="button"
                  className={`flex-1 py-2 px-2 text-sm font-medium ${
                    userType === role.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                  }`}
                  onClick={() => setUserType(role.id)}
                >
                  {role.label}
                </button>
              ))}
            </div>
            
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder='Enter your email'
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  <select
                    id="department"
                    name="department"
                    required
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Department</option>
                    <option value="Computer">Computer Engineering</option>
                    <option value="Electronic and Telecommunication">Electronic and Telecommunication</option>
                    <option value="Information Technology">Information Technology</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2 px-4 ${
                  loading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
                } text-white font-medium rounded-md focus:outline-none flex justify-center items-center`}
              >
                {loading ? 'Signing in...' : `Sign in as ${userType === 'hod' ? 'HOD' : userType.toUpperCase().replace('-', ' ')}`}
              </button>
            </form>
            
            <div className="mt-6 text-center text-sm text-gray-500">
              Having trouble logging in? Contact the system administrator.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 