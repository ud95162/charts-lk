"use client"
import React, { useState, useEffect } from 'react';
import {Plus, Edit, Trash2, ChevronLeft, ChevronRight, X, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {useRouter} from "next/navigation";
import Image from "next/image";

const ChartsPage = () => {
    const [charts, setCharts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalItems, setTotalItems] = useState(0);

    const router = useRouter();
    // Delete confirmation state
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [chartToDelete, setChartToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Fetch charts
    const fetchCharts = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: pageSize.toString(),
                search: searchTerm
            });

            const response = await fetch(`/api/charts?${params}`);
            const data = await response.json();

            if (response.ok) {
                setCharts(data.data || []);
                setTotalItems(data.total || 0);
                setTotalPages(Math.ceil((data.total || 0) / pageSize));
            } else {
                toast.error('Failed to fetch charts');
            }
        } catch (error) {
            toast.error('Error fetching charts');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle search
    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    };

    // Handle page size change
    const handlePageSizeChange = (e) => {
        setPageSize(parseInt(e.target.value));
        setCurrentPage(1);
    };


    // Handle delete chart click
    const handleDeleteChartClick = (chart) => {
        setChartToDelete(chart);
        setDeleteModalOpen(true);
    };

    // Handle delete confirmation
    const handleDeleteConfirm = async () => {
        if (!chartToDelete) return;

        try {
            setDeleting(true);
            const response = await fetch(`/api/charts/${chartToDelete.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });

            if (response.ok) {
                toast.success('Chart deleted successfully');
                fetchCharts();
                setDeleteModalOpen(false);
                setChartToDelete(null);
            } else {
                const data = await response.json();
                toast.error(data.message || 'Failed to delete chart');
            }
        } catch (error) {
            toast.error('Error deleting chart');
            console.error('Error:', error);
        } finally {
            setDeleting(false);
        }
    };

    // Handle delete cancel
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setChartToDelete(null);
    };

    // Generate page numbers
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);

        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }

        return pages;
    };

    // Effects
    useEffect(() => {
        fetchCharts();
    }, [currentPage, pageSize, searchTerm]);

    return (
        <div className="p-6 space-y-6 w-full">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold charts-gradient-text">Charts Management</h1>
                <button
                    onClick={() => {router.push('/add-chart')}}
                    className="charts-button-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Chart
                </button>
            </div>

            {/* Search and Controls */}
            <div className="charts-card p-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                        <input
                            type="text"
                            placeholder="Search charts..."
                            value={searchTerm}
                            onChange={handleSearch}
                            className="charts-input pl-10 w-full"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 text-sm font-medium">
                            Show:
                            <select
                                value={pageSize}
                                onChange={handlePageSizeChange}
                                className="charts-input py-2 px-3"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                            entries
                        </label>
                    </div>
                </div>
            </div>

            {/* Charts Table */}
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
                                <th>No</th>
                                <th>Category</th>
                                <th>Title</th>
                                <th>Thumb</th>
                                <th>Created Date</th>
                                <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {charts.length > 0 ? (
                                charts.map((chart) => (
                                    <tr key={chart.id}>
                                        <td className="font-medium">{chart.id}</td>
                                        <td className="text-gray-600">{chart.category}</td>
                                        <td>{chart.title}</td>
                                        <td>
                                            {chart.thumbURL ? (
                                                <Image src={chart.thumbURL} width={100} height={100} alt={chart.title} />
                                            ) : (
                                                <div className="w-[100px] h-[100px] bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                                                    No image
                                                </div>
                                            )}
                                        </td>

                                        <td>{new Date(chart.createdAt).toLocaleString('en-GB', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true,  // use false for 24-hour format
                                        })}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {router.push(`/edit-chart/${chart.id}`)}}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => {handleDeleteChartClick(chart)}}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-gray-500">
                                        {searchTerm ? 'No charts found matching your search.' : 'No charts found.'}
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between p-4 border-t">
                                <div className="text-sm text-gray-600">
                                    Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} entries
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-lg border cursor-pointer hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>

                                    {getPageNumbers().map(page => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`px-3 py-2 cursor-pointer rounded-lg border transition-colors ${
                                                currentPage === page
                                                    ? 'bg-orange-500 text-white border-orange-500'
                                                    : 'hover:bg-gray-50'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                        className="p-2 rounded-lg border hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>


            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Delete Chart</h3>
                            </div>
                            <button
                                onClick={handleDeleteCancel}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                disabled={deleting}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="mb-6">
                            <p className="text-gray-600 mb-2">
                                Are you sure you want to delete the chart?
                            </p>
                            <p className="text-sm text-red-600">
                                This action cannot be undone. All associated data will be permanently removed.
                            </p>
                        </div>

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={handleDeleteCancel}
                                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                disabled={deleting}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2"
                                disabled={deleting}
                            >
                                {deleting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        Delete
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChartsPage;