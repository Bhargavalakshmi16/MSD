import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import './Dashboard.css';

const API_BASE_URL = '/api/admin';
const API_DONATIONS_URL = '/api/donations';

const AdminDashboard = () => {
    const { user, token } = useContext(AuthContext);
    const [analytics, setAnalytics] = useState({});
    const [donationsAwaitingAssignment, setDonationsAwaitingAssignment] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [token]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Analytics
            const analyticsResponse = await axios.get(`${API_BASE_URL}/analytics`, {
                headers: { 'x-auth-token': token }
            });
            setAnalytics(analyticsResponse.data);

            // Fetch Approved Donations ready for assignment
            const assignmentResponse = await axios.get(`${API_DONATIONS_URL}/approved-list`, {
                headers: { 'x-auth-token': token }
            });
            setDonationsAwaitingAssignment(assignmentResponse.data.filter(d => d.status === 'Approved'));

            // Mock Fetch Volunteers (In a real app, you'd fetch active volunteers from /api/users/volunteers)
            setVolunteers([
                { id: 'V1', name: 'Priya Volunteer', vehicle: 'Scooter' },
                { id: 'V2', name: 'Ravi Sharma', vehicle: 'Car' }
            ]);

        } catch (error) {
            setMessage(`Error loading data: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleAssignDelivery = async (donationId, volunteerId) => {
        setMessage(`Assigning delivery for ${donationId.substring(18)}...`);
        try {
            // API call to assign delivery and calculate shortest route
            const response = await axios.post(`${API_DONATIONS_URL}/delivery/assign`,
                { donationId, volunteerId },
                { headers: { 'x-auth-token': token } }
            );

            setMessage(`✅ Delivery successfully assigned to Volunteer ID: ${volunteerId}. Route calculated.`);
            fetchData(); // Refresh lists
        } catch (error) {
            setMessage(`❌ Assignment failed: ${error.response?.data?.msg || error.message}`);
        }
    };

    const totalFoodSavedKg = analytics.totalFoodSavedKg || 0;

    return (
        <div className="dashboard admin-bg">
            <h2>👑 Admin Control Panel</h2>
            <p className="muted">Welcome, **{user?.name}**. Manage workflow and monitor impact.</p>
            <hr style={{ margin: '15px 0' }} />

            <p className="message">{message}</p>

            <div className="dashboard-content" style={{ flexDirection: 'column' }}>

                {/* --- ANALYTICS SUMMARY --- */}
                <div className="section analytics-summary">
                    <h3>System Analytics Overview</h3>
                    <div className="analytics-grid">
                        <div className="stat-box">Total Food Saved: **{totalFoodSavedKg} kg**</div>
                        <div className="stat-box">Approved Don.: **{analytics.approvedCount || 0}**</div>
                        <div className="stat-box">Rejected Don.: **{analytics.rejectedCount || 0}**</div>
                        <div className="stat-box">Active Volunteers: **{volunteers.length}**</div>
                    </div>
                </div>

                {/* --- ASSIGNMENT WORKFLOW --- */}
                <div className="section assignment-management" style={{ flex: 2 }}>
                    <h3>Dispatch Management (Awaiting Assignment: {donationsAwaitingAssignment.length})</h3>
                    {loading ? <p>Loading assignments...</p> : donationsAwaitingAssignment.length === 0 ? (
                        <p style={{ padding: '30px', textAlign: 'center', color: '#4CAF50' }}>All approved food is currently dispatched or delivered.</p>
                    ) : (
                        <table>
                            <thead>
                                <tr><th>ID</th><th>Food Type</th><th>Qty</th><th>Status</th><th>Action</th></tr>
                            </thead>
                            <tbody>
                                {donationsAwaitingAssignment.map(d => (
                                    <tr key={d._id}>
                                        <td>{d._id.substring(18)}</td>
                                        <td>{d.foodType}</td>
                                        <td>{d.quantity}</td>
                                        <td><span style={{ color: '#4CAF50', fontWeight: 'bold' }}>Approved</span></td>
                                        <td>
                                            <select
                                                onChange={(e) => handleAssignDelivery(d._id, e.target.value)}
                                                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                                                defaultValue=""
                                            >
                                                <option value="" disabled>Assign Volunteer</option>
                                                {volunteers.map(v => (
                                                    <option key={v.id} value={v.id}>{v.name} ({v.vehicle})</option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* --- STORAGE AND AREA MANAGEMENT (Placeholder) --- */}
            <div className="dashboard-content" style={{ marginTop: '30px', gap: '30px' }}>
                <div className="section" style={{ flex: 1 }}>
                    <h3>Storage/NGO Bookings</h3>
                    <p className="muted">Monitor refrigerated items and NGO requests here.</p>
                    <button style={{ marginTop: '10px' }}>View Storage Log</button>
                </div>
                <div className="section" style={{ flex: 1 }}>
                    <h3>User & Area Data</h3>
                    <p className="muted">Update high-need area populations and manage user verification.</p>
                    <button style={{ marginTop: '10px' }}>Manage Areas</button>
                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;
