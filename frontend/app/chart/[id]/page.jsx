"use client"
import React, {use, useEffect, useRef, useState} from 'react';
import TickerCarousel from "@/components/home/TickerCarousel";
import Image from "next/image";
import Login from "@/components/popups/Login";
import Register from "@/components/popups/Register";
import {router} from "next/client";
import {useRouter} from "next/navigation";

function ChartPage({params}) {
    const {id} = use(params);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    const [chart, setChart] = useState();
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [cancelAt, setCancelAt] = useState(null);
    const router = useRouter();
    // State for popups
    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    const fetchChart = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${baseUrl}/api/charts/encrypted/${id}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                },
            });
            const data = await response.json();
            if (response.ok) {
                setChart(data);
            } else {
                console.error("Failed to fetch chart");
            }
        } catch (error) {
            console.error("Error fetching chart:", error);
        } finally {
            setLoading(false);
        }
    }

    const fetchUser = async () => {
        const response = await fetch(`${baseUrl}/api/users/${localStorage.getItem('userId')}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true',
            },
        });
        const json = await response.json();
        const data = json.user;
        if (response.ok) {
            setIsSubscribed(data.subscribed)
            setCancelAt(data.cancelAt || null);
            console.log("User data:", data);
        } else {
            console.error("Failed to fetch user");
        }
    }

    useEffect(() => {
        fetchChart();

        // Check authentication status
        const checkAuth = () => {
            const authToken = localStorage.getItem('authToken');
            if (authToken) {
                setIsAuthenticated(true);
                fetchUser();
            }
        };

        checkAuth();

        // Listen for auth state changes
        const handleAuthStateChange = (e) => {
            if (e.detail) {
                setIsAuthenticated(e.detail.isAuthenticated);
                if (e.detail.isAuthenticated) {
                    fetchUser(); // Refetch user data when logged in
                }
            } else {
                checkAuth();
            }
        };

        window.addEventListener('authStateChanged', handleAuthStateChange);

        return () => {
            window.removeEventListener('authStateChanged', handleAuthStateChange);
        };
    }, [])


    useEffect(() => {
        if (!isSubscribed || !cancelAt) return;

        const checkSubscriptionExpiry = () => {
            const renewTime = new Date(cancelAt).getTime();
            const now = Date.now();

            if (now >= renewTime) {
                window.location.reload();
            }
        };

        // Check immediately on mount
        checkSubscriptionExpiry();

        // Set up interval to check every minute
        const intervalId = setInterval(checkSubscriptionExpiry, 30000);

        return () => clearInterval(intervalId);
    }, [isSubscribed, cancelAt]);

    const formattedDate = chart ? new Date(chart.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }) : '';

    const decryptText = (encodedText) => {
        try {
            if (!encodedText) return "";

            // Decode Base64 encoded text
            const decodedText = Buffer.from(encodedText, 'base64').toString('utf-8');

            return decodedText;
        } catch (error) {
            console.error("Decryption error:", error);
            return "Unable to decrypt content";
        }
    };

    // Handle popup functions
    const handleLoginClick = () => {
        setShowRegister(false); // Close register if open
        setShowLogin(true);
    };

    const handleUpgradeSubscription = () => {
        setShowRegister(false);
        setShowLogin(false);
        router.push(`/profile/${localStorage.getItem('userId')}`);
    };

    const handleRegisterClick = () => {
        setShowLogin(false); // Close login if open
        setShowRegister(true);
    };

    const handleCloseModals = () => {
        setShowLogin(false);
        setShowRegister(false);
    };


    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);

    // Handler when image loads successfully
    const handleLoad = () => {
        setImageLoaded(true);
        setImageError(false);
    };

    // Handler if image fails to load
    const handleError = () => {
        setImageLoaded(false);
        setImageError(true);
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

    return (
        <div>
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

            {loading ? (
                    <div className="mx-[16px] md:mx-[70px] py-[85px]">
                        <div className="flex items-center justify-center">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    </div>
                ) :
                (<div className="mx-[16px] lg:mx-[70px] py-[18px] md:py-[85px]">
                        <div className="first-letter:uppercase lowercase poppins-font font-medium text-[13px] md:text-[24px]">
                            {chart.title}
                        </div>
                        <hr className="mt-[12px] md:mt-[16px] text-[#C0C0C0]"/>

                        <div className="mt-[12px] md:mt-[16px] flex flex-row justify-start items-end gap-[24px]">
                            <div
                                className="capitalize pl-4 poppins-font font-medium text-[12px] md:text-[16px] text-[var(--color-secondary)] break-words">
                                {chart.category}
                            </div>
                            <div
                                className="poppins-font font-medium text-[10px] md:text-[14px] text-[var(--footer-bottom-background)]">
                                {formattedDate}
                            </div>
                        </div>

                        <div className="mt-[24px] flex flex-col xl:flex-row justify-between gap-[24px] xl:gap-20">
                            <div className="relative w-full xl:min-w-[493px] xl:w-auto">
                                <Image
                                    src={chart.imageURL}
                                    alt={chart.title}
                                    width={493}
                                    height={300}
                                    className="hidden xl:block rounded-[8px] w-full max-w-[493px]"
                                    onLoadingComplete={handleLoad}
                                    onError={handleError}
                                />

                                    <Image
                                        src={chart.imageURL}
                                        alt={chart.title}
                                        layout="responsive"
                                        width={360}
                                        height={240}
                                        className="block xl:hidden rounded-[8px]"
                                        onLoadingComplete={handleLoad}
                                        onError={handleError}
                                    />

                                {!isSubscribed && imageLoaded && (
                                    <div
                                        className="absolute inset-0 bg-white/10 bg-opacity-60 backdrop-blur-sm rounded-[8px] z-10 pointer-events-none"
                                    />
                                )}
                            </div>

                            <div className="flex flex-col">
                                {/*<div*/}
                                {/*    className="lato-font font-regular text-[11px] md:text-[16px] break-words leading-[18px] md:leading-[26px] line-clamp-2 overflow-hidden"*/}
                                {/*>*/}
                                {/*    {chart.smallDescription}*/}
                                {/*</div>*/}

                                {isSubscribed ? (
                                    <div
                                        className="lato-font font-regular text-[11px] md:text-[16px] break-words leading-[18px] md:leading-[26px] mt-[16px] overflow-hidden"
                                        dangerouslySetInnerHTML={{__html: decryptText(chart.description)}}
                                    />
                                ) : (
                                    <div className="relative">
                                        <div
                                            className="lato-font font-regular text-[11px] md:text-[16px] mt-[16px] leading-[18px] md:leading-[26px]">
                                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                                            do
                                            eiusmod tempor incididunt ut labore et dolore magna aliqua.
                                            Ut enim
                                            ad minim veniam, quis nostrud exercitation ullamco laboris
                                            nisi ut
                                            aliquip ex ea commodo consequat. Duis aute irure dolor in
                                            reprehenderit
                                            in voluptate velit esse cillum dolore eu fugiat nulla
                                            pariatur.
                                            Excepteur sint occaecat cupidatat non proident, sunt in
                                            culpa qui
                                            officia deserunt mollit anim id est laborum.
                                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                                            do
                                            eiusmod tempor incididunt ut labore et dolore magna aliqua.
                                            Ut enim
                                            ad minim veniam, quis nostrud exercitation ullamco laboris
                                            nisi ut
                                            aliquip ex ea commodo consequat. Duis aute irure dolor in
                                            reprehenderit
                                            in voluptate velit esse cillum dolore eu fugiat nulla
                                            pariatur.
                                            Excepteur sint occaecat cupidatat non proident, sunt in
                                            culpa qui
                                            officia deserunt mollit anim id est laborum.
                                        </div>

                                        {/* Blurred overlay */}
                                        <div
                                            className="absolute inset-0 bg-white/10 bg-opacity-10 backdrop-blur-sm rounded-[4px] pointer-events-none"></div>
                                    </div>
                                )}

                                {!isSubscribed && (
                                    <div
                                        className="flex flex-row gap-[12px] md:gap-10 justify-between items-center mt-[28px]">
                                        <div
                                            className="poppins-font font-medium text-[11px] md:text-[18px] text-[var(--footer-bottom-background)] break-words">
                                            To read exclusive analytical charts be a member by
                                            subscribing
                                        </div>
                                        {isAuthenticated ? (
                                                <div
                                                    className="primary-button cursor-pointer"
                                                    onClick={handleUpgradeSubscription}
                                                >
                                                    Upgrade Your Subscription
                                                </div>
                                        ):
                                            (
                                                <div
                                                    className="primary-button cursor-pointer"
                                                    onClick={handleLoginClick}
                                                >
                                                    Login
                                                </div>
                                            )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            {/* Modal Overlay and Popups */}
            {(showLogin || showRegister) && (
                <div
                    className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50"
                    onClick={handleCloseModals}
                >
                    <div onClick={(e) => e.stopPropagation()}>
                        {showLogin && (
                            <Login onClose={handleCloseModals} registerOpen={handleRegisterClick}/>
                        )}
                        {showRegister && (
                            <Register onClose={handleCloseModals} loginOpen={handleLoginClick}/>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChartPage;