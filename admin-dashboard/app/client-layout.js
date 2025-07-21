//app/client-layout.jsx
'use client';

import React from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
    faChartLine,
    faSignOutAlt,
    faUser,
    faCube,
    faLayerGroup,
    faSitemap,
} from '@fortawesome/free-solid-svg-icons';
import Image from "next/image";
import {AdminAuthProvider, useAdminAuth} from "@/contexts/AdminAuthContext";

function AdminSidebar({onLogout, userData}) {
    const pathname = usePathname();

    const isActive = (path) => {
        if (path === '/charts') {
            return pathname === '/charts';
        }
        return pathname.startsWith(path);
    };

    const navigationItems = [
        {
            name: 'Charts',
            href: '/charts',
            icon: faCube,
        },
        {
            name: 'Categories',
            href: '/categories',
            icon: faLayerGroup,
        },
        {
            name: 'Tickers',
            href: '/tickers',
            icon: faSitemap,
        },
        {
            name: 'Users',
            href: '/users',
            icon: faUser,
        },
        {
            name: 'Subscriptions',
            href: '/subscriptions',
            icon: faChartLine,
        }
    ];

    return (
        <aside className="w-72 fixed h-screen bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 flex flex-col shadow-lg">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3 mb-2">
                    <Image
                        src="/logo.png"
                        alt="Charts.lk Logo"
                        width={160}
                        height={38}
                        className="h-8 w-auto"
                    />
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FontAwesomeIcon icon={faChartLine} className="text-yellow-500" />
                    <span>Admin Portal</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
                {navigationItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        className={`charts-sidebar-item group ${
                            isActive(item.href) ? 'active' : ''
                        }`}
                    >
                        <div className="flex items-center space-x-3 flex-1">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                                isActive(item.href)
                                    ? 'bg-white/20'
                                    : 'bg-gray-100 group-hover:charts-gradient-bg group-hover:text-white'
                            }`}>
                                <FontAwesomeIcon
                                    icon={item.icon}
                                    className={`w-5 h-5 ${
                                        isActive(item.href)
                                            ? 'text-white'
                                            : 'text-gray-600'
                                    }`}
                                />
                            </div>
                            <div className="flex-1">
                                <div className={`font-semibold ${
                                    isActive(item.href) ? 'text-white' : 'text-gray-800'
                                }`}>
                                    {item.name}
                                </div>
                                <div className={`text-xs ${
                                    isActive(item.href) ? 'text-white/80' : 'text-gray-500'
                                }`}>
                                </div>
                            </div>
                        </div>
                        {isActive(item.href) && (
                            <div className="w-1 h-8 charts-gradient-bg rounded-full"></div>
                        )}
                    </Link>
                ))}
            </nav>

            {/* User Section & Logout */}
            <div className="p-4 border-t border-gray-200">
                <div className="charts-card p-4 mb-4 bg-gradient-to-r from-gray-50 to-gray-100">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 charts-gradient-bg rounded-full flex items-center justify-center">
                            <FontAwesomeIcon icon={faUser} className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-gray-800 text-sm">
                                {userData?.username || 'Admin User'}
                            </div>
                            <div className="text-xs text-gray-500">System Administrator</div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={onLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group text-gray-700 hover:bg-red-50 hover:text-red-600 border border-gray-200 hover:border-red-200"
                >
                    <FontAwesomeIcon
                        icon={faSignOutAlt}
                        className="w-5 h-5 group-hover:text-red-600 transition-colors duration-300"
                    />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    );
}

// Component that handles admin layout logic
function AdminLayoutContent({children}) {
    const pathname = usePathname();
    const {isAuthenticated, isLoading, logout, getStoredUser} = useAdminAuth();

    // Show loading spinner while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
                <div className="text-center">
                    <div className="charts-spinner mb-4"></div>
                    <p className="text-white font-medium">Loading Charts.lk Admin Portal...</p>
                </div>
            </div>
        );
    }

    // Determine whether to show sidebar
    const isLoginPage = pathname === '/';
    const showSidebar = isAuthenticated && !isLoginPage;
    const userData = getStoredUser();

    return (
        <>
            {showSidebar ? (
                <div className="flex min-h-screen bg-gray-50">
                    <AdminSidebar onLogout={logout} userData={userData}/>
                    <div className="ml-72 flex-1 flex flex-col overflow-hidden">
                        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
                            <div className="max-w-10xl mx-auto">
                                {children}
                            </div>
                        </main>
                    </div>
                </div>
            ) : (
                <div className="min-h-screen">
                    {children}
                </div>
            )}
        </>
    );
}

// Root Client Layout Component
export default function ClientLayout({children}) {
    return (
        <AdminAuthProvider>
            <AdminLayoutContent>{children}</AdminLayoutContent>
        </AdminAuthProvider>
    );
}