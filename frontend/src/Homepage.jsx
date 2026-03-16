import { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Building, User } from 'lucide-react';
import { toast } from 'react-toastify';
import { API_URL, TOKEN_KEY, USER_TYPE_KEY, TOAST_CONFIG } from './config';

export default function Homepage() {
  const [isLogin, setIsLogin] = useState(false); // Default to registration
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('hod');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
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

  // Map frontend userType to backend role
  const mapUserTypeToRole = (userType) => {
    const roleMap = {
      'hod': 'hod',
      'lab-assistant': 'lab_assistant',
      'lab-incharge': 'lab_incharge'
    };
    return roleMap[userType] || 'lab_assistant';
  };

  // Map backend role to frontend userType
  const mapRoleToUserType = (role) => {
    const roleMap = {
      'hod': 'hod',
      'lab_assistant': 'lab-assistant',
      'lab_incharge': 'lab-incharge'
    };
    return roleMap[role] || 'lab-assistant';
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: mapUserTypeToRole(userType),
        department: formData.department
      });

      // Successful registration
      toast.success('Registration successful! Please login to continue.', TOAST_CONFIG);
      
      // Switch to login mode and clear form (keep email for convenience)
      const registeredEmail = formData.email;
      setFormData({
        name: '',
        email: registeredEmail,
        password: '',
        department: formData.department
      });
      setIsLogin(true);

    } catch (err) {
      // Show error message
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Registration failed. Please try again.';
      toast.error(errorMessage, TOAST_CONFIG);
      console.error("Registration error:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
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
        const destination = location.state?.from || `/dashboard/${userType}`;
        navigate(destination);
      }, 1000);

    } catch (err) {
      // Show error message
      const errorMessage = err.response?.data?.error || 'Login failed. Please try again.';
      toast.error(errorMessage, TOAST_CONFIG);
      console.error("Login error:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    if (isLogin) {
      handleLogin(e);
    } else {
      handleRegister(e);
    }
  };

  return (
    <div className="min-h-screen bg-blue-600 flex flex-col overflow-hidden">
      {/* Main Content */}
      <div className="flex flex-1 items-center justify-center p-6">
        {/* Centered Registration/Login Form */}
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-8">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">College Inventory Management System</h2>
            <p className="text-gray-600 mt-2">
              {isLogin ? 'Please login to your account' : 'Create a new account'}
            </p>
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
              {!isLogin && (
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder='Enter your full name'
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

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
                {loading 
                  ? (isLogin ? 'Signing in...' : 'Registering...')
                  : (isLogin 
                      ? `Sign in as ${userType === 'hod' ? 'HOD' : userType.toUpperCase().replace('-', ' ')}`
                      : `Register as ${userType === 'hod' ? 'HOD' : userType.toUpperCase().replace('-', ' ')}`
                    )
                }
              </button>
          </form>
          
          <div className="mt-6 text-center text-sm">
              {isLogin ? (
                <p className="text-gray-600">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Register here
                  </button>
                </p>
              ) : (
                <p className="text-gray-600">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setIsLogin(true)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Login here
                  </button>
                </p>
              )}
          </div>
        </div>
      </div>
    </div>
  );
} 