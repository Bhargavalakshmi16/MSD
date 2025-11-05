// src/pages/Login.js
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import './Login.css';

const API_BASE_URL = '/api/auth';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Donor');
    const [vehicleInfo, setVehicleInfo] = useState('');
    const [message, setMessage] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleAuth = async (e) => {
        e.preventDefault();
        setMessage('Processing...');

        try {
            const endpoint = isLogin ? '/login' : '/register';
            const payload = isLogin
                ? { email, password }
                : {
                    name,
                    email,
                    password,
                    role,
                    // Only send vehicleInfo if role is Volunteer
                    vehicleInfo: role === 'Volunteer' ? vehicleInfo : undefined
                };

            const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload);

            const userData = response.data;
            login(userData);

            // Navigate to role-specific dashboard (e.g., /donordashboard)
            const roleSlug = userData.role.toLowerCase().replace(/\s/g, '');
            const destination = `/${roleSlug}dashboard`;
            navigate(destination);

        } catch (error) {
            console.error('Auth error:', error.response?.data?.msg || error.message);
            setMessage(error.response?.data?.msg || 'Authentication failed. Check credentials/role.');
        }
    };

    return (
        <div className="auth-container">
            <h2>{isLogin ? 'Secure Login' : 'Create Account'}</h2>
            <form onSubmit={handleAuth} className="auth-form">
                {!isLogin && (
                    <>
                        <input type="text" placeholder="Full Name *" value={name} onChange={(e) => setName(e.target.value)} required />
                        <select value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="Donor">Donor</option>
                            <option value="Volunteer">Volunteer</option>
                            <option value="Food Quality Checker">Food Quality Checker</option>
                            <option value="Organization">Organization (NGO/Home)</option>
                        </select>
                    </>
                )}
                <input type="email" placeholder="Email Address *" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input type="password" placeholder="Password (min 6 characters) *" value={password} onChange={(e) => setPassword(e.target.value)} required />

                {!isLogin && role === 'Volunteer' && (
                    <input type="text" placeholder="Vehicle Information (Plate/Type) *" value={vehicleInfo} onChange={(e) => setVehicleInfo(e.target.value)} required />
                )}

                <button type="submit" className="auth-button">
                    {isLogin ? 'Log In' : 'Sign Up'}
                </button>

                <p className="admin-note">
                    *Admin accounts are created manually for security.*
                </p>
                <p className="auth-message">{message}</p>
            </form>
            <p className="toggle-link" onClick={() => { setIsLogin(!isLogin); setMessage(''); }}>
                {isLogin ? 'Need an account? Register here.' : 'Already have an account? Log In here.'}
            </p>
        </div>
    );
};

export default Login;