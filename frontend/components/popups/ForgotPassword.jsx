import React, {useState} from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";
import toast from "react-hot-toast";

function ForgotPassword({onClose}) {
    const [formData, setFormData] = useState({
        email: '',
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

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async () => {
        if (!validateForm()) return;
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
                    // Call API to send reset email
                    const sendEmailResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/users/send-reset-email`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: formData.email }),
                    });

                    if (sendEmailResponse.ok) {
                        toast.success('Reset password email sent! Check your inbox.');
                        onClose(); // Close the popup
                    } else {
                        const errorData = await sendEmailResponse.json();
                        setErrors({ general: errorData.error || 'Failed to send reset email.' });
                    }
                } else {
                    setErrors({ general: 'Invalid email. Please try again.' });
                }
            } else {
                setErrors({ general: 'Server error. Please try later.' });
            }
        } catch (error) {
            console.error(error);
            setErrors({ general: 'Network error. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    // Handle clicking outside the popup to close it
    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50"
            onClick={handleBackdropClick}
        >
            <div className="bg-white p-6 rounded-[8px] shadow-xl w-[360px] md:w-[400px] max-h-[90vh] overflow-y-auto">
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
                        Reset Password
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
                            autoComplete="email"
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

                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className={`primary-button-full ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>

                    <div
                        className="lato-font font-regular text-[11px] text-center mt-[16px] text-[#7D7D7D]">
                        By continuing, you agree to Charts.lk's<br/>
                        <span className="text-black cursor-pointer">Terms of Service</span> and
                        acknowledge that you've read our <span className="text-black cursor-pointer">Privacy Policy</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;