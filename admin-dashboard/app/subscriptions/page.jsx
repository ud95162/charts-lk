"use client";
import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { Edit, Check, X } from "lucide-react";

function Subscriptions(props) {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [editAmount, setEditAmount] = useState("");
    const [editStatus, setEditStatus] = useState(true);

    const fetchSubscriptions = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/subscription",{
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setSubscriptions(data);
            } else {
                setError("Failed to fetch subscriptions");
                toast.error("Failed to fetch subscriptions");
            }
        } catch {
            setError("Failed to fetch subscriptions");
            toast.error("Failed to fetch subscriptions");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    // When clicking Edit icon: initialize inputs and set editingId
    const handleEditClick = (subscription) => {
        setEditingId(subscription.id);
        setEditAmount(subscription.amount);
        setEditStatus(subscription.status === 1 || subscription.status === true);
    };

    // Cancel editing
    const handleCancelClick = () => {
        setEditingId(null);
    };

    // Save changes (for now, just update state; later you can call API)
    const handleSaveClick = async (plan) => {
        if (isNaN(editAmount) || editAmount === "") {
            toast.error("Please enter a valid amount");
            return;
        }

        setSubscriptions((prev) =>
            prev.map((sub) =>
                sub.id === editingId
                    ? {
                        ...sub,
                        amount: parseFloat(editAmount),
                        status: editStatus ? 1 : 0,
                    }
                    : sub
            )
        );

        setEditingId(null);

        try {
            const response = await fetch(`/api/subscription/${plan}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
                },
                body: JSON.stringify({
                    amount: parseFloat(editAmount),
                    status: editStatus
                })
            })
            if (response.ok) {
                toast.success("Subscription updated successfully");
            } else {
                toast.error("Failed to update subscription");
            }
        } catch (error) {
            toast.error("Failed to update subscription");
        }

    };

    return (
        <div className="p-6 space-y-6 w-full">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold charts-gradient-text">
                    Subscription Plans Management
                </h1>
            </div>

            <div className="charts-card overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="charts-spinner"></div>
                    </div>
                ) : (
                    <>
                        <table className="charts-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Plan</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {Array.isArray(subscriptions) &&
                                subscriptions.map((subscription) => (
                                    <tr key={subscription.id}>
                                        <td className="font-medium">{subscription.id}</td>
                                        <td className="text-gray-600 capitalize">{subscription.plan}</td>
                                        <td>
                                            {editingId === subscription.id ? (
                                                <input
                                                    type="number"
                                                    value={editAmount}
                                                    onChange={(e) => setEditAmount(e.target.value)}
                                                    className="border rounded px-2 py-1 w-24"
                                                />
                                            ) : (
                                                <>Rs. {subscription.amount.toFixed(2)}</>
                                            )}
                                        </td>
                                        <td>
                                            {editingId === subscription.id ? (
                                                <select
                                                    value={editStatus ? "1" : "0"}
                                                    onChange={(e) => setEditStatus(e.target.value === "1")}
                                                    className="border rounded px-2 py-1"
                                                >
                                                    <option value="1">Active</option>
                                                    <option value="0">Inactive</option>
                                                </select>
                                            ) : subscription.status ? (
                                                "Active"
                                            ) : (
                                                "Inactive"
                                            )}
                                        </td>
                                        <td>
                                            {editingId === subscription.id ? (
                                                <>
                                                    <button
                                                        onClick={() => handleSaveClick(subscription.plan)}
                                                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors mr-2 cursor-pointer"
                                                        title="Save"
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                    <button
                                                        onClick={handleCancelClick}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                                        title="Cancel"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => handleEditClick(subscription)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </div>
    );
}

export default Subscriptions;
