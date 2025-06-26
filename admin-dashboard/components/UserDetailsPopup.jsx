import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Building, MapPin, Globe, Calendar, Shield, Crown, CreditCard } from 'lucide-react';

const UserDetailsPopup = ({ isOpen, onClose, userId }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);



    useEffect(() => {
        if (isOpen && userId) {
            fetchUserDetails();
        }
    }, [isOpen, userId]);

    const fetchUserDetails = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/users/${userId}`);

            if(response.ok) {
                const data = await response.json();
                setUser(data.user);
            }else {
                setError('Failed to fetch user details');
            }
        } catch (err) {
            setError('Failed to fetch user details');
            console.error('Error fetching user:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getPlanBadgeColor = (plan) => {
        switch (plan?.toLowerCase()) {
            case 'weekly':
                return 'bg-blue-100 text-blue-800';
            case 'monthly':
                return 'bg-green-100 text-green-800';
            case 'annually':
                return 'bg-purple-100 text-purple-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getRoleBadgeColor = (role) => {
        switch (role?.toLowerCase()) {
            case 'admin':
                return 'bg-red-100 text-red-800';
            case 'user':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getTypeIcon = (type) => {
        return type === 'corporate' ? <Building className="h-4 w-4" /> : <User className="h-4 w-4" />;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg">
                    <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                    >
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {loading && (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
                            <span className="ml-3 text-gray-600">Loading user details...</span>
                        </div>
                    )}

                    {error && (
                        <div className="text-center py-12">
                            <div className="text-red-500 text-lg mb-2">{error}</div>
                            <button
                                onClick={fetchUserDetails}
                                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {user && !loading && !error && (
                        <div className="space-y-6">
                            {/* User Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-gray-50 p-4 rounded-lg">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                                        <User className="h-6 w-6 text-orange-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-semibold text-gray-900">
                                            {user.firstname} {user.lastname}
                                        </h3>
                                        <p className="text-gray-600 flex items-center gap-2">
                                            {getTypeIcon(user.type)}
                                            <span className="capitalize">{user.type}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-3 sm:mt-0 flex flex-wrap gap-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                                        <Shield className="h-3 w-3 inline mr-1" />
                                        {user.role?.toUpperCase()}
                                    </span>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlanBadgeColor(user.subsPlan)}`}>
                                        <Crown className="h-3 w-3 inline mr-1" />
                                        {user.subsPlan?.toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 border-b pb-2">Contact Information</h4>

                                    <div className="flex items-center space-x-3">
                                        <Mail className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="text-gray-900">{user.email}</p>
                                        </div>
                                    </div>

                                    {user.phoneNumber && (
                                        <div className="flex items-center space-x-3">
                                            <Phone className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Phone</p>
                                                <p className="text-gray-900">{user.phoneNumber}</p>
                                            </div>
                                        </div>
                                    )}

                                    {user.companyName && (
                                        <div className="flex items-center space-x-3">
                                            <Building className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Company</p>
                                                <p className="text-gray-900">{user.companyName}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 border-b pb-2">Location</h4>

                                    {user.address && (
                                        <div className="flex items-start space-x-3">
                                            <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="text-sm text-gray-500">Address</p>
                                                <p className="text-gray-900">{user.address}</p>
                                            </div>
                                        </div>
                                    )}

                                    {user.city && (
                                        <div className="flex items-start space-x-3">
                                            <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="text-sm text-gray-500">City</p>
                                                <p className="text-gray-900">{user.city}</p>
                                            </div>
                                        </div>
                                    )}

                                    {user.country && (
                                        <div className="flex items-start space-x-3">
                                            <Globe className="h-5 w-5 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="text-sm text-gray-500">Country</p>
                                                <p className="text-gray-900">{user.country}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Subscription Information */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                    <CreditCard className="h-5 w-5 mr-2" />
                                    Subscription Details
                                </h4>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Status</p>
                                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                            user.subscribed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                            {user.subscribed ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Plan</p>
                                        <p className="text-gray-900 capitalize">{user.subsPlan}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Last Updated</p>
                                        <p className="text-gray-900">{formatDate(user.subsUpdateAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Renewal Date</p>
                                        <p className="text-gray-900">{formatDate(user.renewAt)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Account Information */}
                            <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                                <div className="flex items-center space-x-3">
                                    <Calendar className="h-5 w-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">Created</p>
                                        <p className="text-gray-900">{formatDate(user.createdAt)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <Calendar className="h-5 w-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">Last Updated</p>
                                        <p className="text-gray-900">{formatDate(user.updatedAt)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200 rounded-b-lg">
                    <div className="flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors cursor-pointer"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDetailsPopup;