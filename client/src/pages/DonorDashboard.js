// src/pages/DonorDashboard.js
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import './Dashboard.css';

const API_BASE_URL = '/api/donations';
// MOCK_LOCATION provides the necessary GeoJSON structure [lon, lat]
const MOCK_LOCATION = { coordinates: [77.0266, 28.6139] };

const DonorDashboard = () => {
    const { token, user } = useContext(AuthContext);

    const [activeTab, setActiveTab] = useState('donate');

    // Donation Form States
    const [foodType, setFoodType] = useState('');
    const [quantity, setQuantity] = useState('');
    const [expiryTime, setExpiryTime] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [postMessage, setPostMessage] = useState('');
    const [donationHistory, setDonationHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    // Initial load/mock data fetch
    useEffect(() => {
        // Mock data history for initial load and stable testing environment
        setDonationHistory([
            { _id: 'd1', foodType: 'Cooked Rice', quantity: 15, status: 'Approved', assignedVolunteer: 'Priya V.', date: '2025-11-01' },
            { _id: 'd2', foodType: 'Bread', quantity: 5, status: 'Awaiting Inspection', assignedVolunteer: null, date: '2025-10-30' },
            { _id: 'd3', foodType: 'Dessert', quantity: 8, status: 'Rejected', assignedVolunteer: null, date: '2025-10-25' },
        ]);
    }, []);

    const handleFileChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!imageFile) return setPostMessage('Please upload an image.');
        setLoading(true);
        setPostMessage('Submitting donation...');

        // 1. Prepare FormData for file and data transmission
        const formData = new FormData();
        formData.append('foodType', foodType);
        formData.append('quantity', quantity);
        formData.append('expiryTime', expiryTime);
        formData.append('image', imageFile);
        formData.append('location', JSON.stringify(MOCK_LOCATION));

        try {
            // 2. Execute API Call
            const response = await axios.post(`${API_BASE_URL}/create`, formData, {
                headers: {
                    'x-auth-token': token,
                    'Content-Type': 'multipart/form-data',
                },
            });
            setPostMessage(`✅ Donation Posted! ID: ${response.data.donationId}. Awaiting Food Quality Check.`);

            // Add new donation to history list locally 
            setDonationHistory(prev => [
                {
                    _id: response.data.donationId,
                    foodType: foodType,
                    quantity: quantity,
                    status: 'Awaiting Inspection',
                    assignedVolunteer: null,
                    date: new Date().toISOString().split('T')[0]
                },
                ...prev
            ]);

            // Reset form
            setFoodType(''); setQuantity(''); setExpiryTime(''); setImageFile(null);
            setActiveTab('history');

        } catch (error) {
            console.error("Donation Post Error:", error.response?.data?.msg || error.message);

            let errorMessage = 'Internal Server Error (500). Please check your Cloudinary keys or server logs.';
            if (error.response?.data?.msg) {
                errorMessage = error.response.data.msg;
            } else if (error.message.includes('500')) {
                errorMessage = 'Internal Server Error (500). Cloudinary/DB configuration is likely missing or incorrect.';
            }

            setPostMessage(`❌ ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    // Status display logic
    const getStatusInfo = (status) => {
        switch (status) {
            case 'Awaiting Inspection': return { color: '#2196F3', text: 'Awaiting Inspection' }; // Blue
            case 'Approved': return { color: '#4CAF50', text: 'Approved (Ready for Dispatch)' }; // Green
            case 'Picked Up': return { color: '#FF9800', text: 'Picked Up (In Transit)' }; // Orange
            case 'Delivered': return { color: '#1A535C', text: 'Delivered' }; // Dark Teal
            case 'Rejected': return { color: '#f44336', text: 'Rejected' }; // Red
            default: return { color: '#666', text: status };
        }
    };

    // --- Tab Content Render ---
    const renderTabContent = () => {
        switch (activeTab) {
            case 'donate':
                return (
                    <div className="section new-donation">
                        <h3>**Post New Food Donation**</h3>
                        <form onSubmit={handleSubmit} className="form-grid">
                            <input type="text" placeholder="Food Type (e.g., Rice, Bread) *" value={foodType} onChange={(e) => setFoodType(e.target.value)} required />
                            <input type="number" placeholder="Quantity (Approx. Meals) *" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />

                            <label className="full-width small" style={{ marginTop: '5px' }}>
                                Best Before/Expiry Time *
                                <input type="datetime-local" value={expiryTime} onChange={(e) => setExpiryTime(e.target.value)} required />
                            </label>

                            <label className="full-width small" style={{ marginTop: '5px' }}>
                                **Upload Image (Required for Quality Check) ***
                                <input type="file" accept="image/*" onChange={handleFileChange} required />
                            </label>

                            <button type="submit" disabled={!imageFile || loading} className="full-width" style={{ marginTop: '20px' }}>
                                {loading ? 'Submitting...' : 'Submit Donation'}
                            </button>
                        </form>
                        <p className="message" style={{ color: getStatusInfo('Approved').color }}>{postMessage}</p>
                    </div>
                );

            case 'history':
                return (
                    <div className="section history-status">
                        <h3>Donation Status & History</h3>

                        {donationHistory.length === 0 ? (
                            <p className="muted" style={{ textAlign: 'center', padding: '40px' }}>No donations recorded yet. Post your first donation!</p>
                        ) : (
                            <table style={{ width: '100%', tableLayout: 'fixed' }}>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Food/Qty</th>
                                        <th>Status</th>
                                        <th>Volunteer</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {donationHistory.map(d => {
                                        const status = getStatusInfo(d.status);
                                        return (
                                            <tr key={d._id}>
                                                <td>{d.date}</td>
                                                <td>{d.foodType} ({d.quantity})</td>
                                                <td>
                                                    <span style={{ color: status.color, fontWeight: 'bold' }}>
                                                        {status.text}
                                                    </span>
                                                </td>
                                                <td>{d.assignedVolunteer || 'N/A'}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="dashboard donor-bg">
            <h2 style={{ color: '#004d40' }}>👋 Welcome, {user?.name} (Donor)</h2>
            <p className="muted">Your dashboard to manage and track your surplus food contributions.</p>

            {/* --- Tabs/Navigation Header --- */}
            <div className="tabs-navigation">
                <button
                    onClick={() => setActiveTab('donate')}
                    className={`tab ${activeTab === 'donate' ? 'active' : ''}`}
                >
                    Post New Donation
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`tab ${activeTab === 'history' ? 'active' : ''}`}
                >
                    Donation History
                </button>
            </div>

            {/* --- Tab Content --- */}
            <div className="dashboard-content-single">
                {renderTabContent()}
            </div>
        </div>
    );
};

export default DonorDashboard;