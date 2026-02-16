// Admin Dashboard Script
let allContacts = [];
let allMeetings = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check if logged in
    const adminToken = localStorage.getItem('adminToken');
    const adminEmail = localStorage.getItem('adminEmail');

    if (!adminToken) {
        window.location.href = '/admin';
        return;
    }

    // Set user email
    document.getElementById('user-email').textContent = adminEmail;

    // Wait for Firebase to initialize
    waitForFirebase();

    // Setup menu items
    setupMenuItems();

    // Setup logout
    document.getElementById('logout-btn').addEventListener('click', logout);

    // Setup search
    document.getElementById('contacts-search').addEventListener('input', filterContacts);
    document.getElementById('meetings-search').addEventListener('input', filterMeetings);

    // Setup modal close
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('detail-modal');
        if (e.target === modal) {
            closeModal();
        }
    });
});

// Wait for Firebase to be ready
function waitForFirebase() {
    if (window.firebaseUtils) {
        loadContacts();
        loadMeetings();
        loadStats();
        loadSettings();
    } else {
        setTimeout(waitForFirebase, 100);
    }
}

// Load contacts from Firebase
async function loadContacts() {
    try {
        console.log("Loading contacts...");
        if (window.firebaseUtils && window.firebaseUtils.getContacts) {
            allContacts = await window.firebaseUtils.getContacts();
            console.log("Contacts loaded:", allContacts.length);
            displayContacts(allContacts);
        } else {
            console.error("Firebase utils not available");
        }
    } catch (error) {
        console.error('Error loading contacts:', error);
    }
}

// Load meetings from Firebase
async function loadMeetings() {
    try {
        console.log("Loading meetings...");
        if (window.firebaseUtils && window.firebaseUtils.getMeetings) {
            allMeetings = await window.firebaseUtils.getMeetings();
            console.log("Meetings loaded:", allMeetings.length);
            displayMeetings(allMeetings);
        } else {
            console.error("Firebase utils not available");
        }
    } catch (error) {
        console.error('Error loading meetings:', error);
    }
}

