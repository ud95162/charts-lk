"use client"
import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function ResetPasswordPage() {
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [validating, setValidating] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState(''); // 'success', 'error', 'info'
    const [tokenValid, setTokenValid] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState({
        score: 0,
        feedback: []
    });

    // Extract token from URL on component mount
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get('token');

        if (urlToken) {
            setToken(urlToken);
            validateToken(urlToken);
        } else {
            setMessage('Invalid reset link. Please request a new password reset.');
            setMessageType('error');
            setValidating(false);
        }
    }, []);

    // Validate token with backend
    const validateToken = async (tokenToValidate) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/users/validate-reset-token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token: tokenToValidate }),
            });

            const data = await response.json();

            if (response.ok) {
                setTokenValid(true);
                setMessage('');
            } else {
                setTokenValid(false);
                setMessage(data.error || 'Invalid or expired reset link.');
                setMessageType('error');
            }
        } catch (error) {
            setTokenValid(false);
            setMessage('Failed to validate reset link. Please try again.');
            setMessageType('error');
        } finally {
            setValidating(false);
        }
    };

    // Password strength checker
    const checkPasswordStrength = (pwd) => {
        const checks = [
            { test: pwd.length >= 8, message: 'At least 8 characters' },
            { test: /[a-z]/.test(pwd), message: 'One lowercase letter' },
            { test: /[A-Z]/.test(pwd), message: 'One uppercase letter' },
            { test: /\d/.test(pwd), message: 'One number' },
            { test: /[!@#$%^&*(),.?":{}|<>]/.test(pwd), message: 'One special character' }
        ];

        const passed = checks.filter(check => check.test).length;
        const feedback = checks.filter(check => !check.test).map(check => check.message);

        setPasswordStrength({
            score: passed,
            feedback: feedback
        });
    };

    // Handle password input change
    const handlePasswordChange = (e) => {
        const newPassword = e.target.value;
        setPassword(newPassword);
        checkPasswordStrength(newPassword);
    };

    // Handle form submission
    const handleSubmit = async () => {

        if (!password || !confirmPassword) {
            setMessage('Please fill in all fields.');
            setMessageType('error');
            return;
        }

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            setMessageType('error');
            return;
        }

        if (passwordStrength.score < 4) {
            setMessage('Please choose a stronger password.');
            setMessageType('error');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/users/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token,
                    password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Password reset successful! You can now log in with your new password.');
                setMessageType('success');

                // Redirect to login after 3 seconds
                setTimeout(() => {
                    window.location.href = '/';
                }, 3000);

            } else {
                setMessage(data.error || 'Failed to reset password. Please try again.');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Network error. Please try again.');
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    // Get password strength color
    const getStrengthColor = () => {
        if (passwordStrength.score < 2) return '#E41A5F';
        if (passwordStrength.score < 4) return '#FFC90C';
        return '#71BA29';
    };

    // Get strength text
    const getStrengthText = () => {
        if (passwordStrength.score < 2) return 'Weak';
        if (passwordStrength.score < 4) return 'Medium';
        return 'Strong';
    };

    if (loading) {
        return (
            <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[32px]">
                <div className="flex justify-center items-center min-h-[50vh]">
                    <div
                        className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-secondary)]"></div>
                </div>
            </div>
        );
    }

    if (validating) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 w-full max-w-md text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" style={{color: '#71BA29'}} />
                    <p className="text-gray-600 poppins-font">Validating reset link...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <div
                        className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                        style={{backgroundColor: 'rgba(113, 186, 41, 0.1)'}}
                    >
                        <Lock className="w-8 h-8" style={{color: '#71BA29'}} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2 poppins-font">Reset Your Password</h1>
                    <p className="text-gray-600 roboto-font">Enter your new password below</p>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg mb-6 flex items-center gap-3 border ${
                        messageType === 'success' ? 'bg-green-50 text-green-800 border-green-200' :
                            messageType === 'error' ? 'text-red-800 border-red-200' :
                                'bg-blue-50 text-blue-800 border-blue-200'
                    }`}
                         style={messageType === 'error' ? {backgroundColor: 'rgba(228, 26, 95, 0.1)'} : {}}>
                        {messageType === 'success' ? (
                            <CheckCircle className="w-5 h-5 flex-shrink-0" />
                        ) : (
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        )}
                        <span className="text-sm roboto-font">{message}</span>
                    </div>
                )}

                {tokenValid ? (
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2 poppins-font">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={handlePasswordChange}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent pr-12 roboto-font"
                                    style={{focusRingColor: '#71BA29'}}
                                    placeholder="Enter your new password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>

                            {password && (
                                <div className="mt-3">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs text-gray-500 poppins-font">Password strength</span>
                                        <span
                                            className="text-xs font-medium poppins-font"
                                            style={{
                                                color: passwordStrength.score < 2 ? '#E41A5F' :
                                                    passwordStrength.score < 4 ? '#FFC90C' : '#71BA29'
                                            }}
                                        >
                                            {getStrengthText()}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="h-2 rounded-full transition-all duration-300"
                                            style={{
                                                width: `${(passwordStrength.score / 5) * 100}%`,
                                                backgroundColor: getStrengthColor()
                                            }}
                                        ></div>
                                    </div>
                                    {passwordStrength.feedback.length > 0 && (
                                        <ul className="mt-2 text-xs text-gray-500 space-y-1">
                                            {passwordStrength.feedback.map((item, index) => (
                                                <li key={index} className="flex items-center gap-1 roboto-font">
                                                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2 poppins-font">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent pr-12 roboto-font ${
                                        confirmPassword && password !== confirmPassword
                                            ? 'border-red-300'
                                            : 'border-gray-300'
                                    }`}
                                    style={{focusRingColor: '#71BA29'}}
                                    placeholder="Confirm your new password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {confirmPassword && password !== confirmPassword && (
                                <p className="mt-1 text-sm roboto-font" style={{color: '#E41A5F'}}>Passwords do not match</p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={loading || !password || !confirmPassword || password !== confirmPassword || passwordStrength.score < 4}
                            className="primary-button-full flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Resetting Password...
                                </>
                            ) : (
                                'Reset Password'
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <p className="text-gray-600 mb-6 roboto-font">
                            This reset link is invalid or has expired.
                        </p>
                        <a
                            href="/forgot-password"
                            className="primary-button inline-block"
                        >
                            Request New Reset Link
                        </a>
                    </div>
                )}

                <div className="mt-6 text-center">
                    <a
                        href="/"
                        className="text-sm transition-colors poppins-font"
                        style={{color: '#71BA29'}}
                        onMouseEnter={(e) => e.target.style.color = '#8CD149'}
                        onMouseLeave={(e) => e.target.style.color = '#71BA29'}
                    >
                        Back to Login
                    </a>
                </div>
            </div>

            <style jsx>{`
                :root {
                    --color-primary: #71BA29;
                    --color-secondary: #E41A5F;
                    --color-yellow: #FFC90C;
                    --font-poppins: 'Poppins', sans-serif;
                    --font-roboto: 'Roboto', sans-serif;
                }

                .primary-button-full {
                    background: var(--color-primary);
                    color: white;
                    border: none;
                    font-family: var(--font-poppins), serif;
                    border-radius: 6px;
                    padding: 10px 20px;
                    font-weight: 500;
                    font-size: 14px;
                    letter-spacing: 1px;
                    text-align: center;
                    width: 100%;
                    min-width: 100px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .primary-button-full:hover:not(:disabled) {
                    color: black;
                    background: #8CD149;
                }

                .primary-button-full:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .primary-button {
                    background: var(--color-primary);
                    color: white;
                    border: none;
                    font-family: var(--font-poppins), serif;
                    border-radius: 6px;
                    padding: 10px 20px;
                    font-weight: 500;
                    font-size: 14px;
                    letter-spacing: 1px;
                    text-align: center;
                    width: fit-content;
                    min-width: 100px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-decoration: none;
                }

                .primary-button:hover {
                    color: black;
                    background: #8CD149;
                }

                .poppins-font {
                    font-family: var(--font-poppins), serif !important;
                }

                .roboto-font {
                    font-family: var(--font-roboto), serif !important;
                }

                input:focus {
                    outline: none;
                    ring: 2px solid var(--color-primary);
                }

                @media (max-width: 768px) {
                    .primary-button,
                    .primary-button-full {
                        font-size: 12px;
                    }
                }
            `}</style>
        </div>
    );
}