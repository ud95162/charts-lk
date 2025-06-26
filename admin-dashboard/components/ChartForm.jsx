import React, {useEffect, useRef, useState} from 'react';
import {Save, Upload, X} from 'lucide-react';
import TextEditor from "@/components/TextEditor";
import {toast} from "react-hot-toast";

const ChartForm = ({chartId = null, onSuccess, onCancel}) => {
    const [formData, setFormData] = useState({
        catId: '',
        category: '',
        title: '',
        smallDescription: '',
        description: '',
        isPremium: false,
        imageURL: '',
        thumbURL: ''
    });

    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingThumb, setUploadingThumb] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [thumbPreview, setThumbPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [isEditMode, setIsEditMode] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const fileInputRef = useRef(null);
    const thumbInputRef = useRef(null);

    // Mock data for edit mode
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch('/api/categories');
                const data = await response.json();
                const allCategories = data.data;
                const activeCategories = allCategories.filter(cat => cat.active === 1);
                setCategories(activeCategories);
                console.log(activeCategories);
            } catch (error) {
                console.error('Error fetching categories:', error);
                toast.error('Failed to load categories');
            }
        };

        const fetchChartData = async () => {
            if (chartId) {
                setIsEditMode(true);
                setLoading(true);
                try {
                    const response = await fetch(`/api/charts/${chartId}`);
                    if (!response.ok) throw new Error('Failed to fetch chart data');

                    const data = await response.json();
                    setFormData(data);
                    setImagePreview(data.imageURL);
                    setThumbPreview(data.thumbURL);
                } catch (error) {
                    console.error('Error fetching chart:', error);
                    toast.error('Failed to load chart data');
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchCategories();
        fetchChartData();
    }, [chartId]);

    const handleInputChange = (e) => {
        const {name, value, type, checked} = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (errors[name]) {
            setErrors(prev => ({...prev, [name]: ''}));
        }
    };

    const handleCategoryChange = (e) => {
        const catId = e.target.value;
        const selectedCategory = categories.find(cat => cat.id === parseInt(catId));
        setFormData(prev => ({
            ...prev,
            catId: catId,
            category: selectedCategory ? selectedCategory.name : ''
        }));
    };

    // Handle rich text editor changes
    const handleDescriptionChange = (value) => {
        setFormData(prev => ({
            ...prev,
            description: value
        }));

        // Clear description error if content is added
        if (errors.description && value.trim()) {
            setErrors(prev => ({...prev, description: ''}));
        }
    };

    const handleImageUpload = async (e, isThumb = false) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB.');
            return;
        }

        if (isThumb) {
            setUploadingThumb(true);
        } else {
            setUploadingImage(true);
        }

        try {
            const formDataUpload = new FormData();
            formDataUpload.append('file', file);

            const response = await fetch('/api/upload/image', {
                method: 'POST',
                body: formDataUpload,
            });

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            const data = await response.json();

            if (isThumb) {
                setFormData(prev => ({...prev, thumbURL: data.imageUrl}));
                setThumbPreview(data.imageUrl);
            } else {
                setFormData(prev => ({...prev, imageURL: data.imageUrl}));
                setImagePreview(data.imageUrl);
            }

            toast.success(`${isThumb ? 'Thumbnail' : 'Image'} uploaded successfully!`);
        } catch (error) {
            console.error('Upload error:', error);
            toast.error(`Failed to upload ${isThumb ? 'thumbnail' : 'image'}. Please try again.`);
        } finally {
            if (isThumb) {
                setUploadingThumb(false);
            } else {
                setUploadingImage(false);
            }
        }
    };

    const removeImage = (isThumb = false) => {
        if (isThumb) {
            setFormData(prev => ({...prev, thumbURL: ''}));
            setThumbPreview(null);
            if (thumbInputRef.current) {
                thumbInputRef.current.value = '';
            }
        } else {
            setFormData(prev => ({...prev, imageURL: ''}));
            setImagePreview(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.catId) newErrors.catId = 'Category is required';
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.smallDescription.trim()) newErrors.smallDescription = 'Small description is required';

        // Check if description has actual content (strip HTML tags for validation)
        const textContent = formData.description.replace(/<[^>]*>/g, '').trim();
        if (!textContent) newErrors.description = 'Description is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            setAlert({type: 'error', message: 'Please fill in all required fields.'});
            return;
        }

        setLoading(true);

        try {
            const url = isEditMode ? `/api/charts/${chartId}` : '/api/charts';
            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Failed to ${isEditMode ? 'update' : 'create'} chart`);
            }

            const data = await response.json();
            toast.success(`Chart ${isEditMode ? 'updated' : 'created'} successfully!`);

            if (onSuccess) {
                onSuccess(data);
            }

            if (!isEditMode) {
                resetForm();
            }

        } catch (error) {
            console.error('Submit error:', error);
            toast.error(error.message || `Failed to ${isEditMode ? 'update' : 'create'} chart. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            catId: '',
            category: '',
            title: '',
            smallDescription: '',
            description: '',
            isPremium: false,
            imageURL: '',
            thumbURL: ''
        });
        setImagePreview(null);
        setThumbPreview(null);
        setErrors({});
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (thumbInputRef.current) thumbInputRef.current.value = '';
    };

    const handleCancel = () => {
        if (confirm('Are you sure you want to cancel? All changes will be lost.')) {
            if (onCancel) {
                onCancel();
            } else {
                resetForm();
            }
        }
    };

    const ImageUploadSection = ({isThumb = false}) => {
        const preview = isThumb ? thumbPreview : imagePreview;
        const uploading = isThumb ? uploadingThumb : uploadingImage;
        const inputRef = isThumb ? thumbInputRef : fileInputRef;
        const label = isThumb ? 'Thumbnail Image (Optional)' : 'Chart Image';

        return (
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>

                {!preview ? (
                    <div
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 transition-colors cursor-pointer"
                        onClick={() => inputRef.current?.click()}
                    >
                        <Upload className="mx-auto h-10 w-10 text-gray-400 mb-3"/>
                        <p className="text-gray-600 mb-1">Click to
                            upload {isThumb ? 'thumbnail' : 'image'}</p>
                        <p className="text-sm text-gray-500">PNG, JPG, GIF up to 5MB</p>
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, isThumb)}
                            className="hidden"
                        />
                        {uploading && (
                            <div className="mt-3">
                                <div
                                    className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500 mx-auto"></div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="relative">
                        <img
                            src={preview}
                            alt={`Chart ${isThumb ? 'thumbnail' : 'preview'}`}
                            className="w-full max-w-md h-40 object-cover rounded-lg border"
                        />
                        <button
                            type="button"
                            onClick={() => removeImage(isThumb)}
                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                        >
                            <X size={14}/>
                        </button>
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="mt-2 text-sm text-orange-600 hover:text-orange-700 underline"
                        >
                            Change {isThumb ? 'thumbnail' : 'image'}
                        </button>
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, isThumb)}
                            className="hidden"
                        />
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-md p-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-orange-600 mb-2">
                            {isEditMode ? 'Edit Chart' : 'Add New Chart'}
                        </h1>
                        <p className="text-gray-600">
                            {isEditMode ? 'Update chart information' : 'Create a new chart entry for your collection'}
                        </p>
                    </div>

                    <div className="space-y-6">
                        {/* Category Selection */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="catId"
                                value={formData.catId}
                                onChange={handleCategoryChange}
                                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${errors.catId ? 'border-red-500' : 'border-gray-300'}`}
                                required
                            >
                                <option value="">Select a category</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            {errors.catId &&
                                <div className="text-red-500 text-sm mt-1">{errors.catId}</div>}
                        </div>

                        {/* Title */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
                                placeholder="Enter chart title"
                                required
                            />
                            {errors.title &&
                                <div className="text-red-500 text-sm mt-1">{errors.title}</div>}
                        </div>

                        {/* Small Description */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Small Description <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="smallDescription"
                                value={formData.smallDescription}
                                onChange={handleInputChange}
                                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${errors.smallDescription ? 'border-red-500' : 'border-gray-300'}`}
                                placeholder="Brief description of the chart"
                                required
                            />
                            {errors.smallDescription && <div
                                className="text-red-500 text-sm mt-1">{errors.smallDescription}</div>}
                        </div>

                        {/* Premium Toggle */}
                        <div className="mb-6">
                            <label className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isPremium"
                                    checked={formData.isPremium}
                                    onChange={handleInputChange}
                                    className="h-5 w-5 text-orange-500 rounded border-gray-300 focus:ring-orange-500"
                                />
                                <span
                                    className="text-sm font-medium text-gray-700">Premium Chart</span>
                            </label>
                            <p className="text-sm text-gray-500 mt-1">Check if this chart requires
                                premium access</p>
                        </div>

                        {/* Rich Text Description using TextEditor */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>

                            <TextEditor
                                value={formData.description}
                                onChange={handleDescriptionChange}
                                placeholder="Enter detailed description of the chart..."
                            />

                            {errors.description && <div
                                className="text-red-500 text-sm mt-1">{errors.description}</div>}

                            <div className="flex justify-between items-center mt-2">
                                <div className="text-xs text-gray-500">
                                    Use the toolbar above for rich text formatting
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPreview(!showPreview)}
                                    className="text-sm text-orange-600 hover:text-orange-700"
                                >
                                    {showPreview ? 'Hide Preview' : 'Show Preview'}
                                </button>
                            </div>

                            {showPreview && (
                                <div className="mt-4 p-4 border rounded-lg bg-gray-50">
                                    <h3 className="text-gray-700 font-medium mb-2">Preview:</h3>
                                    <div
                                        className="prose max-w-none"
                                        dangerouslySetInnerHTML={{__html: formData.description}}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Image Uploads */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <ImageUploadSection/>
                            <ImageUploadSection isThumb={true}/>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end space-x-4 pt-6 border-t">
                            <button
                                type="button"
                                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={loading || uploadingImage || uploadingThumb}
                                className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed charts-button-primary"
                            >
                                {loading ? (
                                    <div
                                        className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                ) : (
                                    <Save size={16}/>
                                )}
                                <span>
                                    {loading
                                        ? (isEditMode ? 'Updating...' : 'Creating...')
                                        : (isEditMode ? 'Update Chart' : 'Create Chart')
                                    }
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChartForm;