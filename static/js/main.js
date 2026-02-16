// 3D Background Animation
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.z = Math.random() * 1000;
        this.vz = 2;
    }

    update() {
        this.z -= this.vz;
        if (this.z <= 0) {
            this.z = 1000;
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
        }
    }

    draw() {
        const scale = 1000 / (1000 + this.z);
        const x2d = (this.x - canvas.width / 2) * scale + canvas.width / 2;
        const y2d = (this.y - canvas.height / 2) * scale + canvas.height / 2;
        const size = (1 - this.z / 1000) * 3;

        ctx.fillStyle = `rgba(99, 102, 241, ${1 - this.z / 1000})`;
        ctx.beginPath();
        ctx.arc(x2d, y2d, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

const particles = Array.from({ length: 200 }, () => new Particle());

function animate() {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    requestAnimationFrame(animate);
}

animate();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Counter Animation
const animateCounter = (element) => {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;

    const updateCounter = () => {
        current += increment;
        if (current < target) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };

    updateCounter();
};

// Intersection Observer for animations
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            if (entry.target.classList.contains('stat-number')) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.stat-number, .service-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s, transform 0.6s';
    observer.observe(el);
});

// Contact Form Submission (for index.html)
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: e.target.name.value,
        email: e.target.email.value,
        message: e.target.message.value
    };

    const messageDiv = document.getElementById('form-message');
    
    try {
        // Use client-side Firebase directly
        if (window.firebaseUtils && window.firebaseUtils.addContact) {
            const result = await window.firebaseUtils.addContact(formData);
            
            if (result.success) {
                messageDiv.textContent = result.message;
                messageDiv.className = 'success';
                e.target.reset();
            } else {
                messageDiv.textContent = result.message || 'Something went wrong';
                messageDiv.className = 'error';
            }
        } else {
            // Fallback to backend API if Firebase not ready
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            const result = await response.json();
            
            if (result.success) {
                messageDiv.textContent = result.message;
                messageDiv.className = 'success';
                e.target.reset();
            } else {
                messageDiv.textContent = result.message || 'Something went wrong';
                messageDiv.className = 'error';
            }
        }
    } catch (error) {
        console.error('Error sending message:', error);
        messageDiv.textContent = 'Error sending message. Please try again.';
        messageDiv.className = 'error';
    }

    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = '';
    }, 5000);
    });
}

// Schedule Meeting Modal (only on index.html)
const modal = document.getElementById('schedule-modal');
const scheduleBtn = document.getElementById('schedule-btn');
const closeBtn = document.querySelector('.close');
const scheduleForm = document.getElementById('schedule-form');

if (scheduleBtn && modal && closeBtn) {
    scheduleBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Schedule Form Submission
if (scheduleForm) {
    scheduleForm.addEventListener('submit', async (e) => {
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
        // Use client-side Firebase directly
        if (window.firebaseUtils && window.firebaseUtils.addMeeting) {
            const result = await window.firebaseUtils.addMeeting(formData);
            
            if (result.success) {
                messageDiv.textContent = 'Meeting scheduled successfully! We\'ll contact you soon.';
                messageDiv.className = 'success';
                e.target.reset();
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
            // Fallback to backend API if Firebase not ready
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
                e.target.reset();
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
        console.error('Error scheduling meeting:', error);
        messageDiv.textContent = 'Error scheduling meeting. Please try again.';
        messageDiv.className = 'error';
    }
    });
}

// 3D Card Tilt Effect
document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// Parallax Effect
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.floating-cube, .rotating-sphere');
    
    parallaxElements.forEach(el => {
        const speed = 0.5;
        el.style.transform = `translateY(${scrolled * speed}px)`;
    });
});
