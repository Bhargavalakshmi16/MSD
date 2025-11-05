import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';
import './Dashboard.css';

const API_BASE_URL = '/api/donations';
const INSPECTION_CENTER_LOCATION = 'Hyderabad Inspection Zone';

const CheckerDashboard = () => {
    const { token, user } = useContext(AuthContext);
    const [pendingInspections, setPendingInspections] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPendingInspections();
    }, [token]);

    const fetchPendingInspections = async () => {
        setLoading(true);
        try {
            // API call to /api/donations/inspection/list
            const response = await axios.get(`${API_BASE_URL}/inspection/list`, {
                headers: { 'x-auth-token': token }
            });
            setPendingInspections(response.data);
        } catch (error) {
            console.error('Fetch error:', error);
            setMessage('Error fetching pending inspections.');
        } finally {
            setLoading(false);
        }
    };

    const handleInspectionAction = async (donationId, result) => {
        const remarks = prompt(`Enter mandatory inspection remarks for ${result}:`);
        if (!remarks) {
            setMessage('Remarks are required for inspection.');
            return;
        }

        setMessage(`Processing ${result} for ${donationId.substring(18)}...`);

        try {
            // API call to /api/donations/inspection/process
            const response = await axios.post(`${API_BASE_URL}/inspection/process`,
                { donationId, result, remarks },
                {
                    headers: { 'x-auth-token': token }
                }
            );
            setMessage(response.data.msg);
            fetchPendingInspections(); // Refresh the list
        } catch (error) {
            setMessage(`❌ Error: ${error.response?.data?.msg || error.message}`);
        }
    };

    return (
        <div className="dashboard checker-bg">
            <h2>🔍 Food Quality Inspection Center</h2>
            <p className="muted">Welcome, {user?.name}. Location: **{INSPECTION_CENTER_LOCATION}**</p>
            <hr style={{ margin: '15px 0' }} />

            <div className="section inspection-list">
                <h3>Donations Awaiting Inspection ({pendingInspections.length})</h3>
                <p className="message">{message}</p>

                {loading ? <p>Loading...</p> :
                    pendingInspections.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '40px' }}>No donations currently awaiting inspection.</p>
                    ) : (
                        pendingInspections.map(donation => (
                            <div key={donation._id} className="inspection-card">
                                <p>
                                    **ID: {donation._id.substring(18)}** | Type: {donation.foodType} (x{donation.quantity})
                                </p>
                                <p className="small">Donor: {donation.donorId?.name || 'Unknown'} | Expiry: {new Date(donation.expiryTime).toLocaleString()}</p>

                                {/* NOTE: Image URL from Cloudinary */}
                                {donation.images && donation.images[0] && (
                                    <img src={donation.images[0]} alt="Food for Inspection" style={{ maxWidth: '150px', maxHeight: '150px', display: 'block', margin: '10px 0', borderRadius: '8px' }} />
                                )}

                                <div style={{ marginTop: '10px' }}>
                                    <button className="approve-btn" onClick={() => handleInspectionAction(donation._id, 'Approved')}>
                                        ✅ **Approve & Forward**
                                    </button>
                                    <button className="reject-btn" onClick={() => handleInspectionAction(donation._id, 'Rejected')}>
                                        ❌ Reject & Report
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
            </div>
        </div>
    );
};

export default CheckerDashboard;
