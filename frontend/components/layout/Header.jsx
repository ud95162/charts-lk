"use client";
import React, { useState, useEffect } from 'react';
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Login from "@/components/popups/Login";
import Register from "@/components/popups/Register";

function Header() {
    const pathName = usePathname();
    const router = useRouter();

    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);

    // Check authentication status on component mount and when localStorage changes
    useEffect(() => {
        const checkAuth = () => {
            try {
                const authToken = localStorage.getItem('authToken');
                const username = localStorage.getItem('username');

                if (authToken && username) {
                    setIsAuthenticated(true);
                    setUser(username);
                } else {
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch (error) {
                console.error('Error parsing user data:', error);
                setIsAuthenticated(false);
                setUser(null);
            }
        };

        checkAuth();

        // Listen for storage changes (in case user logs in/out in another tab)
        const handleStorageChange = (e) => {
            if (e.key === 'authToken' || e.key === 'username') {
                checkAuth();
            }
        };

        // Listen for custom auth state changes (same tab login/logout)
        const handleAuthStateChange = (e) => {
            if (e.detail) {
                setIsAuthenticated(e.detail.isAuthenticated);
                setUser(e.detail.username || null);
            } else {
                checkAuth();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('authStateChanged', handleAuthStateChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('authStateChanged', handleAuthStateChange);
        };
    }, []);

    const HeaderNav = ({ text, path, isCurrent }) => {
        return (
            <Link
                href={path}
                className={`poppins-font font-medium text-[16px] text-center ${isCurrent ? "text-[var(--color-secondary)]" : "text-white"}`}
            >
                {text}
            </Link>
        );
    };

    const handleLoginClick = () => {
        setShowRegister(false); // Close register if open
        setShowLogin(true);
    };

    const handleRegisterClick = () => {
        setShowLogin(false); // Close login if open
        setShowRegister(true);
    };

    const handleCloseModals = () => {
        setShowLogin(false);
        setShowRegister(false);
    };

    const handleLogout = () => {
        try {
            // Clear authentication data
            localStorage.removeItem('authToken');
            localStorage.removeItem('username');

            // Update state
            setIsAuthenticated(false);
            setUser(null);

            // Dispatch custom event for logout
            window.dispatchEvent(new CustomEvent('authStateChanged', {
                detail: { isAuthenticated: false, username: null }
            }));

            // Redirect to home page
            router.push('/');
        } catch (error) {
            console.error('Error during logout:', error);
        }
    };

    return (
        <>
            {/* Main Header */}
            <div className="bg-[url('/Hero.svg')] bg-no-repeat bg-cover h-[150px] w-full fixed top-0 z-20">
                <div className="flex flex-row justify-between items-center mx-[45px] py-[48px]">
                    <div onClick={() => router.push("/")} className="cursor-pointer">
                        <Image
                            src="/logo-dark.png"
                            alt="Charts.lk"
                            width={132}
                            height={42}
                        />
                    </div>
                    <div className="flex flex-row items-center gap-[54px]">
                        <HeaderNav text="Home" path="/" isCurrent={pathName === "/"} />
                        <HeaderNav text="About" path="/about" isCurrent={pathName === "/about"} />
                        <HeaderNav text="Research" path="/research" isCurrent={pathName === "/research"} />
                        <HeaderNav text="Contact" path="/contact" isCurrent={pathName === "/contact"} />
                    </div>

                    {/* Conditional rendering based on authentication */}
                    <div className="flex flex-row items-center gap-[48px]">
                        {isAuthenticated ? (
                            <>
                                {/* User greeting */}
                                <div className="text-[14px] text-white poppins-font font-medium capitalize">
                                    @{user}
                                </div>

                                {/* Logout button */}
                                <div
                                    className="text-[14px] text-white poppins-font font-medium border-1 border-white px-[20px] py-[10px] rounded-[6px] min-w-[100px] text-center cursor-pointer hover:bg-red-500 hover:border-red-500 transition-all duration-300 flex items-center justify-center gap-2"
                                    onClick={handleLogout}
                                    title="Logout"
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                                        <polyline points="16,17 21,12 16,7"/>
                                        <line x1="21" y1="12" x2="9" y2="12"/>
                                    </svg>
                                    Logout
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Login and Register buttons for non-authenticated users */}
                                <div
                                    className="text-[14px] text-white poppins-font font-medium border-1 border-white px-[20px] py-[10px] rounded-[6px] min-w-[100px] text-center cursor-pointer hover:bg-[var(--color-tertiary)] transition-all duration-500"
                                    onClick={handleLoginClick}
                                >
                                    Login
                                </div>
                                <div
                                    className="primary-button cursor-pointer"
                                    onClick={handleRegisterClick}
                                >
                                    Register
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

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
        </>
    );
}

export default Header;