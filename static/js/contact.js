// Contact Form Submission
function initContactForm() {
    const contactForm = document.getElementById('contact-form-page');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('contact-name').value,
                email: document.getElementById('contact-email').value,
                phone: document.getElementById('contact-phone').value,
                company: document.getElementById('contact-company').value,
                subject: document.getElementById('contact-subject').value,
                message: document.getElementById('contact-message').value
            };

            const messageDiv = document.getElementById('contact-form-message');
            
            try {
                // Use client-side Firebase
                if (window.firebaseUtils && window.firebaseUtils.addContact) {
                    const result = await window.firebaseUtils.addContact(formData);
                    if (result.success) {
                        messageDiv.textContent = 'Message sent successfully! We\'ll get back to you soon.';
                        messageDiv.className = 'success';
                        e.target.reset();
                        setTimeout(() => {
                            messageDiv.textContent = '';
                            messageDiv.className = '';
                        }, 5000);
                    } else {
                        messageDiv.textContent = result.message || 'Something went wrong';
                        messageDiv.className = 'error';
                    }
                } else {
                    messageDiv.textContent = 'Firebase not ready. Please try again.';
                    messageDiv.className = 'error';
                }
            } catch (error) {
                console.error("Error:", error);
                messageDiv.textContent = 'Error sending message. Please try again.';
                messageDiv.className = 'error';
            }
        });
    }
}

// Wait for Firebase to be ready
if (window.waitForFirebase) {
    window.waitForFirebase(initContactForm);
} else {
    // Fallback if firebase-ready.js hasn't loaded
    setTimeout(initContactForm, 2000);
}

// FAQ Accordion
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    const toggle = item.querySelector('.faq-toggle');

    question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all other items
        faqItems.forEach(otherItem => {
            otherItem.classList.remove('active');
            otherItem.querySelector('.faq-answer').style.maxHeight = null;
            otherItem.querySelector('.faq-toggle').textContent = '+';
        });

        // Toggle current item
        if (!isActive) {
            item.classList.add('active');
            answer.style.maxHeight = answer.scrollHeight + 'px';
            toggle.textContent = '−';
        }
    });
});

// Animate elements on scroll
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.info-card, .faq-item, .social-link-large, .side-info-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s, transform 0.6s';
    observer.observe(el);
});
