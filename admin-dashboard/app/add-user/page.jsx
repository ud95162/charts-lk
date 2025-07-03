"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import ChartForm from "@/components/ChartForm";
import UserForm from "@/components/UserForm";

const AddUserPage = () => {
    const router = useRouter();

    const handleSuccess = (data) => {
        router.push(`/users`);
    };

    const handleCancel = () => {
        // Navigate back to charts list
        router.push('/users');
    };

    return (
        <UserForm
            onSuccess={handleSuccess}
            onCancel={handleCancel}
        />
    );
};

export default AddUserPage;