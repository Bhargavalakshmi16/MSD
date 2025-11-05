// src/pages/VolunteerDashboard.js
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import './Dashboard.css';

const API_BASE_URL = '/api/donations';
const MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY"; // NOTE: Replace with your actual key from .env

const VolunteerDashboard = () => {
    const { user, token } = useContext(AuthContext);

    const [activeTab, setActiveTab] = useState('available');
    const [availableDonations, setAvailableDonations] = useState([]);
    const [activeDelivery, setActiveDelivery] = useState(null);
    const [deliveryHistory, setDeliveryHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchData();
    }, [token]);

    const fetchData = async () => {
        setLoading(true);
        setMessage('Fetching dashboard data...');
        try {
            // 1. Fetch Approved Donations (Items passed inspection, ready for pickup/delivery assignment)
            const approvedResponse = await axios.get(`${API_BASE_URL}/approved-list`, {
                headers: { 'x-auth-token': token }
            });
            setAvailableDonations(approvedResponse.data);

            // Mock Data for Active Delivery and History (In a real app, this is fetched via /deliveries/volunteer/:id)
            setActiveDelivery({
                id: 'DEL-201',
                donationId: 'd4',
                destination: 'High-Need Area C (Footpath Dwellers)',
                routeData: {
                    distance: '2.5 km',
                    duration: '8 mins',
                    routePath: 'Mock Polyline Data' // This would be the encoded path from Google Maps
                },
                status: 'Assigned',
                // Mock donor info needed for map start point (Inspection Center)
                donorLocation: '28.6139, 77.2090'
            });

            setDeliveryHistory([
                { id: 'DEL-101', food: 'Pizza', status: 'Completed', date: '2025-10-20' },
                { id: 'DEL-102', food: 'Soup', status: 'Completed', date: '2025-10-18' },
            ]);

            if (approvedResponse.data.length > 0) {
                setMessage(`🔔 NEW DONATIONS AVAILABLE! (${approvedResponse.data.length} ready for assignment)`);
            } else {
                setMessage('Dashboard updated. No new assignments currently.');
            }

        } catch (error) {
            console.error('Fetch error:', error);
            setMessage(`Error fetching data: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    // ACTION: Opens Google Maps or a map interface with the calculated route
    const handleViewMap = (delivery) => {
        const origin = 'Inspection Center';
        const destination = delivery.destination;
        alert(`Routing Request: Origin (${origin}) to Destination (${destination}). Distance: ${delivery.routeData.distance}. (Using Google Maps Directions API URL)`);

        // In a real application, you would generate a URL using the routePath polyline data
        // Example URL Generation (Mock):
        // const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${delivery.donorLocation}&destination=${delivery.destination}&travelmode=driving`;
        // window.open(mapsUrl, '_blank');
    };

    // ACTION: Volunteer marks the delivery as complete
    const handleCompleteDelivery = (deliveryId) => {
        const confirm = window.confirm("Mark this delivery as COMPLETED? This updates Admin analytics.");
        if (!confirm) return;

        // API call to update delivery status
        setMessage(`Marking delivery ${deliveryId} as completed...`);
        // Mock API success:
        setTimeout(() => {
            setActiveDelivery(null);
            setDeliveryHistory(prev => [{ id: deliveryId, food: activeDelivery.donationId, status: 'Completed', date: new Date().toISOString().split('T')[0] }, ...prev]);
            setMessage(`Delivery ${deliveryId} successfully completed!`);
        }, 1000);
    };

    // ACTION: Volunteer picks up the item from the Inspection Center (Admin assigns it first)
    const handlePickupConfirmation = () => {
        // This is a status update to signal that the volunteer has left the center.
        setActiveDelivery(prev => ({ ...prev, status: 'En Route Dropoff' }));
        setMessage('Status updated: En Route to High-Need Area.');
    };

    // --- Render Functions ---
    const renderActiveDelivery = () => {
        if (!activeDelivery) {
            return (
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                    <p className="muted">No active deliveries assigned yet.</p>
                </div>
            );
        }

        const statusColor = activeDelivery.status === 'Assigned' ? '#2196F3' : '#4CAF50';

        return (
            <div className="section active-delivery">
                <h4 style={{ color: statusColor }}>
                    {activeDelivery.status === 'Assigned' ? '📦 Ready for Pickup at Inspection Center' : '🚚 En Route to Dropoff'}
                </h4>

                <p><strong>Assignment ID:</strong> {activeDelivery.id}</p>
                <p><strong>Destination Priority Area:</strong> {activeDelivery.destination}</p>

                <div className="map-placeholder" style={{ margin: '15px 0', padding: '10px', background: '#f5f5f5', border: '1px solid #ddd' }}>
                    Distance: {activeDelivery.routeData.distance} | Duration: {activeDelivery.routeData.duration}
                    <button
                        onClick={() => handleViewMap(activeDelivery)}
                        className="approve-btn"
                        style={{ marginLeft: '15px', padding: '5px 15px' }}
                    >
                        View Shortest Route (Maps)
                    </button>
                </div>

                {activeDelivery.status === 'Assigned' ? (
                    <button onClick={handlePickupConfirmation} className="approve-btn" style={{ background: '#FF9800' }}>
                        Confirm Pickup from Center
                    </button>
                ) : (
                    <button onClick={() => handleCompleteDelivery(activeDelivery.id)} className="approve-btn">
                        ✅ Complete Delivery
                    </button>
                )}

            </div>
        );
    };


    const renderTabContent = () => {
        if (loading) return <p style={{ textAlign: 'center', padding: '50px' }}>Loading dashboard data...</p>;

        switch (activeTab) {
            case 'available':
                return (
                    <div className="section">
                        <h3>Available Approved Donations (Passed Quality Check)</h3>
                        {availableDonations.length === 0 ? (
                            <p className="muted" style={{ padding: '20px' }}>No approved donations currently waiting for Admin assignment.</p>
                        ) : (
                            <table style={{ width: '100%' }}>
                                <thead>
                                    <tr><th>ID</th><th>Food Type</th><th>Quantity</th><th>Donor</th></tr>
                                </thead>
                                <tbody>
                                    {availableDonations.map(d => (
                                        <tr key={d._id}>
                                            <td>{d._id.substring(d._id.length - 4)}</td>
                                            <td>{d.foodType}</td>
                                            <td>{d.quantity}</td>
                                            <td>Donor Name</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <p className="muted" style={{ marginTop: '20px' }}>
                            *These items are ready for delivery once assigned by the Admin. You will receive a notification.*
                        </p>
                    </div>
                );
            case 'active':
                return (
                    <div className="section">
                        <h3>Ongoing Delivery Updates</h3>
                        {renderActiveDelivery()}
                    </div>
                );
            case 'history':
                return (
                    <div className="section">
                        <h3>Delivery History</h3>
                        <table style={{ width: '100%' }}>
                            <thead>
                                <tr><th>ID</th><th>Food</th><th>Status</th><th>Date</th></tr>
                            </thead>
                            <tbody>
                                {deliveryHistory.map(d => (
                                    <tr key={d.id}>
                                        <td>{d.id}</td>
                                        <td>{d.food}</td>
                                        <td style={{ color: '#00796b', fontWeight: 'bold' }}>{d.status}</td>
                                        <td>{d.date || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="dashboard volunteer-bg">
            <h2 style={{ color: '#004d40' }}>🛵 Welcome, {user?.name} (Volunteer)</h2>
            <p className="muted">Your pin: V-789. Access available assignments and track ongoing routes.</p>

            <div className="tabs-navigation">
                <button
                    onClick={() => setActiveTab('available')}
                    className={`tab ${activeTab === 'available' ? 'active' : ''}`}
                >
                    Available Assignments
                </button>
                <button
                    onClick={() => setActiveTab('active')}
                    className={`tab ${activeTab === 'active' ? 'active' : ''}`}
                >
                    Active Delivery
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`tab ${activeTab === 'history' ? 'active' : ''}`}
                >
                    Delivery History
                </button>
            </div>

            <p className="message" style={{ color: availableDonations.length > 0 ? '#4CAF50' : '#888' }}>
                {message}
            </p>

            <div className="dashboard-content-single">
                {renderTabContent()}
            </div>
        </div>
    );
};

export default VolunteerDashboard;