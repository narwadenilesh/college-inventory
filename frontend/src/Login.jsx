import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Building, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { API_URL, TOKEN_KEY, USER_TYPE_KEY, TOAST_CONFIG } from './config';
import { isAuthenticated } from './utils/authUtils';

export default function Login() {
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
  
  // Check if user is already logged in and redirect to appropriate dashboard
  useEffect(() => {
    if (isAuthenticated()) {
      const storedUserType = localStorage.getItem(USER_TYPE_KEY);
      // If we were redirected from another page, go back there after login
      const destination = location.state?.from || `/dashboard/${storedUserType || userType}`;
      navigate(destination, { replace: true });
    }
  }, [navigate, location, userType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Log what we're sending for debugging
    console.log('Submitting login with:', { 
      email: formData.email, 
      department: formData.department, 
      userType 
    });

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
    <div className="flex items-center justify-center min-h-screen bg-blue-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <BookOpen size={48} className="text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">College Inventory System</h1>
          <p className="mt-2 text-gray-600">Sign in to manage inventory</p>
        </div>

        <div className="flex rounded-md overflow-hidden border border-gray-300">
          {['hod', 'lab-assistant', 'lab-incharge'].map(role => (
            <button
              key={role}
              type="button"
              className={`flex-1 py-2 px-2 text-sm font-medium ${
                userType === role ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
              }`}
              onClick={() => setUserType(role)}
            >
              {role.replace('-', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">College Email</label>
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
            {loading ? 'Signing in...' : `Sign in as ${userType.replace(/-/g, ' ').toUpperCase()}`}
          </button>
        </form>
      </div>
    </div>
  );
}
