// src/pages/FAQ.js
import React, { useState } from "react";
import './FAQ.css'; // New CSS file for styling the FAQ

function FAQ() {
    const [openFAQ, setOpenFAQ] = useState(null);

    // Comprehensive list of FAQs related to the FeedForward platform
    const faqs = [
        {
            id: 1,
            question: "How does the Food Quality Check (FQC) process work?",
            answer: "All food must first be transported by a Volunteer to a designated Inspection Center. A Food Quality Checker (FQC) inspects the food for safety, hygiene, and expiry time. Only food that passes the FQC is marked 'Approved' and made available for final dispatch by the Admin."
        },
        {
            id: 2,
            question: "How is food distribution prioritized?",
            answer: "Distribution follows a strict hierarchy: 1) High-need street populations (footpath dwellers, beggars, handicapped individuals) based on location and need severity. 2) If surplus remains, it is moved to refrigerated storage. 3) Stored food is then prioritized for pre-booked Orphanages and Old-Age Homes."
        },
        {
            id: 3,
            question: "Who can register as a Food Quality Checker?",
            answer: "Individuals with food safety or health backgrounds are preferred. They must register via the FQC role and operate at the designated inspection facility. The Admin must approve all FQC reports."
        },
        {
            id: 4,
            question: "What is required to post a donation?",
            answer: "Donors must provide the food type, quantity, the earliest safe expiry time, and a **photograph of the food**. The image is mandatory for the initial FQC assessment."
        },
        {
            id: 5,
            question: "How do Volunteers receive routing information?",
            answer: "Once the food is 'Approved' and the Admin assigns a delivery, the Volunteer's dashboard receives real-time routing data from the Google Maps API, showing the shortest path from the Inspection Center to the high-need area."
        },
        {
            id: 6,
            question: "Is there a minimum quantity for donations?",
            answer: "No minimum quantity is required! Every contribution helps. Small donations may be grouped for a single volunteer run."
        },
    ];

    const toggleFAQ = (id) => {
        setOpenFAQ(openFAQ === id ? null : id);
    };

    return (
        <div className="faq-container">
            <div className="faq-header">
                <h1>Frequently Asked Questions</h1>
                <p className="muted">Key insights into our logistics, safety, and priority system.</p>
            </div>

            <div className="faq-list">
                {faqs.map(faq => (
                    <div key={faq.id} className="faq-item">
                        <button
                            className={`faq-question ${openFAQ === faq.id ? 'active' : ''}`}
                            onClick={() => toggleFAQ(faq.id)}
                        >
                            <span>{faq.question}</span>
                            <span className="toggle-icon">{openFAQ === faq.id ? '▲' : '▼'}</span>
                        </button>
                        {openFAQ === faq.id && (
                            <div className="faq-answer">
                                <p>{faq.answer}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="help-box">
                <h3>Can't find your answer?</h3>
                <p>Contact our support team for urgent questions regarding food safety or delivery.</p>
                <Link to="/contact" className="contact-btn">Contact Support</Link>
            </div>
        </div>
    );
}

export default FAQ;