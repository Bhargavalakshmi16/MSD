// src/components/Header.js
import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import './Header.css';

const Header = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Function to get the correct dashboard path slug
    const getDashboardPath = () => {
        if (!user || !user.role) return '/';
        const roleSlug = user.role.toLowerCase().replace(/\s/g, '');
        return `/${roleSlug}dashboard`;
    };

    return (
        <header className="header">
            <Link to="/" className="logo">
                <h1>FeedForward 🥗</h1>
            </Link>
            <nav className="nav-links">
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/faq" className="nav-link">FAQ</Link>
                <Link to="/contact" className="nav-link">Contact</Link>

                {user ? (
                    <div className="user-info">
                        <Link to={getDashboardPath()} className="nav-link dashboard-link">Dashboard</Link>
                        <button onClick={handleLogout} className="logout-btn">
                            Logout
                        </button>
                    </div>
                ) : (
                    <Link to="/login" className="login-link nav-link">Login / Register</Link>
                )}
            </nav>
        </header>
    );
};

export default Header;