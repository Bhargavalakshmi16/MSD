// src/pages/OrganizationDashboard.js
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import './Dashboard.css';

const API_STORAGE_URL = '/api/admin/storage';

const OrganizationDashboard = () => {
    const { user, token } = useContext(AuthContext);
    const [availableFood, setAvailableFood] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    // Mock organization info (replace with real fetch later)
    const organizationName = user?.name || "Local NGO Hub";

    useEffect(() => {
        fetchAvailableFood();
    }, [token]);

    const fetchAvailableFood = async () => {
        setLoading(true);
        setMessage('Fetching available stored food...');
        try {
            // NOTE: In a real app, this API would fetch items in 'Refrigerator' status 
            // and filter based on booking/need. We use mock data here for the UI.
            setAvailableFood([
                { _id: 'S-001', foodType: 'Cooked Vegetables', quantity: 50, expiryDate: new Date(Date.now() + 86400000).toLocaleString() },
                { _id: 'S-002', foodType: 'Bread', quantity: 20, expiryDate: new Date(Date.now() + 172800000).toLocaleString() },
                { _id: 'S-003', foodType: 'Rice', quantity: 35, expiryDate: new Date(Date.now() + 36000000).toLocaleString() },
            ]);
            setMessage('List updated.');
        } catch (error) {
            setMessage(`Error fetching food list: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleRequestFood = async (itemId, foodType, quantity) => {
        const confirmation = window.confirm(`Request ${quantity} units of ${foodType}? This will send a request to the Admin.`);
        if (!confirmation) return;

        setMessage(`Sending request for ${foodType}...`);

        try {
            // This API call marks the item as 'Booked' and notifies admin
            const response = await axios.post(`${API_STORAGE_URL}/assign`,
                {
                    storageId: itemId,
                    assignedTo: organizationName
                },
                { headers: { 'x-auth-token': token } }
            );

            setMessage(`✅ Request successful! Admin notified: ${response.data.msg}`);
            // Remove item from available list after requesting
            setAvailableFood(availableFood.filter(item => item._id !== itemId));

        } catch (error) {
            setMessage(`❌ Request failed: ${error.response?.data?.msg || error.message}`);
        }
    };

    return (
        <div className="dashboard organization-bg">
            <h2>🏠 Welcome, {organizationName} (Recipient Organization)</h2>
            <p>Your role is to reserve surplus food from the refrigerated storage pool.</p>
            <hr />
            <div className="section">
                <h3>Available Refrigerated Food for Assignment</h3>
                <p className="message">{message}</p>

                {loading ? <p>Loading available food...</p> : availableFood.length === 0 ? (
                    <p>No food items are currently available in storage. Check back soon!</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Item ID</th>
                                <th>Food Type</th>
                                <th>Quantity (Meals)</th>
                                <th>Best Before</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {availableFood.map(item => (
                                <tr key={item._id}>
                                    <td>{item._id.substring(18)}</td>
                                    <td>{item.foodType}</td>
                                    <td>{item.quantity}</td>
                                    <td>{item.expiryDate}</td>
                                    <td>
                                        <button onClick={() => handleRequestFood(item._id, item.foodType, item.quantity)} className="approve-btn">
                                            Request Food
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default OrganizationDashboard;