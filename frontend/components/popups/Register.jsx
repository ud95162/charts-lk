import React, {useState} from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";

function Register({onClose, loginOpen}) {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        role:"user"
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Handle input changes
    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    // Validate form fields
    const validateForm = () => {
        const newErrors = {};

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        // Password validation
        if (!formData.password.trim()) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters long';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
            newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/users/email-validate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email }),
            });

            if (response.ok) {
                const { exists } = await response.json();

                if (exists) {
                    setErrors({ general: 'Email already exists. Please try another email.' });
                    setIsLoading(false);
                    return;
                }
            }

            sessionStorage.setItem('registrationData', JSON.stringify({formData}));

            router.push('/create-account');
            onClose();
        } catch (error) {
            console.error('Registration failed:', error);
            setErrors({ general: 'Registration failed. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-[8px] shadow-xl w-[360px] md:w-[400px]">
            <div className="flex flex-row justify-between items-center pl-[10px] pb-[12px]">
                <Image
                    src={'/logo.png'}
                    alt={'Charts.lk'}
                    width={97}
                    height={29}
                    className={"pt-[10px]"}
                />

                <button
                    onClick={onClose}
                    className="w-[32px] h-[32px] flex items-center justify-center cursor-pointer p-[4px] pr-0"
                >
                    <Image
                        src={'/close.png'}
                        alt={'close'}
                        width={17}
                        height={17}
                    />
                </button>
            </div>

            <div className="px-[10px] mt-[24px]">
                <div
                    className="flex justify-center mb-[24px] poppins-font capitalize font-medium text-[24px] text-[var(--footer-bottom-background)]">
                    Register
                </div>

                {/* General Error Message */}
                {errors.general && (
                    <div className="mb-[16px] p-[12px] bg-red-50 border border-red-200 rounded-[6px] text-red-600 text-[13px] lato-font">
                        {errors.general}
                    </div>
                )}

                {/* Email Field */}
                <div className="mb-[24px]">
                    <label
                        className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                        Email
                    </label>
                    <input
                        type="email"
                        placeholder="enter email address"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        autoComplete="off"
                        className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font ${
                            errors.email ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                        }`}
                    />
                    {errors.email && (
                        <p className="mt-[4px] text-[12px] text-red-600 lato-font">
                            {errors.email}
                        </p>
                    )}
                </div>

                {/* Password Field */}
                <div className="mb-[24px]">
                    <label
                        className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                        Password
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="enter password"
                            value={formData.password}
                            onChange={(e) => handleInputChange('password', e.target.value)}
                            autoComplete="new-password"
                            className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 pr-[48px] lato-font ${
                                errors.password ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                            }`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-[16px] top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                {showPassword ? (
                                    <>
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                        <circle cx="12" cy="12" r="3"/>
                                    </>
                                ) : (
                                    <>
                                        <path
                                            d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                                        <line x1="1" y1="1" x2="23" y2="23"/>
                                    </>
                                )}
                            </svg>
                        </button>
                    </div>
                    {errors.password && (
                        <p className="mt-[4px] text-[12px] text-red-600 lato-font">
                            {errors.password}
                        </p>
                    )}
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className={`primary-button-full ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {isLoading ? 'Creating Account...' : 'Continue'}
                </button>

                <div className="lato-font font-regular text-[13px] text-center mt-[16px]">
                    Already Registered?
                    <span
                        className="text-[var(--color-secondary)] cursor-pointer"
                        onClick={loginOpen}
                    > Login</span>
                </div>

                <div
                    className="lato-font font-regular text-[11px] text-center mt-[16px] text-[#7D7D7D]">
                    By continuing, you agree to Charts.lk's<br/>
                    <span className="text-black cursor-pointer">Terms of Service</span> and
                    acknowledge that you've read our <span className="text-black cursor-pointer">Privacy Policy</span>
                </div>

            </div>
        </div>
    );
}

export default Register;