// Load statistics
async function loadStats() {
    try {
        console.log("Loading statistics...");
        if (window.firebaseUtils) {
            const contacts = await window.firebaseUtils.getContacts();
            const meetings = await window.firebaseUtils.getMeetings();

            document.getElementById('total-contacts').textContent = contacts.length;
            document.getElementById('total-meetings').textContent = meetings.length;

            const pendingMeetings = meetings.filter(m => m.status === 'pending').length;
            document.getElementById('pending-meetings').textContent = pendingMeetings;

            // This month count
            const now = new Date();
            const thisMonth = contacts.filter(c => {
                if (c.timestamp) {
                    const date = c.timestamp.toDate ? c.timestamp.toDate() : new Date(c.timestamp);
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                }
                return false;
            }).length;
            document.getElementById('this-month').textContent = thisMonth;

            // Recent activity
            displayRecentActivity(contacts, meetings);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Display contacts in table
function displayContacts(contacts) {
    const contactsList = document.getElementById('contacts-list');

    if (contacts.length === 0) {
        contactsList.innerHTML = '<p class="empty-message">No contacts found</p>';
        return;
    }

    let html = '<div class="table-header"><div>Name</div><div>Email</div><div>Status</div><div>Actions</div></div>';

    contacts.forEach(contact => {
        const statusClass = contact.status === 'new' ? 'status-new' : (contact.status === 'read' ? 'status-read' : 'status-resolved');
        html += `
            <div class="table-row">
                <div>${contact.name || 'N/A'}</div>
                <div>${contact.email || 'N/A'}</div>
                <div><span class="status-badge ${statusClass}">${contact.status || 'new'}</span></div>
                <div class="action-buttons">
                    <button class="view-button" onclick="viewContactDetail('${contact.id}')">View</button>
                    <button class="delete-button" onclick="deleteContact('${contact.id}')">Delete</button>
                </div>
            </div>
        `;
    });

    contactsList.innerHTML = html;
}

// Display meetings in table
function displayMeetings(meetings) {
    const meetingsList = document.getElementById('meetings-list');

    if (meetings.length === 0) {
        meetingsList.innerHTML = '<p class="empty-message">No meetings found</p>';
        return;
    }

    let html = '<div class="table-header"><div>Name</div><div>Date</div><div>Status</div><div>Actions</div></div>';

    meetings.forEach(meeting => {
        const statusClass = meeting.status === 'pending' ? 'status-pending' : (meeting.status === 'confirmed' ? 'status-confirmed' : 'status-completed');
        html += `
            <div class="table-row">
                <div>${meeting.full_name || 'N/A'}</div>
                <div>${meeting.meeting_date || 'N/A'}</div>
                <div><span class="status-badge ${statusClass}">${meeting.status || 'pending'}</span></div>
                <div class="action-buttons">
                    <button class="view-button" onclick="viewMeetingDetail('${meeting.id}')">View</button>
                    <button class="delete-button" onclick="deleteMeeting('${meeting.id}')">Delete</button>
                </div>
            </div>
        `;
    });

    meetingsList.innerHTML = html;
}

// Display recent activity
function displayRecentActivity(contacts, meetings) {
    const recentList = document.getElementById('recent-list');
    const allItems = [];

    contacts.forEach(c => {
        allItems.push({
            type: 'contact',
            name: c.name,
            message: `New contact from ${c.name}`,
            time: c.timestamp
        });
    });

    meetings.forEach(m => {
        allItems.push({
            type: 'meeting',
            name: m.full_name,
            message: `Meeting request from ${m.full_name}`,
            time: m.timestamp
        });
    });

    // Sort by time (newest first)
    allItems.sort((a, b) => {
        const timeA = a.time ? (a.time.toDate ? a.time.toDate() : new Date(a.time)) : new Date(0);
        const timeB = b.time ? (b.time.toDate ? b.time.toDate() : new Date(b.time)) : new Date(0);
        return timeB - timeA;
    });

    if (allItems.length === 0) {
        recentList.innerHTML = '<p class="empty-message">No recent activity</p>';
        return;
    }

    let html = '';
    allItems.slice(0, 5).forEach(item => {
        const timeStr = item.time ? (item.time.toDate ? item.time.toDate().toLocaleString() : new Date(item.time).toLocaleString()) : 'N/A';
        html += `
            <div class="activity-item">
                <p><strong>${item.message}</strong></p>
                <p class="activity-time">${timeStr}</p>
            </div>
        `;
    });

    recentList.innerHTML = html;
}

// View contact detail
function viewContactDetail(contactId) {
    const contact = allContacts.find(c => c.id === contactId);
    if (!contact) return;

    const modal = document.getElementById('detail-modal');
    const modalBody = document.getElementById('modal-body');

    const timeStr = contact.timestamp ? (contact.timestamp.toDate ? contact.timestamp.toDate().toLocaleString() : new Date(contact.timestamp).toLocaleString()) : 'N/A';

    modalBody.innerHTML = `
        <h2>Contact Details</h2>
        <p><strong>Name:</strong> ${contact.name || 'N/A'}</p>
        <p><strong>Email:</strong> ${contact.email || 'N/A'}</p>
        <p><strong>Phone:</strong> ${contact.phone || 'N/A'}</p>
        <p><strong>Company:</strong> ${contact.company || 'N/A'}</p>
        <p><strong>Subject:</strong> ${contact.subject || 'N/A'}</p>
        <p><strong>Message:</strong> ${contact.message || 'N/A'}</p>
        <p><strong>Date:</strong> ${timeStr}</p>
        <p><strong>Status:</strong> 
            <select id="contact-status-select" onchange="updateContactStatus('${contact.id}', this.value)">
                <option value="new" ${contact.status === 'new' ? 'selected' : ''}>New</option>
                <option value="read" ${contact.status === 'read' ? 'selected' : ''}>Read</option>
                <option value="resolved" ${contact.status === 'resolved' ? 'selected' : ''}>Resolved</option>
            </select>
        </p>
        <div class="modal-actions">
            <button class="delete-button" onclick="deleteContact('${contact.id}'); closeModal();">Delete Contact</button>
        </div>
    `;

    modal.classList.add('active');
}

// View meeting detail
function viewMeetingDetail(meetingId) {
    const meeting = allMeetings.find(m => m.id === meetingId);
    if (!meeting) return;

    const modal = document.getElementById('detail-modal');
    const modalBody = document.getElementById('modal-body');

    const timeStr = meeting.timestamp ? (meeting.timestamp.toDate ? meeting.timestamp.toDate().toLocaleString() : new Date(meeting.timestamp).toLocaleString()) : 'N/A';

    modalBody.innerHTML = `
        <h2>Meeting Details</h2>
        <p><strong>Name:</strong> ${meeting.full_name || 'N/A'}</p>
        <p><strong>Email:</strong> ${meeting.email || 'N/A'}</p>
        <p><strong>Phone:</strong> ${meeting.phone || 'N/A'}</p>
        <p><strong>Company:</strong> ${meeting.company || 'N/A'}</p>
        <p><strong>Service Type:</strong> ${meeting.service_type || 'N/A'}</p>
        <p><strong>Meeting Date:</strong> ${meeting.meeting_date || 'N/A'}</p>
        <p><strong>Meeting Time:</strong> ${meeting.meeting_time || 'N/A'}</p>
        <p><strong>Project Details:</strong> ${meeting.project_details || 'N/A'}</p>
        <p><strong>Status:</strong> 
            <select id="meeting-status-select" onchange="updateMeetingStatus('${meeting.id}', this.value)">
                <option value="pending" ${meeting.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${meeting.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="completed" ${meeting.status === 'completed' ? 'selected' : ''}>Completed</option>
                <option value="cancelled" ${meeting.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
        </p>
        <p><strong>Submitted:</strong> ${timeStr}</p>
        <div class="modal-actions">
            <button class="delete-button" onclick="deleteMeeting('${meeting.id}'); closeModal();">Delete Meeting</button>
        </div>
    `;

    modal.classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('detail-modal').classList.remove('active');
}

// Filter contacts
function filterContacts() {
    const searchTerm = document.getElementById('contacts-search').value.toLowerCase();
    const filtered = allContacts.filter(c =>
        (c.name && c.name.toLowerCase().includes(searchTerm)) ||
        (c.email && c.email.toLowerCase().includes(searchTerm)) ||
        (c.subject && c.subject.toLowerCase().includes(searchTerm))
    );
    displayContacts(filtered);
}

// Filter meetings
function filterMeetings() {
    const searchTerm = document.getElementById('meetings-search').value.toLowerCase();
    const filtered = allMeetings.filter(m =>
        (m.full_name && m.full_name.toLowerCase().includes(searchTerm)) ||
        (m.email && m.email.toLowerCase().includes(searchTerm)) ||
        (m.service_type && m.service_type.toLowerCase().includes(searchTerm))
    );
    displayMeetings(filtered);
}

// Setup menu items
function setupMenuItems() {
    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all items
            menuItems.forEach(i => i.classList.remove('active'));

            // Add active class to clicked item
            this.classList.add('active');

            // Get section name
            const section = this.getAttribute('data-section');

            // Hide all sections
            document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));

            // Show selected section
            document.getElementById(section + '-section').classList.add('active');

            // Update page title
            const titles = {
                'overview': 'Dashboard Overview',
                'contacts': 'Contact Messages',
                'meetings': 'Meeting Requests',
                'settings': 'Settings'
            };
            document.getElementById('page-title').textContent = titles[section] || 'Dashboard';
        });
    });
}

