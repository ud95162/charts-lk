import React, { useState, useEffect } from 'react';
import { X, Save, Loader } from 'lucide-react';

import { toast } from 'react-hot-toast';

const CategoryPopup = ({
                           isOpen,
                           onClose,
                           onSuccess,
                           categoryId = null // Pass categoryId for edit mode, null for add mode
                       }) => {
    const [formData, setFormData] = useState({
        name: '',
        active: true,
        category_order: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const isEditMode = categoryId !== null;

    // Reset form when popup opens/closes
    useEffect(() => {
        if (isOpen) {
            if (isEditMode) {
                fetchCategoryData();
            } else {
                setFormData({
                    name: '',
                    active: true,
                    category_order: ''
                });
            }
            setErrors({});
        }
    }, [isOpen, categoryId]);

    // Fetch category data for edit mode
    const fetchCategoryData = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/categories/${categoryId}`);
            const data = await response.json();

            if (response.ok) {
                setFormData({
                    name: data.name || '',
                    active: data.active ?? true,
                    category_order: data.category_order || ''
                });
            } else {
                toast.error('Failed to fetch category data');
                onClose();
            }
        } catch (error) {
            toast.error('Error fetching category data');
            onClose();
        } finally {
            setLoading(false);
        }
    };

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Category name is required';
        }

        if (formData.category_order && (isNaN(formData.category_order) || formData.category_order < 0)) {
            newErrors.category_order = 'Category order must be a positive number';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);

            const submitData = {
                name: formData.name.trim(),
                active: formData.active,
                category_order: formData.category_order ? parseInt(formData.category_order) : undefined
            };

            const url = isEditMode ? `/api/categories/${categoryId}` : '/api/categories';
            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify(submitData)
            });

            const data = await response.json();

            if (response.ok) {
                toast.success(`Category ${isEditMode ? 'updated' : 'created'} successfully`);
                onSuccess();
                onClose();
            } else {
                toast.error(data.message || `Failed to ${isEditMode ? 'update' : 'create'} category`);
            }
        } catch (error) {
            toast.error(`Error ${isEditMode ? 'updating' : 'creating'} category`);
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle backdrop click
    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={handleBackdropClick}
        >
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-xl font-semibold">
                        {isEditMode ? 'Edit Category' : 'Add New Category'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={loading}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Category Name */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                            Category Name *
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className={`charts-input w-full ${errors.name ? 'border-red-500' : ''}`}
                            placeholder="Enter category name"
                            disabled={loading}
                        />
                        {errors.name && (
                            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                        )}
                    </div>

                    {/* Category Order */}
                    <div>
                        <label htmlFor="category_order" className="block text-sm font-medium text-gray-700 mb-2">
                            Category Order
                        </label>
                        <input
                            type="number"
                            id="category_order"
                            name="category_order"
                            value={formData.category_order}
                            onChange={handleInputChange}
                            className={`charts-input w-full ${errors.category_order ? 'border-red-500' : ''}`}
                            placeholder="Enter display order (optional)"
                            min="0"
                            disabled={loading}
                        />
                        {errors.category_order && (
                            <p className="text-red-500 text-sm mt-1">{errors.category_order}</p>
                        )}
                        <p className="text-gray-500 text-xs mt-1">
                            Leave empty to add at the end. Lower numbers appear first.
                        </p>
                    </div>

                    {/* Active Status */}
                    <div>
                        <label className="flex items-center space-x-3">
                            <input
                                type="checkbox"
                                name="active"
                                checked={formData.active}
                                onChange={handleInputChange}
                                className="h-4 w-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                                disabled={loading}
                            />
                            <span className="text-sm font-medium text-gray-700">
                                Active
                            </span>
                        </label>
                        <p className="text-gray-500 text-xs mt-1">
                            Inactive categories will be hidden from public view
                        </p>
                    </div>

                    {/* Form Actions */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 charts-button-primary flex items-center justify-center gap-2 w-fit"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader size={16} className="animate-spin" />
                                    {isEditMode ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                <>
                                    <Save size={16} />
                                    {isEditMode ? 'Update Category' : 'Create Category'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CategoryPopup;