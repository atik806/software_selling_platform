// Schedule Meeting Modal for Services Page
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('schedule-modal');
    const closeBtn = document.querySelector('.close');
    const scheduleForm = document.getElementById('schedule-form');

    if (!modal || !scheduleForm) {
        console.error('Modal or form not found');
        return;
    }

    // Make openScheduleModal globally available
    window.openScheduleModal = function() {
        if (modal) {
            modal.style.display = 'block';
        }
    };

    // Close modal
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Form submission
    scheduleForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            full_name: document.getElementById('full-name').value,
            company: document.getElementById('company').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            meeting_date: document.getElementById('meeting-date').value,
            meeting_time: document.getElementById('meeting-time').value,
            service_type: document.getElementById('service-type').value,
            project_details: document.getElementById('project-details').value
        };

        const messageDiv = document.getElementById('schedule-message');
        
        try {
            // Try to use client-side Firebase first
            if (window.firebaseUtils && window.firebaseUtils.addMeeting) {
                const result = await window.firebaseUtils.addMeeting(formData);
                if (result.success) {
                    messageDiv.textContent = 'Meeting scheduled successfully! We\'ll contact you soon.';
                    messageDiv.className = 'success';
                    scheduleForm.reset();
                    setTimeout(() => {
                        modal.style.display = 'none';
                        messageDiv.textContent = '';
                        messageDiv.className = '';
                    }, 2000);
                } else {
                    messageDiv.textContent = result.message || 'Something went wrong';
                    messageDiv.className = 'error';
                }
            } else {
                // Fallback to backend API
                const response = await fetch('/api/schedule-meeting', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();
                
                if (result.success) {
                    messageDiv.textContent = 'Meeting scheduled successfully! We\'ll contact you soon.';
                    messageDiv.className = 'success';
                    scheduleForm.reset();
                    setTimeout(() => {
                        modal.style.display = 'none';
                        messageDiv.textContent = '';
                        messageDiv.className = '';
                    }, 2000);
                } else {
                    messageDiv.textContent = result.message || 'Something went wrong';
                    messageDiv.className = 'error';
                }
            }
        } catch (error) {
            messageDiv.textContent = 'Error scheduling meeting. Please try again.';
            messageDiv.className = 'error';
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

document.querySelectorAll('.service-detail-card, .process-step, .tech-category').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s, transform 0.6s';
    observer.observe(el);
});
