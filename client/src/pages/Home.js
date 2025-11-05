// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css'; // Will provide this CSS next

const Home = () => {
    return (
        <div className="home-container">
            {/* --- Hero Section (Based on Screenshot Sample) --- */}
            <section className="hero-section">
                <div className="hero-content">
                    <span className="hero-kicker">Community • Share • Reduce Waste</span>
                    <h1 className="hero-title">From Surplus to Plate — Quick. Fair. Safe.</h1>
                    <p className="hero-sub">
                        FeedForward is a smart redistribution platform connecting food donors with volunteers to supply high-need populations, including footpath dwellers, beggars, and handicapped individuals.
                    </p>
                    <div className="hero-actions">
                        <Link to="/login" className="hero-btn primary">Get Started</Link>
                        <a href="#mission" className="hero-btn secondary">Learn More</a>
                    </div>
                </div>
            </section>

            {/* --- Mission Section --- */}
            <section id="mission" className="mission-section">
                <div className="content-box">
                    <h2>Our Mission</h2>
                    <p>
                        Our objective is to reduce food waste and alleviate hunger by intelligently prioritizing distribution. All donated food is screened by a Food Quality Checker before dispatch.
                    </p>
                </div>
            </section>

            {/* --- Impact Section --- */}
            <section className="impact-section">
                <h2>Our Impact</h2>
                <div className="impact-grid">
                    <div className="impact-card">
                        <span className="impact-number">15,400</span>
                        <span className="impact-label">Meals Redistributed</span>
                    </div>
                    <div className="impact-card">
                        <span className="impact-number">85</span>
                        <span className="impact-label">Active Volunteers</span>
                    </div>
                    <div className="impact-card">
                        <span className="impact-number">3,200 kg</span>
                        <span className="impact-label">Waste Diverted</span>
                    </div>
                </div>
            </section>

            {/* --- Workflow Section --- */}
            <section className="workflow-section">
                <h2>How It Works</h2>
                <div className="workflow-steps">
                    <div className="step-card">
                        <div className="step-icon">1. 🍽️</div>
                        <h3>Donor Posts</h3>
                        <p>Food donation details (quantity, time, image) are submitted via the Donor Dashboard.</p>
                    </div>
                    <div className="step-card">
                        <div className="step-icon">2. 🔎</div>
                        <h3>Quality Check</h3>
                        <p>Volunteer transports food to the inspection center for approval by a Food Quality Checker.</p>
                    </div>
                    <div className="step-card">
                        <div className="step-icon">3. 🚚</div>
                        <h3>Dispatch & Route</h3>
                        <p>Admin assigns delivery based on priority (footpath dwellers) and shortest route calculated by maps API.</p>
                    </div>
                    <div className="step-card">
                        <div className="step-icon">4. 🏠</div>
                        <h3>Secondary Storage</h3>
                        <p>Leftover food is refrigerated and prioritized for pre-booked Orphanages/Old-Age Homes.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;