"use client"
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useRouter } from "next/navigation";
import IndividualUsers from "@/components/IndividualUsers";
import CorporateUsers from "@/components/CorporateUsers";

const UsersPage = () => {
    const router = useRouter();
    const [userType, setUserType] = useState('individual'); // 'individual' or 'corporate'

    return (
        <div className="p-6 space-y-6 w-full">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold charts-gradient-text">Users Management</h1>
                <button
                    onClick={() => {router.push('/add-user')}}
                    className="charts-button-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Corporate User
                </button>
            </div>

            {/* Toggle Buttons */}
            <div className="flex gap-4">
                <button
                    className={`px-4 py-2 rounded cursor-pointer ${
                        userType === 'individual'
                            ? 'bg-[#062E5B] text-white'
                            : 'bg-gray-200 text-gray-800'
                    }`}
                    onClick={() => setUserType('individual')}
                >
                    Individual Users
                </button>
                <button
                    className={`px-4 py-2 rounded cursor-pointer ${
                        userType === 'corporate'
                            ? 'bg-[#062E5B] text-white'
                            : 'bg-gray-200 text-gray-800'
                    }`}
                    onClick={() => setUserType('corporate')}
                >
                    Corporate Users
                </button>
            </div>

            {/* Render Based on Selection */}
            {userType === 'individual' ? <IndividualUsers /> : <CorporateUsers />}
        </div>
    );
};

export default UsersPage;
