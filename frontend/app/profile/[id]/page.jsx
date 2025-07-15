"use client"
import React, {use, useEffect, useState} from 'react';
import Image from "next/image";
import TickerCarousel from "@/components/home/TickerCarousel";
import toast from "react-hot-toast";

function Profile({params}) {

    const resolvedParams = use(params);
    const userId = resolvedParams.id;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [subsPlans, setSubsPlans] = useState([]);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [subscriptionId, setSubscriptionId] = useState(null);

    const fetchUser = async () => {
        try {
            const response = await fetch(`${baseUrl}/api/users/${userId}`,
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
            const data = await response.json();
            if (response.ok) {
                const user = data.user;
                setUser(user);
                setSubscriptionId(user.subscriptionId);
            } else {
                console.error("Failed to fetch user");
                toast.error("Failed to fetch user details");
            }
        } catch (error) {
            console.error("Error fetching user:", error);
            toast.error("Error fetching user details");
        } finally {
            setLoading(false);
        }
    };

    const fetchSubsPlans = async () => {
        try {
            const response = await fetch(`${baseUrl}/api/subscription/active`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                },
            });
            const data = await response.json();
            setSubsPlans(data);
        } catch (error) {
            console.error('Error fetching plans:', error);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchUser();
            fetchSubsPlans();
        }
    }, [userId]);

    const handleCancelSubscription = async () => {
        if (isProcessing) return;

        setIsProcessing(true);
        if (!subscriptionId) {
            toast.error("No subscription ID provided.");
            setIsProcessing(false);
            return;
        }

        try {
            console.log("🔄 Starting subscription cancellation process...");
            console.log("📋 Subscription ID:", subscriptionId);
            console.log("👤 User ID:", userId);

            // First, cancel the subscription with payment gateway
            const response = await fetch(`${baseUrl}/api/subscription/cancel`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({subscription_id: subscriptionId}),
            });

            const result = await response.json();
            console.log("💳 Payment gateway response:", result);

            if (!response.ok) {
                throw new Error(result.error || "Failed to cancel subscription with payment gateway");
            }

            // If payment gateway cancellation is successful, update the database
            console.log("✅ Payment gateway cancellation successful, updating database...");

            const dbResponse = await fetch(`${baseUrl}/api/users/${userId}/cancel-subscription`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            console.log("🗄️ Database update response status:", dbResponse.status);

            if (!dbResponse.ok) {
                const dbResult = await dbResponse.json();
                console.error("❌ Database update failed:", dbResult);
                throw new Error(dbResult.error || "Failed to update subscription in database");
            }

            const dbResult = await dbResponse.json();
            console.log("✅ Database update successful:", dbResult);

            // Success - show success message and update UI
            toast.success("Subscription cancelled successfully!");
            setShowCancelModal(false);

            // Refresh user data to reflect changes
            await fetchUser();

        } catch (error) {
            console.error("❌ Error cancelling subscription:", error);
            toast.error(error.message || "Error cancelling subscription");
        } finally {
            setIsProcessing(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const handleSubmit = async () => {
        if (isProcessing) {
            console.log("Submission blocked: already processing.");
            return;
        }

        setIsProcessing(true);

        try {
            const response = await fetch(`${baseUrl}/api/subscription/create-again`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    firstName: user.firstname,
                    lastName: user.lastname,
                    phoneNumber: user.phoneNumber,
                    address: user.address,
                    city: user.city,
                    country: user.country,
                    email: user.email,
                    subscriptionPlan: {
                        plan: selectedPlan.plan,
                        amount: selectedPlan.amount,
                    },
                    id: user.id,
                })
            });


            const result = await response.json();

            if (result.success && result.paymentData) {
                console.log("Initiating PayHere popup...");

                window.payhere.onCompleted = async function (orderId) {
                    console.log("✅ Payment completed. OrderID:", orderId);
                    toast.success("Payment was successfully!");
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
                throw new Error(result.message || 'Failed to create subscription');
            }

        } catch (error) {
            console.error("💥 Error creating subscription:", error);
            setIsProcessing(false);
            alert(`Error: ${error.message}`);
        }
    };


    if (loading) {
        return (
            <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[85px]">
                <div className="flex justify-center items-center min-h-[50vh]">
                    <div
                        className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-secondary)]"></div>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[85px]">
                <div className="flex justify-center items-center min-h-[50vh]">
                    <div className="text-center">
                        <h2 className="text-xl font-semibold text-gray-800 mb-2 poppins-font">User
                            not found</h2>
                        <p className="text-gray-600 lato-font">The requested user profile could not
                            be loaded.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[85px]">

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
                    User Profile
                </div>
                <hr className="mt-[12px] md:mt-[16px] text-[#C0C0C0]"/>

                <div
                    className="mx-auto flex flex-col lg:flex-row xl:mx-[64px] lg:justify-around mt-[24px] lg:mt-[48px] mb-7">

                    {/* Left side - Logo and info */}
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
                            className="uppercase mt-[24px] lg:mt-[64px] poppins-font font-medium text-[14px] lg:text-[16px]">
                            User Profile Management
                        </div>
                        <div
                            className="mt-1 lg:mt-[15px] text-[#AAAAAA] poppins-font text-[14px] lg:text-[16px]">
                            View and manage your account
                        </div>
                    </div>

                    {/* Middle - User Details */}
                    <div className="mx-auto lg:mx-0 mt-[32px] lg:mt-0 w-full md:w-[345px]">
                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Name
                        </label>
                        <div className="flex flex-row gap-1 md:gap-[24px] mb-[16px]">
                            <div
                                className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font">
                                {user.firstname || 'N/A'}
                            </div>
                            <div
                                className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font">
                                {user.lastname || 'N/A'}
                            </div>
                        </div>

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Email
                        </label>
                        <div
                            className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font mb-[16px]">
                            {user.email || 'N/A'}
                        </div>

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Phone number
                        </label>
                        <div
                            className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font mb-[16px]">
                            {user.phoneNumber || 'N/A'}
                        </div>

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Company name
                        </label>
                        <div
                            className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font mb-[16px]">
                            {user.companyName || 'N/A'}
                        </div>

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            Address
                        </label>
                        <div
                            className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font mb-[16px]">
                            {user.address || 'N/A'}
                        </div>

                        <label
                            className="block text-[13px] font-regular text-black mb-[8px] poppins-font">
                            City & Country
                        </label>
                        <div className="flex flex-row gap-1 md:gap-[24px] mb-[32px]">
                            <div
                                className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font">
                                {user.city || 'N/A'}
                            </div>
                            <div
                                className="w-full px-[16px] py-[12px] bg-[#F2F8FF] border-0 rounded-[6px] text-[13px] text-gray-700 lato-font">
                                {user.country || 'N/A'}
                            </div>
                        </div>
                    </div>

                    {/* Right side - Subscription Management */}
                    <div className="mx-auto lg:mx-0 w-full md:w-[345px] mt-[24px] lg:mt-0">

                        <div
                            className="block text-[13px] font-regular text-black mb-[12px] poppins-font">
                            Current Subscription
                        </div>

                        {(user.subsPlan === 'weekly' && !user.subscribed) ? (
                                <div
                                    className="p-3 bg-orange-50 border border-orange-200 rounded-[6px] mb-[10px]">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-4 h-4 text-orange-500" fill="currentColor"
                                             viewBox="0 0 20 20">
                                            <path fillRule="evenodd"
                                                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                                  clipRule="evenodd"/>
                                        </svg>
                                        <span
                                            className="text-[13px] font-medium text-orange-700 poppins-font">
                                        Your free trial has ended
                                    </span>
                                    </div>
                                    <p className="text-[12px] text-orange-600 mt-1 poppins-font">
                                        Subscribe to continue enjoying our premium features
                                    </p>
                                </div>
                            ) :
                            (<>
                                <div className="p-4 bg-[#F2F8FF] rounded-[6px] mb-[10px]">
                                    {user.subscribed === 1 && (
                                        <div className="flex justify-between items-center mb-2">
                                    <span
                                        className="text-[13px] font-medium text-gray-700 poppins-font">Plan:</span>
                                            <span
                                                className={`px-2 py-1 rounded-full text-[11px] font-medium capitalize bg-[var(--color-secondary)] text-white`}>
                                                {user.subsPlan === 'weekly' ? 'Free' : user.subsPlan || 'No active plan'}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center mb-2">
                                        <span
                                            className="text-[13px] font-medium text-gray-700 poppins-font">Status:</span>
                                        <span
                                            className={`px-2 py-1 rounded-full text-[11px] font-medium ${
                                                user.subscribed
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}>
                                        {user.subscribed ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span
                                            className="text-[13px] font-medium text-gray-700 poppins-font">Member since:</span>
                                        <span
                                            className="text-[11px] text-gray-600 lato-font">{formatDate(user.createdAt)}</span>
                                    </div>
                                </div>

                                {(user.subsPlan === 'weekly' && user.subscribed) ? (
                                    <>
                                        <div
                                            className="block text-[13px] font-regular text-black mb-[12px] poppins-font">
                                            Choose Your Subscription Plan
                                        </div>
                                        <div className="flex flex-col gap-3 w-full mb-6">
                                            {subsPlans.map((planObj) => (
                                                <div
                                                    key={planObj.plan}
                                                    className={`relative p-3 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md group ${
                                                        selectedPlan === planObj
                                                            ? "border-[var(--color-secondary)] bg-gradient-to-br from-blue-50 to-indigo-50 shadow"
                                                            : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"
                                                    }`}
                                                    onClick={() => setSelectedPlan(planObj)}
                                                >
                                                    {/* Selection indicator */}
                                                    {selectedPlan === planObj && (
                                                        <div
                                                            className="absolute -top-2 -right-2 w-5 h-5 bg-[var(--color-secondary)] rounded-full flex items-center justify-center">
                                                            <svg className="w-3 h-3 text-white"
                                                                 fill="currentColor"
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
                                                    <div
                                                        className="flex items-center justify-between mb-2">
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

                                                    {/* Price display */}
                                                    <div className="text-center mb-2">
                                                        <div
                                                            className={`text-xl font-bold poppins-font ${
                                                                selectedPlan === planObj ? "text-[var(--color-secondary)]" : "text-gray-800"
                                                            }`}
                                                        >
                                                            Rs. {planObj.amount.toFixed(2)}
                                                        </div>
                                                        <div
                                                            className="text-[10px] text-gray-500 mt-0.5">
                                                            {planObj.plan === "monthly"
                                                                ? "per month"
                                                                : planObj.plan === "yearly"
                                                                    ? "per year"
                                                                    : "per quarter"}
                                                        </div>
                                                    </div>

                                                    {/* Selection status */}
                                                    {selectedPlan === planObj && (
                                                        <div className="text-center">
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
                                            className={`primary-button-full cursor-pointer ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            onClick={handleSubmit}
                                        >
                                            {isProcessing ? 'Processing...' : 'Subscribe'}
                                        </div>
                                    </>

                                ) : (
                                    <div className="flex flex-col gap-3 mb-[24px]">
                                        {user.cancelled === 0 && (
                                            <div
                                                className="poppins-font w-full bg-red-600 text-white py-[12px] px-[16px] rounded-[6px] text-center text-[14px] font-medium cursor-pointer hover:bg-red-700 transition-colors duration-200"
                                                onClick={() => setShowCancelModal(true)}
                                            >
                                                Cancel Subscription
                                            </div>
                                        )}
                                    </div>
                                )}

                            </>)}
                        {/* Action Buttons */}


                        {user.subscribed === 0 && (
                            <>
                                <div
                                    className="block text-[13px] font-regular text-black mb-[12px] poppins-font">
                                    Choose Your Subscription Plan
                                </div>
                                <div className="flex flex-col gap-3 w-full mb-6">
                                    {subsPlans.map((planObj) => (
                                        <div
                                            key={planObj.plan}
                                            className={`relative p-3 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md group ${
                                                selectedPlan === planObj
                                                    ? "border-[var(--color-secondary)] bg-gradient-to-br from-blue-50 to-indigo-50 shadow"
                                                    : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"
                                            }`}
                                            onClick={() => setSelectedPlan(planObj)}
                                        >
                                            {/* Selection indicator */}
                                            {selectedPlan === planObj && (
                                                <div
                                                    className="absolute -top-2 -right-2 w-5 h-5 bg-[var(--color-secondary)] rounded-full flex items-center justify-center">
                                                    <svg className="w-3 h-3 text-white"
                                                         fill="currentColor"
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
                                            <div className="flex items-center justify-between mb-2">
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

                                            {/* Price display */}
                                            <div className="text-center mb-2">
                                                <div
                                                    className={`text-xl font-bold poppins-font ${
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
                                                            : "per quarter"}
                                                </div>
                                            </div>

                                            {/* Selection status */}
                                            {selectedPlan === planObj && (
                                                <div className="text-center">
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
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Cancel Confirmation Modal */}
            {showCancelModal && (
                <div
                    className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[6px] max-w-md w-full">
                        <div className="p-6">
                            <div className="flex items-center mb-4">
                                <div
                                    className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
                                    <svg className="w-6 h-6 text-red-600" fill="none"
                                         stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round"
                                              strokeWidth={2}
                                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                                    </svg>
                                </div>
                                <h3 className="text-[16px] font-medium text-black poppins-font">Cancel
                                    Subscription</h3>
                            </div>

                            <p className="text-gray-600 mb-6 text-[13px] lato-font">
                                Are you sure you want to cancel your subscription? You will lose
                                access to all premium features immediately.
                            </p>

                            <div className="flex justify-end gap-3">
                                <div
                                    className="px-4 py-2 border border-gray-300 rounded-[6px] text-gray-700 hover:bg-gray-50 transition-colors duration-200 cursor-pointer text-[13px] font-medium"
                                    onClick={() => setShowCancelModal(false)}
                                >
                                    Keep Subscription
                                </div>
                                <div
                                    className={`px-4 py-2 rounded-[6px] font-medium transition-colors duration-200 cursor-pointer text-[13px] ${
                                        isProcessing
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-red-600 text-white hover:bg-red-700'
                                    }`}
                                    onClick={handleCancelSubscription}
                                >
                                    {isProcessing ? 'Cancelling...' : 'Cancel Subscription'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Profile;