"use client"
import React, { useState, useEffect } from 'react';
import {Plus, Edit, Trash2, ChevronLeft, ChevronRight, X, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import CategoryPopup from '@/components/CategoryPopup';

const CategoriesPage = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalItems, setTotalItems] = useState(0);

    // Popup state
    const [popupOpen, setPopupOpen] = useState(false);
    const [editingCategoryId, setEditingCategoryId] = useState(null);

    // Delete confirmation state
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Fetch categories
    const fetchCategories = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage.toString(),
                limit: pageSize.toString(),
                search: searchTerm
            });

            const response = await fetch(`/api/categories?${params}`);
            const data = await response.json();

            if (response.ok) {
                setCategories(data.data || []);
                setTotalItems(data.total || 0);
                setTotalPages(Math.ceil((data.total || 0) / pageSize));
            } else {
                toast.error('Failed to fetch categories');
            }
        } catch (error) {
            toast.error('Error fetching categories');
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

    // Handle add category
    const handleAddCategory = () => {
        setEditingCategoryId(null);
        setPopupOpen(true);
    };

    // Handle edit category
    const handleEditCategory = (categoryId) => {
        setEditingCategoryId(categoryId);
        setPopupOpen(true);
    };

    // Handle popup close
    const handlePopupClose = () => {
        setPopupOpen(false);
        setEditingCategoryId(null);
    };

    // Handle popup success
    const handlePopupSuccess = () => {
        fetchCategories();
    };

    // Handle delete category click
    const handleDeleteCategoryClick = (category) => {
        setCategoryToDelete(category);
        setDeleteModalOpen(true);
    };

    // Handle delete confirmation
    const handleDeleteConfirm = async () => {
        if (!categoryToDelete) return;

        try {
            setDeleting(true);
            const response = await fetch(`/api/categories/${categoryToDelete.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });

            if (response.ok) {
                toast.success('Category deleted successfully');
                fetchCategories();
                setDeleteModalOpen(false);
                setCategoryToDelete(null);
            } else {
                const data = await response.json();
                toast.error(data.message || 'Failed to delete category');
            }
        } catch (error) {
            toast.error('Error deleting category');
            console.error('Error:', error);
        } finally {
            setDeleting(false);
        }
    };

    // Handle delete cancel
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setCategoryToDelete(null);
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
        fetchCategories();
    }, [currentPage, pageSize, searchTerm]);

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold charts-gradient-text">Categories Management</h1>
                <button
                    onClick={handleAddCategory}
                    className="charts-button-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Category
                </button>
            </div>

            {/* Search and Controls */}
            <div className="charts-card p-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                        <input
                            type="text"
                            placeholder="Search categories..."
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

            {/* Categories Table */}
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
                                <th>Name</th>
                                <th>Slug</th>
                                <th>Order</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {categories.length > 0 ? (
                                categories.map((category) => (
                                    <tr key={category.id}>
                                        <td className="font-medium">{category.name}</td>
                                        <td className="text-gray-600">{category.slug}</td>
                                        <td>{category.category_order}</td>
                                        <td>
                                            <span className={category.active ? 'status-active' : 'status-inactive'}>
                                                {category.active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEditCategory(category.id)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCategoryClick(category)}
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
                                        {searchTerm ? 'No categories found matching your search.' : 'No categories found.'}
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
                                        className="p-2 rounded-lg cursor-pointer border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>

                                    {getPageNumbers().map(page => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`px-3 py-2 rounded-lg cursor-pointer border transition-colors ${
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
                                        className="p-2 rounded-lg cursor-pointer border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Category Popup */}
            <CategoryPopup
                isOpen={popupOpen}
                onClose={handlePopupClose}
                onSuccess={handlePopupSuccess}
                categoryId={editingCategoryId}
            />

            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Delete Category</h3>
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
                                Are you sure you want to delete the category{' '}
                                <span className="font-semibold text-gray-900">"{categoryToDelete?.name}"</span>?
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

export default CategoriesPage;