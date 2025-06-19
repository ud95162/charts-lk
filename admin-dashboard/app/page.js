'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faLock,
  faEye,
  faEyeSlash,
  faSignInAlt,
  faExclamationTriangle,
  faChartLine
} from '@fortawesome/free-solid-svg-icons';
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import Image from 'next/image';

export default function AdminLogin() {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const { isAuthenticated, isLoading, login } = useAdminAuth();
  const router = useRouter();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push('/charts');
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center px-4">
          <div className="charts-spinner"></div>
        </div>
    );
  }

  // Don't render login form if already authenticated
  if (isAuthenticated) {
    return null;
  }

  const validateForm = () => {
    const errors = {};

    if (!credentials.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!credentials.password.trim()) {
      errors.password = 'Password is required';
    } else if (credentials.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Clear previous errors
    setError('');
    setValidationErrors({});

    // Validate form
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/users/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.message === "Login success") {
        // Use the login function from the hook
        await login(data.token, data.user);
        // Redirect will happen automatically via the login function in AdminAuthContext
      } else {
        setError(data.error || data.message || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Connection failed. Please check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear errors when user starts typing
    if (error) setError('');
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center px-4 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-32 h-32 charts-gradient-bg rounded-full blur-xl"></div>
          <div className="absolute bottom-20 right-20 w-48 h-48 charts-gradient-bg rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 left-1/4 w-24 h-24 charts-gradient-bg rounded-full blur-lg"></div>
        </div>

        <div className="max-w-md w-full space-y-8 relative z-10">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto mb-6 flex justify-center">
              <Image
                  src="/logo.png"
                  alt="Charts.lk Logo"
                  width={180}
                  height={42}
                  className="h-10 w-auto"
              />
            </div>
            <h2 className="text-4xl font-bold text-white mb-2">Admin Portal</h2>
            <div className="flex items-center justify-center gap-2 text-lg text-gray-300">
              <FontAwesomeIcon icon={faChartLine} className="text-yellow-400" />
              <span>Financial Data & Analytics</span>
            </div>
            <p className="mt-2 text-gray-400">Secure access to your dashboard</p>
          </div>

          {/* Login Form */}
          <div className="charts-card bg-white/10 backdrop-blur-lg border-white/20 p-8">
            {error && (
                <div className="charts-alert charts-alert-error mb-6 bg-red-900/50 border-red-400/50 text-red-100">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Email Field */}
              <div className="charts-form-group">
                <label htmlFor="email" className="charts-form-label text-gray-200">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FontAwesomeIcon icon={faUser} className="text-gray-400" />
                  </div>
                  <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={credentials.email}
                      onChange={handleInputChange}
                      className={`w-full pl-12 pr-4 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 backdrop-blur-sm ${
                          validationErrors.email ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''
                      }`}
                      placeholder="Enter your email address"
                  />
                </div>
                {validationErrors.email && (
                    <p className="charts-form-error mt-2 text-red-300">{validationErrors.email}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="charts-form-group">
                <label htmlFor="password" className="charts-form-label text-gray-200">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FontAwesomeIcon icon={faLock} className="text-gray-400" />
                  </div>
                  <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={credentials.password}
                      onChange={handleInputChange}
                      className={`w-full pl-12 pr-14 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 backdrop-blur-sm ${
                          validationErrors.password ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''
                      }`}
                      placeholder="Enter your password"
                  />
                  <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-300 transition-colors"
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
                {validationErrors.password && (
                    <p className="charts-form-error mt-2 text-red-300">{validationErrors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                  type="submit"
                  disabled={loading}
                  className="w-full charts-button-primary py-4 px-6 text-lg font-semibold rounded-xl shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-300 hover:scale-105"
              >
                {loading ? (
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-3"></div>
                      Signing in...
                    </div>
                ) : (
                    <div className="flex justify-center items-center">
                      <FontAwesomeIcon icon={faSignInAlt} className="mr-3" />
                      Access Dashboard
                    </div>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 text-center">
              <p className="text-gray-400 text-sm">
                Powered by <span className="charts-gradient-text font-semibold">Charts.lk</span>
              </p>
            </div>
          </div>
        </div>
      </div>
  );
}