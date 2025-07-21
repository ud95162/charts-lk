"use client"
import React, {useEffect, useState} from 'react';
import Image from "next/image";
import TickerCarousel from "@/components/home/TickerCarousel";
import toast from "react-hot-toast";

function CreateAccount(props) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        companyName: '',
        address: '',
        city: '',
        country: 'Sri Lanka',
        countryCode: 'LK',
        countryFlag: 'https://flagcdn.com/w40/lk.png',
        role: "user"
    });
    const [errors, setErrors] = useState({});
    const [countries, setCountries] = useState([]);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [countrySearchTerm, setCountrySearchTerm] = useState('');
    const [subsPlans, setSubPlans] = useState([]);
    const [selectedPlan, setSelectedPlan] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;


    // Fetch countries from REST Countries API
    useEffect(() => {
        const fetchCountries = async () => {
            try {
                const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,flag');
                const data = await response.json();

                const formattedCountries = data
                    .map(country => ({
                        name: country.name.common,
                        code: country.cca2,
                        flag: `https://flagcdn.com/w40/${country.cca2.toLowerCase()}.png`
                    }))
                    .sort((a, b) => a.name.localeCompare(b.name));

                setCountries(formattedCountries);
            } catch (error) {
                console.error('Error fetching countries:', error);
                setCountries([{
                    name: 'Sri Lanka',
                    code: 'LK',
                    flag: 'https://flagcdn.com/w40/lk.png'
                }]);
            }
        };

        fetchCountries();
        fetchSubPlans();
    }, []);

    const fetchSubPlans = async () => {
        try {
            const response = await fetch(`${baseUrl}/api/subscription/active`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                },
            });
            const data = await response.json();
            console.log(data);
            setSubPlans(data);
        } catch (error) {
            console.error('Error fetching plans:', error);
        }
    }

    useEffect(() => {
        const registrationData = sessionStorage.getItem('registrationData');
        if (registrationData) {
            try {
                const parsedData = JSON.parse(registrationData);
                console.log(parsedData);
                console.log(parsedData.formData);
                setFormData(prev => ({
                    ...prev,
                    ...parsedData.formData
                }));
                sessionStorage.removeItem('registrationData');
            } catch (error) {
                console.error('Error parsing registration data:', error);
            }
        }
    }, []);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    const handleCountrySelect = (country) => {
        setFormData(prev => ({
            ...prev,
            country: country.name,
            countryCode: country.code,
            countryFlag: country.flag
        }));
        setShowCountryDropdown(false);
        setCountrySearchTerm('');
    };

    const filteredCountries = countries.filter(country =>
        country.name.toLowerCase().includes(countrySearchTerm.toLowerCase())
    );

    const handleSubmit = async () => {
        if (isProcessing) {
            console.log("Submission blocked: already processing.");
            return;
        }

        setIsProcessing(true);
        console.log("Initial formData:", formData);

        try {
            setErrors({});
            const newErrors = {};

            // Validate fields (keep your existing validation)
            if (!formData.firstName.trim()) {
                newErrors.firstName = 'First name is required';
            }
            if (!formData.lastName.trim()) {
                newErrors.lastName = 'Last name is required';
            }
            if (!formData.phoneNumber.trim()) {
                newErrors.phoneNumber = 'Phone number is required';
            } else {
                const phoneRegex = /^[\+]?[0-9\s\-\(\)]{7,}$/;
                if (!phoneRegex.test(formData.phoneNumber.trim())) {
                    newErrors.phoneNumber = 'Please enter a valid phone number';
                }
            }
            if (!formData.address.trim()) {
                newErrors.address = 'Address is required';
            }
            if (!formData.city.trim()) {
                newErrors.city = 'City is required';
            }
            if (!formData.country.trim()) {
                newErrors.country = 'Country is required';
            }
            if (!selectedPlan) {
                console.log("Validation failed: No subscription plan selected.");
                newErrors.plan = 'Please select a subscription plan';
                alert('Please select a subscription plan');
                setIsProcessing(false);
                return;
            }

            if (Object.keys(newErrors).length > 0) {
                console.log("Validation errors found:", newErrors);
                setErrors(newErrors);
                const firstErrorField = Object.keys(newErrors)[0];
                const errorElement = document.querySelector(`input[value="${formData[firstErrorField]}"]`);
                if (errorElement) {
                    errorElement.scrollIntoView({behavior: 'smooth', block: 'center'});
                    errorElement.focus();
                }
                setIsProcessing(false);
                return;
            }

            const checkRes = await fetch(`${baseUrl}/api/users/validate-phone`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber: formData.phoneNumber.trim() })
            });

            const checkResult = await checkRes.json();

            if (!checkResult.success) {
                setErrors({ phoneNumber: checkResult.message });
                alert(checkResult.message);
                setIsProcessing(false);
                return;
            }

            console.log("Creating subscription via backend API...");

            const finalFormData = {
                ...formData,
                subscriptionPlan: selectedPlan,
            };

            const response = await fetch(`${baseUrl}/api/subscription/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(finalFormData)
            });

            const result = await response.json();

            if (result.success && result.paymentData) {
                console.log("Initiating PayHere popup...");

                window.payhere.onCompleted = async function (orderId) {
                    console.log("✅ Payment completed. OrderID:", orderId);
                    toast.success("Payment was successfully!");
                    sessionStorage.setItem('showLoginAfterPayment', 'true');
                    window.location.href = `/`;
                };

                window.payhere.onDismissed = function () {
                    console.log("❌ Payment dismissed");
                    setIsProcessing(false);
                    alert("Payment was cancelled");
                };

                window.payhere.onError = function (error) {
                    console.log("💥 Payment error:", error);
                    setIsProcessing(false);
                    alert("Payment failed: " + error);
                };

                if (window.payhere) {
                    window.payhere.startPayment(result.paymentData);
                } else {
                    throw new Error('PayHere SDK not loaded');
                }

            } else {
                if(result.message === "User registered with free plan successfully."){
                    console.log("User registered with free plan successfully.");
                    toast.success("User registered with free plan successfully.");
                    window.location.href = `/`;
                    return;
                }
                throw new Error(result.message || 'Failed to create subscription');
            }

        } catch (error) {
            console.error("💥 Error creating subscription:", error);
            setIsProcessing(false);
            alert(`Error: ${error.message}`);
        }
    };

    return (
        <>
            <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[32px]">

                {/* Fixed bottom ticker */}
                <div style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    zIndex: 1000,
                }}>
                    <TickerCarousel/>
                </div>

                <div
                    className="poppins-font capitalize font-medium text-[13px] md:text-[24px] text-[var(--footer-bottom-background)] text-center">
                    Create an Account
                </div>
                <hr className="mt-[12px] md:mt-[16px] text-[#C0C0C0]"/>

                <div
                    className="mx-auto flex flex-col lg:flex-row xl:mx-[64px] lg:justify-around mt-[24px] lg:mt-[48px] mb-7 ">
                    <div className='w-fit mx-auto lg:mx-0 my-auto'>
                        <div>
                            <Image
                                src={"/logo.png"}
                                alt={"Charts.lk"}
                                width={194}
                                height={58}
                                className="min-w-[194px] min-h-[58px] block"
                            />
                        </div>
                        <div
                            className="uppercase mt-[24px] lg:mt-[64px] poppins-font font-medium text-[14px] lg:text-[16px]">Pay
                            to get access to all charts
                        </div>
                        <div
                            className="mt-1 lg:mt-[15px] text-[#AAAAAA] poppins-font text-[14px] lg:text-[16px]">You
                            will be charged monthly
                        </div>
                    </div>

                    <div className="mx-auto lg:mx-0 mt-[32px] lg:mt-0 w-full md:w-[345px]">
                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Name
                        </label>
                        <div className="flex flex-row gap-1 md:gap-[24px] mb-[24px]">
                            <input
                                type="text"
                                placeholder="enter first name"
                                value={formData.firstName}
                                onChange={(e) => handleInputChange('firstName', e.target.value)}
                                autoComplete="off"
                                className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font ${
                                    errors.firstName ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                                }`}
                            />
                            <input
                                type="text"
                                placeholder="enter last name"
                                value={formData.lastName}
                                onChange={(e) => handleInputChange('lastName', e.target.value)}
                                autoComplete="off"
                                className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font ${
                                    errors.lastName ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                                }`}
                            />
                        </div>

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Phone number
                        </label>
                        <input
                            type="text"
                            placeholder="enter phone number"
                            value={formData.phoneNumber}
                            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                            autoComplete="off"
                            className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font mb-[24px] ${
                                errors.phoneNumber ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                            }`}
                        />

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Company name
                        </label>
                        <input
                            type="text"
                            placeholder="enter company name"
                            value={formData.companyName}
                            onChange={(e) => handleInputChange('companyName', e.target.value)}
                            autoComplete="off"
                            className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font focus:ring-[var(--color-secondary)] mb-[24px]"
                        />

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Address
                        </label>
                        <input
                            type="text"
                            placeholder="enter address"
                            value={formData.address}
                            onChange={(e) => handleInputChange('address', e.target.value)}
                            autoComplete="off"
                            className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font mb-[24px] ${
                                errors.address ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                            }`}
                        />

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            City & Country
                        </label>
                        <div className="flex flex-row gap-1 md:gap-[24px] mb-[32px]">
                            <input
                                type="text"
                                placeholder="enter city"
                                value={formData.city}
                                onChange={(e) => handleInputChange('city', e.target.value)}
                                autoComplete="off"
                                className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font ${
                                    errors.city ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                                }`}
                            />

                            {/* Country Dropdown */}
                            <div className="relative w-full">
                                <div
                                    onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                                    className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 focus:outline-none focus:ring-2 lato-font cursor-pointer flex items-center gap-2 ${
                                        errors.country ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                                    }`}
                                >
                                    <img
                                        src={formData.countryFlag}
                                        alt={formData.country}
                                        className="w-6 h-4 object-cover rounded-sm"
                                    />
                                    <span className="flex-1">{formData.country}</span>
                                    <svg
                                        className={`w-4 h-4 transition-transform ${showCountryDropdown ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round"
                                              strokeWidth={2} d="M19 9l-7 7-7-7"/>
                                    </svg>
                                </div>

                                {showCountryDropdown && (
                                    <div
                                        className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-[6px] shadow-lg z-50 max-h-60 overflow-hidden">
                                        <div className="p-2 border-b border-gray-200">
                                            <input
                                                type="text"
                                                placeholder="Search countries..."
                                                value={countrySearchTerm}
                                                onChange={(e) => setCountrySearchTerm(e.target.value)}
                                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                autoFocus
                                            />
                                        </div>
                                        <div className="overflow-y-auto max-h-48">
                                            {filteredCountries.map((country) => (
                                                <div
                                                    key={country.code}
                                                    onClick={() => handleCountrySelect(country)}
                                                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                >
                                                    <img
                                                        src={country.flag}
                                                        alt={country.name}
                                                        className="w-6 h-4 object-cover rounded-sm"
                                                    />
                                                    <span>{country.name}</span>
                                                </div>
                                            ))}
                                            {filteredCountries.length === 0 && (
                                                <div className="px-4 py-2 text-sm text-gray-500">
                                                    No countries found
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mx-auto lg:mx-0 w-full md:w-[345px] mt-[24px] lg:mt-0">

                        <div
                            className="block text-[13px] font-regular text-black mb-[12px] poppins-font">
                            Choose Your Subscription Plan
                        </div>
                        <div className="flex flex-col gap-2 w-full mb-4">
                            {/* Free plan */}
                            <div
                                className={`relative p-2 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg group ${
                                    selectedPlan === null || selectedPlan?.plan === "free"
                                        ? "border-green-400 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 shadow-lg"
                                        : "border-green-300 bg-gradient-to-br from-green-25 to-emerald-25 hover:border-green-400 hover:shadow-md"
                                }`}
                                onClick={() => setSelectedPlan({plan: "free", amount: 0})}
                            >
                                {/* Free badge */}
                                <div
                                    className="absolute -top-2 left-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
                                    ⚡ FREE TRIAL
                                </div>

                                {/* Checkmark */}
                                {(selectedPlan === null || selectedPlan?.plan === "free") && (
                                    <div
                                        className="absolute -top-2 -right-2 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                        <svg className="w-3 h-3 text-white" fill="currentColor"
                                             viewBox="0 0 20 20">
                                            <path
                                                fillRule="evenodd"
                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </div>
                                )}

                                {/* Plan header */}
                                <div className="flex items-center justify-between mb-0.5 mt-1">
                                    <div
                                        className={`text-xs font-semibold capitalize px-2 py-0.5 rounded-full ${
                                            selectedPlan === null || selectedPlan?.plan === "free"
                                                ? "bg-green-500 text-white"
                                                : "bg-green-100 text-green-700 group-hover:bg-green-200"
                                        }`}
                                    >
                                        🎉 Free
                                    </div>
                                    <div
                                        className={`text-[10px] uppercase tracking-wide font-medium ${
                                            selectedPlan === null || selectedPlan?.plan === "free" ? "text-green-600" : "text-green-500"
                                        }`}
                                    >
                                        Trial
                                    </div>
                                </div>

                                {/* Price */}
                                <div className="text-center mb-1">
                                    <div
                                        className={`text-base font-bold poppins-font ${
                                            selectedPlan === null || selectedPlan?.plan === "free" ? "text-green-600" : "text-green-700"
                                        }`}
                                    >
                                        Rs. 0.00
                                    </div>
                                    <div
                                        className="text-[10px] text-green-600 mt-0.5 font-medium">for
                                        7 days
                                    </div>
                                    <div className="text-[9px] text-green-500 mt-0.5">No credit card
                                        required
                                    </div>
                                </div>

                                {/* Selected label */}
                                {(selectedPlan === null || selectedPlan?.plan === "free") && (
                                    <div className="text-center mt-0.5">
                                        <span
                                            className="text-[10px] font-medium text-white bg-green-500 px-2 py-0.5 rounded-full shadow-sm">
                                          ✓ Selected
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Paid plans */}
                            {subsPlans.map((planObj) => (
                                <div
                                    key={planObj.plan}
                                    className={`relative p-2 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md group ${
                                        selectedPlan === planObj
                                            ? "border-[var(--color-secondary)] bg-gradient-to-br from-blue-50 to-indigo-50 shadow"
                                            : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"
                                    }`}
                                    onClick={() => setSelectedPlan(planObj)}
                                >
                                    {/* Checkmark */}
                                    {selectedPlan === planObj && (
                                        <div
                                            className="absolute -top-2 -right-2 w-5 h-5 bg-[var(--color-secondary)] rounded-full flex items-center justify-center">
                                            <svg className="w-3 h-3 text-white" fill="currentColor"
                                                 viewBox="0 0 20 20">
                                                <path
                                                    fillRule="evenodd"
                                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        </div>
                                    )}

                                    {/* Plan header */}
                                    <div className="flex items-center justify-between mb-1">
                                        <div
                                            className={`text-xs font-semibold capitalize px-2 py-0.5 rounded-full ${
                                                selectedPlan === planObj
                                                    ? "bg-[var(--color-secondary)] text-white"
                                                    : "bg-gray-100 text-gray-700 group-hover:bg-blue-100 group-hover:text-blue-700"
                                            }`}
                                        >
                                            {planObj.plan}
                                        </div>
                                        <div
                                            className={`text-[10px] uppercase tracking-wide font-medium ${
                                                selectedPlan === planObj ? "text-blue-600" : "text-gray-500"
                                            }`}
                                        >
                                            Plan
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <div className="text-center mb-1">
                                        <div
                                            className={`text-base font-bold poppins-font ${
                                                selectedPlan === planObj ? "text-[var(--color-secondary)]" : "text-gray-800"
                                            }`}
                                        >
                                            Rs. {planObj.amount.toFixed(2)}
                                        </div>
                                        <div className="text-[10px] text-gray-500 mt-0.5">
                                            {planObj.plan === "monthly"
                                                ? "per month"
                                                : planObj.plan === "yearly"
                                                    ? "per year"
                                                    : planObj.plan === "quarterly"
                                                        ? "per quarter"
                                                        : "per week"}
                                        </div>
                                    </div>

                                    {/* Selected label */}
                                    {selectedPlan === planObj && (
                                        <div className="text-center mt-0.5">
          <span
              className="text-[10px] font-medium text-[var(--color-secondary)] bg-blue-100 px-2 py-0.5 rounded-full">
            ✓ Selected
          </span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        <div
                            className={`primary-button-full ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={handleSubmit}
                        >
                            {isProcessing ? 'Processing...' : 'Subscribe'}
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}

export default CreateAccount;