"use client"
import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import ChartForm from "@/components/ChartForm";

const EditChartPage = () => {
    const router = useRouter();
    const params = useParams();
    const chartId = params.id;

    const handleSuccess = (data) => {
        // Redirect to chart details after successful update
        router.push(`/charts`);
    };

    const handleCancel = () => {
        // Navigate back to chart details
        router.push(`/charts`);
    };

    return (
        <ChartForm
            chartId={chartId}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
        />
    );
};

export default EditChartPage;