// Logout
function logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminEmail');
    window.location.href = '/admin';
}

// Delete contact
async function deleteContact(contactId) {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    try {
        if (window.firebaseUtils && window.firebaseUtils.deleteContact) {
            const result = await window.firebaseUtils.deleteContact(contactId);
            if (result.success) {
                allContacts = allContacts.filter(c => c.id !== contactId);
                displayContacts(allContacts);
                loadStats();
                showNotification('Contact deleted successfully!', 'success');
            } else {
                showNotification('Error: ' + result.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
        showNotification('Error deleting contact', 'error');
    }
}

// Delete meeting
async function deleteMeeting(meetingId) {
    if (!confirm('Are you sure you want to delete this meeting?')) return;
    
    try {
        if (window.firebaseUtils && window.firebaseUtils.deleteMeeting) {
            const result = await window.firebaseUtils.deleteMeeting(meetingId);
            if (result.success) {
                allMeetings = allMeetings.filter(m => m.id !== meetingId);
                displayMeetings(allMeetings);
                loadStats();
                showNotification('Meeting deleted successfully!', 'success');
            } else {
                showNotification('Error: ' + result.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error deleting meeting:', error);
        showNotification('Error deleting meeting', 'error');
    }
}

// Update contact status
async function updateContactStatus(contactId, status) {
    try {
        if (window.firebaseUtils && window.firebaseUtils.updateContactStatus) {
            const result = await window.firebaseUtils.updateContactStatus(contactId, status);
            if (result.success) {
                const contact = allContacts.find(c => c.id === contactId);
                if (contact) contact.status = status;
                displayContacts(allContacts);
                showNotification('Status updated!', 'success');
            } else {
                showNotification('Error: ' + result.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error updating contact status:', error);
        showNotification('Error updating status', 'error');
    }
}

// Update meeting status
async function updateMeetingStatus(meetingId, status) {
    try {
        if (window.firebaseUtils && window.firebaseUtils.updateMeetingStatus) {
            const result = await window.firebaseUtils.updateMeetingStatus(meetingId, status);
            if (result.success) {
                const meeting = allMeetings.find(m => m.id === meetingId);
                if (meeting) meeting.status = status;
                displayMeetings(allMeetings);
                loadStats();
                showNotification('Status updated!', 'success');
            } else {
                showNotification('Error: ' + result.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error updating meeting status:', error);
        showNotification('Error updating status', 'error');
    }
}

// Save settings
async function saveSettings() {
    const settingsData = {
        company_name: document.getElementById('company-name').value,
        address: document.getElementById('company-address').value,
        phone: document.getElementById('company-phone').value,
        email: document.getElementById('company-email').value
    };
    
    try {
        if (window.firebaseUtils && window.firebaseUtils.saveSettings) {
            const result = await window.firebaseUtils.saveSettings(settingsData);
            if (result.success) {
                showNotification('Settings saved successfully!', 'success');
            } else {
                showNotification('Error: ' + result.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error saving settings:', error);
        showNotification('Error saving settings', 'error');
    }
}

// Load settings
async function loadSettings() {
    try {
        if (window.firebaseUtils && window.firebaseUtils.getSettings) {
            const settings = await window.firebaseUtils.getSettings();
            if (settings) {
                document.getElementById('company-name').value = settings.company_name || 'Software Lagbe';
                document.getElementById('company-address').value = settings.address || 'Basundhora R/A';
                document.getElementById('company-phone').value = settings.phone || '01302228993';
                document.getElementById('company-email').value = settings.email || 'info@softwarelagbe.com';
            }
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

// Update password
async function updatePassword() {
    const newPassword = document.getElementById('new-password').value;
    if (!newPassword) {
        showNotification('Please enter a new password', 'error');
        return;
    }
    
    if (newPassword.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    try {
        const adminEmail = localStorage.getItem('adminEmail') || 'admin@softwarelagbe.com';
        if (window.firebaseUtils && window.firebaseUtils.saveAdminCredentials) {
            const result = await window.firebaseUtils.saveAdminCredentials(adminEmail, newPassword);
            if (result.success) {
                document.getElementById('new-password').value = '';
                showNotification('Password updated successfully!', 'success');
            } else {
                showNotification('Error: ' + result.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error updating password:', error);
        showNotification('Error updating password', 'error');
    }
}

// Show notification
function showNotification(message, type) {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
