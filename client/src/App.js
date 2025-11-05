// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home'; // NEW IMPORT
import FAQ from './pages/FAQ'; // NEW IMPORT
import Contact from './pages/Contact'; // NEW IMPORT
import Login from './pages/Login';
import DonorDashboard from './pages/DonorDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import CheckerDashboard from './pages/CheckerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import OrganizationDashboard from './pages/OrganizationDashboard';
import './App.css';

// --- 1. AUTHENTICATION CONTEXT SETUP ---
const AuthContext = React.createContext(null);

// Custom Hook to manage global auth state (token, user role)
const useAuth = () => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [role, setRole] = useState(localStorage.getItem('role') || null);

    const login = (userData) => {
        const { token, role, name } = userData;
        localStorage.setItem('token', token);
        localStorage.setItem('role', role);
        localStorage.setItem('name', name);
        setToken(token);
        setRole(role);
        setUser({ name, role });
    };

    const logout = () => {
        localStorage.clear();
        setToken(null);
        setRole(null);
        setUser(null);
    };

    useEffect(() => {
        // Hydrate user state on initial load
        if (token && role) {
            setUser({ name: localStorage.getItem('name'), role: role });
        }
    }, [token, role]);

    return { user, token, role, login, logout };
};

// --- 2. PRIVATE ROUTE / ROLE-BASED ACCESS CONTROL (RBAC) ---
const PrivateRoute = ({ children, allowedRoles }) => {
    const { role, token } = useAuth();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const roleSlug = role.toLowerCase().replace(/\s/g, '');

    if (!allowedRoles.includes(role)) {
        return <Navigate to={`/${roleSlug}dashboard`} replace />;
    }

    return children;
};


function App() {
    const auth = useAuth();

    return (
        <AuthContext.Provider value={auth}>
            <Router>
                <Header />
                <main className="main-content">
                    <Routes>
                        {/* Static Pages */}
                        <Route path="/" element={<Home />} />
                        <Route path="/faq" element={<FAQ />} />
                        <Route path="/contact" element={<Contact />} />

                        {/* Auth Page */}
                        <Route path="/login" element={<Login />} />

                        {/* Protected Dashboards */}
                        <Route path="/donordashboard" element={
                            <PrivateRoute allowedRoles={['Donor']}>
                                <DonorDashboard />
                            </PrivateRoute>
                        } />
                        <Route path="/volunteerdashboard" element={
                            <PrivateRoute allowedRoles={['Volunteer']}>
                                <VolunteerDashboard />
                            </PrivateRoute>
                        } />
                        <Route path="/foodqualitycheckerdashboard" element={
                            <PrivateRoute allowedRoles={['Food Quality Checker']}>
                                <CheckerDashboard />
                            </PrivateRoute>
                        } />
                        <Route path="/organizationdashboard" element={
                            <PrivateRoute allowedRoles={['Organization']}>
                                <OrganizationDashboard />
                            </PrivateRoute>
                        } />
                        <Route path="/admindashboard" element={
                            <PrivateRoute allowedRoles={['Admin']}>
                                <AdminDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="*" element={<h2 style={{ textAlign: 'center' }}>404 Not Found</h2>} />
                    </Routes>
                </main>
            </Router>
        </AuthContext.Provider>
    );
}

export { AuthContext };
export default App;