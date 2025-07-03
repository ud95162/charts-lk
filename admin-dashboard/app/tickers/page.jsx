"use client"
import React, { useState, useEffect } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { toast } from "react-hot-toast";

const TickerManagementPage = () => {
    const [tickers, setTickers] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newTicker, setNewTicker] = useState({ label: '', value: '' });
    const [loading, setLoading] = useState(false);

    const fetchTickers = async () => {
        const response = await fetch('/api/tickers');
        const data = await response.json();
        if (response.ok) {
            setTickers(data);
        } else {
            toast.error('Failed to fetch tickers');
        }
    };

    useEffect(() => {
        fetchTickers();
    }, []);

    const deleteTicker = async (id) => {
        setLoading(true);
        try {
            const response = await fetch(`/api/tickers/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            if (response.ok) {
                toast.success(`Ticker deleted successfully`);
                await fetchTickers();
            }
        } catch (error) {
            console.error('Error deleting ticker:', error);
            toast.error('Error deleting ticker');
        } finally {
            setLoading(false);
        }
    };

    const addTicker = async () => {
        if (!newTicker.label.trim() || !newTicker.value.trim()) {
            alert('Please fill in both label and value fields');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/tickers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify({
                    label: newTicker.label.trim(),
                    value: newTicker.value.trim()
                })
            });

            if (response.ok) {
                setNewTicker({ label: '', value: '' });
                setShowAddForm(false);
                toast.success('Ticker added successfully');
                await fetchTickers();
            }
        } catch (error) {
            console.error('Error adding ticker:', error);
            toast.error('Error adding ticker');
        } finally {
            setLoading(false);
        }
    };

    const handleEditTicker = (id, field, newValue) => {
        setTickers(prev =>
            prev.map(ticker =>
                ticker.id === id ? { ...ticker, [field]: newValue } : ticker
            )
        );
    };

    const updateTicker = async (ticker) => {
        setLoading(true);
        try {
            const response = await fetch(`/api/tickers/${ticker.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify({
                    label: ticker.label.trim(),
                    value: ticker.value.trim()
                }),
            });

            if (response.ok) {
                toast.success('Ticker updated successfully');
                await fetchTickers();
            } else {
                toast.error('Failed to update ticker');
            }
        } catch (error) {
            console.error('Update error:', error);
            toast.error('Error updating ticker');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                        <h1 className="text-2xl font-bold text-white">Ticker Management</h1>
                        <p className="text-blue-100 mt-1">Manage economic indicators and financial data</p>
                    </div>

                    <div className="p-6">
                        {/* Add Ticker Form */}
                        <div className="mb-6">
                            {!showAddForm ? (
                                <button
                                    onClick={() => setShowAddForm(true)}
                                    className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-red-500 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-red-600 transition-all duration-200 font-medium"
                                >
                                    <Plus size={16} />
                                    Add ticker Item
                                </button>
                            ) : (
                                <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Plus size={16} className="text-pink-500" />
                                        <span className="font-medium text-gray-700">Add New Ticker</span>
                                        <button
                                            onClick={() => {
                                                setShowAddForm(false);
                                                setNewTicker({ label: '', value: '' });
                                            }}
                                            className="ml-auto text-gray-400 hover:text-gray-600"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                        <input
                                            type="text"
                                            placeholder="Enter ticker label"
                                            value={newTicker.label}
                                            onChange={(e) =>
                                                setNewTicker((prev) => ({
                                                    ...prev,
                                                    label: e.target.value,
                                                }))
                                            }
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter ticker value"
                                            value={newTicker.value}
                                            onChange={(e) =>
                                                setNewTicker((prev) => ({
                                                    ...prev,
                                                    value: e.target.value,
                                                }))
                                            }
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                        />
                                    </div>
                                    <button
                                        onClick={addTicker}
                                        disabled={loading}
                                        className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                                    >
                                        <Plus size={16} />
                                        {loading ? 'Adding...' : 'Add Ticker'}
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Ticker List */}
                        <div className="space-y-3">
                            {tickers.map((ticker) => (
                                <div
                                    key={ticker.id}
                                    className="flex items-center bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center">
                                            <input
                                                type="text"
                                                value={ticker.label}
                                                onChange={(e) =>
                                                    handleEditTicker(ticker.id, 'label', e.target.value)
                                                }
                                                onBlur={() => updateTicker(ticker)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded"
                                            />
                                        </div>
                                        <div className="flex items-center">
                                            <input
                                                type="text"
                                                value={ticker.value}
                                                onChange={(e) =>
                                                    handleEditTicker(ticker.id, 'value', e.target.value)
                                                }
                                                onBlur={() => updateTicker(ticker)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteTicker(ticker.id)}
                                        disabled={loading}
                                        className="ml-4 flex items-center justify-center w-8 h-8 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors disabled:opacity-50"
                                        title="Delete ticker"
                                    >
                                        <Minus size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Loading Overlay */}
                        {loading && (
                            <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50">
                                <div className="bg-white p-6 rounded-lg shadow-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                        <span className="text-gray-700">Processing...</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TickerManagementPage;
