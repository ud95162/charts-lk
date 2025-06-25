"use client"
import React, {useEffect, useState} from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";
import TickerCarousel from "@/components/home/TickerCarousel";

function CreateAccount(props) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        companyName: '',
        address: '',
        city: '',
        country: 'Sri Lanka', // Default to Sri Lanka
        countryCode: 'LK',
        countryFlag: 'https://flagcdn.com/w40/lk.png',
        role: "user"
    });
    const [errors, setErrors] = useState({});
    const [countries, setCountries] = useState([]);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [countrySearchTerm, setCountrySearchTerm] = useState('');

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
                // Fallback to basic Sri Lanka entry
                setCountries([{
                    name: 'Sri Lanka',
                    code: 'LK',
                    flag: 'https://flagcdn.com/w40/lk.png'
                }]);
            }
        };

        fetchCountries();
    }, []);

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
            }catch (error) {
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


    const handleSubmit = () => {

        console.log("final form data : ", formData);
        // Reset previous errors
        setErrors({});

        // Validation object to track errors
        const newErrors = {};

        // Validate required fields (company name is optional)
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

        // If there are errors, set them and return
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            const firstErrorField = Object.keys(newErrors)[0];
            const errorElement = document.querySelector(`input[value="${formData[firstErrorField]}"]`);
            if (errorElement) {
                errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                errorElement.focus();
            }
            return;
        }

        try {
            console.log("final form data 1 : ", formData);

            // Save form data to session storage
            const dataToSave = {
                formData: formData,
                timestamp: new Date().toISOString(),
                step: 'payment'
            };

            console.log("final form data to save  : ", dataToSave);
            sessionStorage.setItem('userRegistrationData', JSON.stringify(dataToSave));

            // router.push('/payment');

        } catch (error) {
            console.error('Error saving data to session storage:', error);
            alert('An error occurred while processing your information. Please try again.');
        }
    };


    return (
        <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[32px]">
            {/* Fixed bottom ticker */}
            <div style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                zIndex: 1000,
            }}>
                <TickerCarousel />
            </div>

                <div className="poppins-font capitalize font-medium text-[13px] md:text-[24px] text-[var(--footer-bottom-background)] text-center">
                Create an Account
            </div>
            <hr className="mt-[12px] md:mt-[16px] text-[#C0C0C0]"/>

            <div className="mx-auto flex flex-col lg:flex-row xl:mx-[64px] lg:justify-around mt-[24px] lg:mt-[48px] mb-7 " >
                <div className='w-fit mx-auto lg:mx-0'>
                    <div>
                        <Image
                            src={"/logo.png"}
                            alt={"Charts.lk"}
                            width={194}
                            height={58}
                            className="min-w-[194px] min-h-[58px] block"
                        />
                    </div>
                    <div className="uppercase mt-[24px] lg:mt-[64px] poppins-font font-medium text-[14px] lg:text-[16px]">Pay to get access to all charts</div>
                    <div className="mt-1 lg:mt-[15px] text-[#AAAAAA] poppins-font text-[14px] lg:text-[16px]">You will be charged monthly</div>
                </div>

                <div className="mx-auto lg:mx-0 mt-[32px] lg:mt-0 w-full md:w-[345px]">
                    <label className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                        Name
                    </label>
                    <div className="flex flex-row gap-1 md:gap-[24px] mb-[16px]">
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

                    <label className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                        Phone number
                    </label>
                    <input
                        type="text"
                        placeholder="enter phone number"
                        value={formData.phoneNumber}
                        onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                        autoComplete="off"
                        className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font mb-[16px] ${
                            errors.phoneNumber ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                        }`}
                    />

                    <label className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                        Company name
                    </label>
                    <input
                        type="text"
                        placeholder="enter company name"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange('companyName', e.target.value)}
                        autoComplete="off"
                        className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font focus:ring-[var(--color-secondary)]"
                    />
                </div>

                <div className="mx-auto lg:mx-0 w-full md:w-[345px] mt-[24px] lg:mt-0">
                    <label className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                        Address
                    </label>
                    <input
                        type="text"
                        placeholder="enter address"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        autoComplete="off"
                        className={`w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-2 lato-font mb-[16px] ${
                            errors.address ? 'focus:ring-red-500 ring-2 ring-red-500' : 'focus:ring-[var(--color-secondary)]'
                        }`}
                    />

                    <label className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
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
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>

                            {showCountryDropdown && (
                                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-[6px] shadow-lg z-50 max-h-60 overflow-hidden">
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

                    <div
                        className="primary-button-full"
                        onClick={handleSubmit}
                    >
                        Proceed to Pay
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CreateAccount;