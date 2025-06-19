"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import ChartForm from "@/components/ChartForm";

const AddChartPage = () => {
    const router = useRouter();

    const handleSuccess = (data) => {
        router.push(`/charts`);
    };

    const handleCancel = () => {
        // Navigate back to charts list
        router.push('/charts');
    };

    return (
        <ChartForm
            onSuccess={handleSuccess}
            onCancel={handleCancel}
        />
    );
};

export default AddChartPage;