// src/pages/Contact.js
import React, { useState } from "react";
import { Link } from 'react-router-dom';
import './Contact.css'; // New CSS file for styling the contact page

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Simulate form submission
        console.log('Contact form submitted:', formData);
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
    };

    return (
        <div className="contact-container">
            <div className="contact-header">
                <h1>Contact Our Team</h1>
                <p className="muted">Get in touch for support, partnership queries, or feedback.</p>
            </div>

            <div className="contact-grid">
                {/* Contact Information */}
                <div className="info-section">
                    <h3>General Info</h3>
                    <div className="info-item">
                        <span className="info-icon">📞</span>
                        <div>
                            <h4>Helpline</h4>
                            <p>+91 98765 43210</p>
                            <p className="small">24/7 for urgent food pickups</p>
                        </div>
                    </div>
                    <div className="info-item">
                        <span className="info-icon">✉️</span>
                        <div>
                            <h4>Email Support</h4>
                            <p>support@feedforward.org</p>
                            <p className="small">Response within 24 hours</p>
                        </div>
                    </div>
                    <div className="info-item">
                        <span className="info-icon">📍</span>
                        <div>
                            <h4>Headquarters</h4>
                            <p>Guntur, Andhra Pradesh, India</p>
                            <p className="small">Main dispatch and admin hub</p>
                        </div>
                    </div>
                </div>

                {/* Contact Form */}
                <div className="form-section">
                    <h3>Send a Message</h3>
                    {submitted && (
                        <div className="success-message">
                            ✅ Message sent! We will contact you shortly.
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <input type="text" name="name" placeholder="Your Name *" value={formData.name} onChange={handleChange} required />
                        <input type="email" name="email" placeholder="Your Email *" value={formData.email} onChange={handleChange} required />
                        <input type="text" name="subject" placeholder="Subject (e.g., Volunteer Query, Donation issue) *" value={formData.subject} onChange={handleChange} required />
                        <textarea name="message" placeholder="Your Message *" value={formData.message} onChange={handleChange} rows="5" required />
                        <button type="submit" className="submit-btn">
                            Send Message
                        </button>
                    </form>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
                <h2>Quick Actions</h2>
                <Link to="/login" className="action-btn">Become a Donor</Link>
                <Link to="/login" className="action-btn">Join as Volunteer</Link>
                <Link to="/login" className="action-btn">Register NGO/Home</Link>
            </div>
        </div>
    );
};

export default Contact;