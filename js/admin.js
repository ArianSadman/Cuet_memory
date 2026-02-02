document.addEventListener('DOMContentLoaded', () => {
    // Check if user is admin (Simple check for demo)
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || currentUser.role !== 'admin') {
        // In a real app, we'd redirect, but for this demo let's just log
        console.warn('Unauthorized access to admin panel');
    }

    // Initialize with some dummy data if localStorage is empty
    initializeDemoData();

    // Initialize Dashboard
    updateStats();
    loadPendingMemories();
    loadApprovedMemories();
    loadRejectedMemories();

    // Setup Section Switching
    setupNavigation();
});

function initializeDemoData() {
    if (!localStorage.getItem('memories')) {
        const dummyMemories = [
            {
                id: 1,
                title: "Dusk at the Lake",
                story: "The reflection of the sunset on the CUET lake is something I'll never forget. Many evenings spent here with friends talking about life.",
                author: "Anika Rahman",
                dept: "CSE '22",
                location: "CUET Lake",
                status: "pending",
                image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                title: "Night Study Sessions",
                story: "Final exams were tough, but the library nights made them bearable. Those coffee breaks at 3 AM were the best.",
                author: "Sakib Hassan",
                dept: "EEE '23",
                location: "Central Library",
                status: "approved",
                image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
                createdAt: new Date(Date.now() - 86400000).toISOString()
            }
        ];
        localStorage.setItem('memories', JSON.stringify(dummyMemories));
    }
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    const sections = document.querySelectorAll('.content-section');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');
    const sidebarClose = document.getElementById('sidebarClose');

    // Sidebar toggle for mobile
    if (menuToggle) {
        menuToggle.addEventListener('click', () => sidebar.classList.add('open'));
    }
    if (sidebarClose) {
        sidebarClose.addEventListener('click', () => sidebar.classList.remove('open'));
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.getAttribute('data-section');

            // Close sidebar on mobile after clicking
            sidebar.classList.remove('open');

            // Update active nav item
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Show target section
            sections.forEach(s => {
                s.classList.remove('active');
                if (s.id === targetSection) {
                    s.classList.add('active');
                }
            });
            
            // Re-load data based on section
            if (targetSection === 'dashboard') updateStats();
            if (targetSection === 'pending') loadPendingMemories();
            if (targetSection === 'approved') loadApprovedMemories();
            if (targetSection === 'rejected') loadRejectedMemories();
            if (targetSection === 'users') loadUsers();
        });
    });
}

function updateStats() {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const totalMemories = memories.length;
    const pendingMemories = memories.filter(m => m.status === 'pending').length;
    const registeredUsers = users.length;

    // Update the DOM elements (assuming we've added IDs to admin.html)
    const totalEl = document.getElementById('totalMemoriesCount');
    const pendingEl = document.getElementById('pendingMemoriesCount');
    const usersEl = document.getElementById('registeredUsersCount');

    if (totalEl) totalEl.textContent = totalMemories;
    if (pendingEl) pendingEl.textContent = pendingMemories;
    if (usersEl) usersEl.textContent = registeredUsers;

    // Update Sidebar Badge
    const badge = document.querySelector('.nav-badge');
    if (badge) {
        badge.textContent = pendingMemories;
        badge.style.display = pendingMemories > 0 ? 'flex' : 'none';
    }
}

function loadPendingMemories() {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const pending = memories.filter(m => m.status === 'pending');
    renderMemoriesList('pending', pending);
}

function loadApprovedMemories() {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const approved = memories.filter(m => m.status === 'approved');
    renderMemoriesList('approved', approved);
}

function loadRejectedMemories() {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const rejected = memories.filter(m => m.status === 'rejected');
    renderMemoriesList('rejected', rejected);
}

function loadUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tableBody = document.querySelector('#users .users-table tbody');
    if (!tableBody) return;

    if (users.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No registered users yet</td></tr>';
        return;
    }

    tableBody.innerHTML = users.map(user => {
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
        const memories = JSON.parse(localStorage.getItem('memories')) || [];
        const userMemoriesCount = memories.filter(m => m.author === user.name).length;
        
        return `
            <tr>
                <td>
                    <div class="user-cell">
                        <div class="user-avatar-sm">${initials}</div>
                        <span>${user.name}</span>
                    </div>
                </td>
                <td>${user.email}</td>
                <td>${user.dept ? user.dept.split(' ')[0] : 'N/A'}</td>
                <td>${user.dept ? user.dept.split(' ')[1] : 'N/A'}</td>
                <td><span class="count-badge">${userMemoriesCount}</span></td>
                <td>${formatDate(user.createdAt)}</td>
                <td>
                    <button class="btn-icon" title="Delete User" onclick="deleteUser('${user.email}')" style="color: #E74C3C;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function deleteUser(email) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users = users.filter(u => u.email !== email);
    localStorage.setItem('users', JSON.stringify(users));
    loadUsers();
    updateStats();
    showToast('User deleted successfully');
}

function formatDate(dateStr) {
    if (!dateStr) return 'Unknown';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderMemoriesList(sectionId, memories) {
    const container = document.querySelector(`#${sectionId} .memories-grid`);
    if (!container) return;

    if (memories.length === 0) {
        container.innerHTML = `
            <div class="no-data" style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-gray);">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                <h3>No ${sectionId} memories found</h3>
            </div>
        `;
        return;
    }

    container.innerHTML = memories.map(memory => `
        <div class="memory-card" data-id="${memory.id}">
            <div class="memory-image ${!memory.image ? 'no-image' : ''}">
                ${memory.image ? `<img src="${memory.image}" alt="Memory">` : '<div class="placeholder-icon">📷</div>'}
                <span class="memory-status ${memory.status}">${memory.status.charAt(0).toUpperCase() + memory.status.slice(1)}</span>
            </div>
            <div class="memory-content">
                <h3>${memory.title}</h3>
                <p class="memory-story">${memory.story}</p>
                <div class="memory-meta">
                    <div class="meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        <span>${memory.author || 'Anonymous'} • ${memory.dept || 'N/A'}</span>
                    </div>
                    <div class="meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>${formatTime(memory.createdAt)}</span>
                    </div>
                    <div class="meta-item">
                        <span>📍 ${memory.location || 'Custom Point'}</span>
                    </div>
                </div>
                <div class="memory-actions">
                    ${memory.status === 'pending' || memory.status === 'rejected' ? `
                        <button class="btn-approve" onclick="handleAction(${memory.id}, 'approved')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Approve
                        </button>
                    ` : ''}
                    ${memory.status === 'pending' || memory.status === 'approved' ? `
                        <button class="btn-reject" onclick="handleAction(${memory.id}, 'rejected')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                            Reject
                        </button>
                    ` : ''}
                    <button class="btn-delete" onclick="handleAction(${memory.id}, 'delete')" style="background: rgba(231, 76, 60, 0.1); color: #E74C3C; border: 1px solid rgba(231, 76, 60, 0.2); padding: 0.5rem; border-radius: 8px;">
                        🗑️
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function handleAction(memoryId, action) {
    let memories = JSON.parse(localStorage.getItem('memories')) || [];
    
    if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this memory?')) return;
        memories = memories.filter(m => m.id !== memoryId);
    } else {
        memories = memories.map(m => {
            if (m.id === memoryId) {
                return { ...m, status: action };
            }
            return m;
        });
    }

    localStorage.setItem('memories', JSON.stringify(memories));
    
    // Refresh UI
    updateStats();
    loadPendingMemories();
    loadApprovedMemories();
    loadRejectedMemories();
    
    // Show Feedback
    const messages = {
        'approved': 'Memory approved and published!',
        'rejected': 'Memory rejected',
        'delete': 'Memory deleted successfully'
    };
    showToast(messages[action] || 'Action completed');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');
    if (toast && toastMsg) {
        toastMsg.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
}

function formatTime(timestamp) {
    if (!timestamp) return 'Sometime ago';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString();
}
