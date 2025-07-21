"use client";
import React, { useState, useEffect } from 'react';
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Login from "@/components/popups/Login";
import Register from "@/components/popups/Register";
import SearchBar from "@/components/home/SearchBar";
import CategoryNavBar from "@/components/home/CategoryNavBar";

function Header() {
    const pathName = usePathname();
    const router = useRouter();

    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [userId, setUserId] = useState(null);

    // Check authentication status on component mount and when localStorage changes
    useEffect(() => {
        const checkAuth = () => {
            try {
                const authToken = localStorage.getItem('authToken');
                const username = localStorage.getItem('username');
                const userId = localStorage.getItem('userId');
                console.log("user id from local storage:", userId);

                if (authToken && username) {
                    setIsAuthenticated(true);
                    setUser(username);
                    setUserId(userId);
                } else {
                    setIsAuthenticated(false);
                    setUser(null);
                    setUserId(null);
                }
            } catch (error) {
                console.error('Error parsing user data:', error);
                setIsAuthenticated(false);
                setUser(null);
                setUserId(null);
            }
        };

        checkAuth();

        // Listen for storage changes (in case user logs in/out in another tab)
        const handleStorageChange = (e) => {
            if (e.key === 'authToken' || e.key === 'username' || e.key === 'userId') {
                checkAuth();
            }
        };

        // Listen for custom auth state changes (same tab login/logout)
        const handleAuthStateChange = (e) => {
            if (e.detail) {
                setIsAuthenticated(e.detail.isAuthenticated);
                setUser(e.detail.username || null);
                setUserId(e.detail.userId || null);
                setUserId(e.detail.userId || null);  // Add this line
            } else {
                checkAuth();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('authStateChanged', handleAuthStateChange);

        const shouldShowLogin = sessionStorage.getItem('showLoginAfterPayment');
        if (shouldShowLogin === 'true') {
            setShowLogin(true);

            sessionStorage.removeItem('showLoginAfterPayment');
        }

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('authStateChanged', handleAuthStateChange);
        };
    }, []);

    const HeaderNav = ({text, path, isCurrent, onClick}) => {
        return (
            <Link
                href={path}
                className={`poppins-font font-medium text-[16px] md:text-center ${isCurrent ? "text-[var(--color-secondary)]" : "text-white"} hover:text-[var(--color-secondary)] transition-colors duration-300`}
                onClick={onClick}
            >
                {text}
            </Link>
        );
    };

    const handleLoginClick = () => {
        setShowRegister(false);
        setShowLogin(true);
        setIsMobileMenuOpen(false);
    };

    const handleRegisterClick = () => {
        setShowLogin(false);
        setShowRegister(true);
        setIsMobileMenuOpen(false);
    };

    const handleCloseModals = () => {
        setShowLogin(false);
        setShowRegister(false);
    };

    const handleLogout = () => {
        try {
            localStorage.removeItem('authToken');
            localStorage.removeItem('username');
            localStorage.removeItem('userId');

            setIsAuthenticated(false);
            setUser(null);
            setUserId(null);

            window.dispatchEvent(new CustomEvent('authStateChanged', {
                detail: {
                    isAuthenticated: false,
                    username: null,
                    userId: null
                }
            }));

            router.push('/');
            setIsMobileMenuOpen(false);
        } catch (error) {
            console.error('Error during logout:', error);
        }
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <>
            {/* Main Header */}
            <div className="md:bg-[#031422] h-fit w-full fixed top-0 z-20">
                {/* Desktop Header */}
                <div
                    className="hidden md:flex flex-row justify-between items-center md:mx-[15px] lg:mx-[45px] py-[30px]">
                    <div onClick={() => router.push("/")} className="cursor-pointer">
                        <Image
                            src="/logo-dark.png"
                            alt="Charts.lk"
                            width={132}
                            height={42}
                        />
                    </div>
                    <div className="flex flex-row items-center gap-[24px] lg:gap-[54px]">
                        <HeaderNav text="Home" path="/" isCurrent={pathName === "/"} />
                        <HeaderNav text="About" path="/about" isCurrent={pathName === "/about"} />
                        <HeaderNav text="Research" path="/research" isCurrent={pathName === "/research"} />
                        <HeaderNav text="Contact" path="/contact" isCurrent={pathName === "/contact"} />
                        <SearchBar/>
                    </div>

                    <div className="flex flex-row items-center md:gap-2 lg:gap-[48px]">
                        {isAuthenticated ? (
                            <>
                                {/* User Icon as a navigation link */}
                                {userId && (
                                    <Link href={`/profile/${userId}`}
                                          className="p-2 text-gray-300 hover:text-gray-100 transition-colors duration-200">
                                        <svg
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M20 21v-2a4 4 0 0 0-3-3.87"/>
                                            <path d="M4 21v-2a4 4 0 0 1 3-3.87"/>
                                            <circle cx="12" cy="7" r="4"/>
                                        </svg>
                                    </Link>
                                )}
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
                                <div
                                    className="text-[14px] text-white poppins-font font-medium border-1 border-white px-[20px] py-[8px] rounded-[6px] min-w-[100px] text-center cursor-pointer hover:bg-[var(--color-tertiary)] transition-all duration-500"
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

                {/* Mobile Header */}
                <div
                    className="md:hidden flex justify-between items-center px-4 py-4 h-[80px] bg-[#031422] z-50 w-full">
                    <div onClick={() => router.push("/")} className="cursor-pointer">
                        <Image
                            src="/logo-dark.png"
                            alt="Charts.lk"
                            width={100}
                            height={32}
                        />
                    </div>

                    <Image
                        src={'/menu.png'}
                        alt={'menu'}
                        height={20}
                        width={20}
                        onClick={toggleMobileMenu}
                    />
                </div>

                <div className=" bg-[#ffffff] w-full ">
                    <div className=" md:flex justify-end  relative md:mx-[15px] lg:mx-[45px]   ">
                        <CategoryNavBar />
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/70 z-950 transition-opacity duration-300"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Mobile Menu */}
            <div
                className={`md:hidden fixed top-0 left-0 w-full h-fit bg-[#031422] z-1000 transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {/* Mobile Menu Header */}
                <div className="flex justify-between items-center px-4 py-4">
                    <div onClick={() => {
                        router.push("/");
                        closeMobileMenu();
                    }} className="cursor-pointer">
                        <Image
                            src="/logo-dark.png"
                            alt="Charts.lk"
                            width={100}
                            height={32}
                        />
                    </div>
                    <Image
                        src={'/close-white.png'}
                        alt={'close'}
                        height={20}
                        width={20}
                        onClick={closeMobileMenu}
                    />
                </div>

                <div className="p-[33px]">
                    {/* Search Bar */}
                    <SearchBar mobile={true}/>

                    {/* Navigation Links */}
                    <div
                        className=" flex flex-col gap-[48px] justify-start text-start w-fit my-[40px]">
                        <HeaderNav
                            text="Home"
                            path="/"
                            isCurrent={pathName === "/"}
                            onClick={closeMobileMenu}
                        />
                        <HeaderNav
                            text="About"
                            path="/about"
                            isCurrent={pathName === "/about"}
                            onClick={closeMobileMenu}
                        />
                        <HeaderNav
                            text="Research"
                            path="/research"
                            isCurrent={pathName === "/research"}
                            onClick={closeMobileMenu}
                        />
                        <HeaderNav
                            text="Contact"
                            path="/contact"
                            isCurrent={pathName === "/contact"}
                            onClick={closeMobileMenu}
                        />
                    </div>

                    {/* Auth Section */}
                    <div className=" py-6 mt-auto">
                        {isAuthenticated ? (
                            <div className=" flex flex-row items-center justify-between gap-5">
                                {/* User Icon as a navigation link */}
                                {userId && (
                                    <Link href={`/profile/${userId}`}
                                          className="p-2 text-gray-300 hover:text-gray-100 transition-colors duration-200">
                                        <svg
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M20 21v-2a4 4 0 0 0-3-3.87"/>
                                            <path d="M4 21v-2a4 4 0 0 1 3-3.87"/>
                                            <circle cx="12" cy="7" r="4"/>
                                        </svg>
                                    </Link>
                                )}
                                <button
                                    className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center justify-center gap-2"
                                    onClick={handleLogout}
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
                                </button>
                            </div>
                        ) : (
                            <div className=" flex flex-row items-center justify-between gap-5">
                                <button
                                    className="text-[14px] text-white poppins-font font-medium border-1 border-white px-[20px] py-[9px] rounded-[6px] w-full text-center cursor-pointer hover:bg-[var(--color-tertiary)] transition-all duration-500"
                                    onClick={handleLoginClick}
                                >
                                    Login
                                </button>
                                <button
                                    className="primary-button-full"
                                    onClick={handleRegisterClick}
                                >
                                    Register
                                </button>
                            </div>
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