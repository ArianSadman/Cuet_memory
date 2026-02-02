// ============================================
// USER DASHBOARD - CRUD OPERATIONS
// ============================================

let currentUser = null;
let userMemories = [];
let currentFilter = 'all';
let deleteMemoryId = null;

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeEventListeners();
    loadUserData();
    loadUserMemories();
    updateDashboard();
    showSection('dashboard');
});

// ============================================
// AUTHENTICATION CHECK
// ============================================
function checkAuthentication() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    displayUserInfo();
}

function displayUserInfo() {
    if (!currentUser) return;
    
    // Update sidebar user info
    document.getElementById('userName').textContent = currentUser.name || 'User';
    document.getElementById('userDept').textContent = currentUser.dept || 'Department';
    
    // Set user initials
    const initials = (currentUser.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase();
    document.getElementById('userInitials').textContent = initials;
    
    // Update profile form
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    document.getElementById('profileDept').value = currentUser.dept || '';
}

// ============================================
// LOAD USER DATA
// ============================================
function loadUserData() {
    // Load memories from localStorage
    const allMemories = JSON.parse(localStorage.getItem('memories')) || [];
    userMemories = allMemories.filter(m => m.userId === currentUser.email);
    
    // If no memories, create sample data
    if (userMemories.length === 0) {
        createSampleMemories();
    }
}

function createSampleMemories() {
    const sampleMemories = [
        {
            id: Date.now() + 1,
            userId: currentUser.email,
            title: "My First Day at CUET",
            location: "Zero Point",
            story: "Standing at Zero Point on my first day, looking at the beautiful campus, I knew this place would become my second home. The atmosphere was incredible!",
            image: null,
            status: "approved",
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: Date.now() + 2,
            userId: currentUser.email,
            title: "Late Night Library Sessions",
            location: "Central Library",
            story: "Countless nights spent at the Central Library preparing for exams. The quiet atmosphere and company of friends made it all worthwhile.",
            image: null,
            status: "pending",
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: Date.now() + 3,
            userId: currentUser.email,
            title: "Cricket Tournament Victory",
            location: "Cricket Field",
            story: "Our department won the inter-department cricket tournament! The energy, the cheers, the celebration - unforgettable!",
            image: null,
            status: "approved",
            date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    userMemories = sampleMemories;
    saveAllMemories();
}

function saveAllMemories() {
    const allMemories = JSON.parse(localStorage.getItem('memories')) || [];
    const otherMemories = allMemories.filter(m => m.userId !== currentUser.email);
    const updatedMemories = [...otherMemories, ...userMemories];
    localStorage.setItem('memories', JSON.stringify(updatedMemories));
}

// ============================================
// LOAD USER MEMORIES
// ============================================
function loadUserMemories() {
    updateStatistics();
    displayMemories();
    displayRecentActivity();
}

function updateStatistics() {
    const total = userMemories.length;
    const approved = userMemories.filter(m => m.status === 'approved').length;
    const pending = userMemories.filter(m => m.status === 'pending').length;
    const rejected = userMemories.filter(m => m.status === 'rejected').length;
    
    // Update sidebar stats
    document.getElementById('totalUserMemories').textContent = total;
    document.getElementById('approvedMemories').textContent = approved;
    document.getElementById('pendingMemories').textContent = pending;
    
    // Update dashboard stats
    document.getElementById('dashTotalMemories').textContent = total;
    document.getElementById('dashApprovedMemories').textContent = approved;
    document.getElementById('dashPendingMemories').textContent = pending;
    document.getElementById('dashRejectedMemories').textContent = rejected;
}

// ============================================
// DISPLAY MEMORIES
// ============================================
function displayMemories(filter = 'all', searchTerm = '') {
    const grid = document.getElementById('memoriesGrid');
    
    let filteredMemories = userMemories;
    
    // Apply status filter
    if (filter !== 'all') {
        filteredMemories = filteredMemories.filter(m => m.status === filter);
    }
    
    // Apply search filter
    if (searchTerm) {
        filteredMemories = filteredMemories.filter(m => 
            m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.story.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.location.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    if (filteredMemories.length === 0) {
        grid.innerHTML = `
            <div class="no-memories">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <h3>No memories found</h3>
                <p>Start by creating your first CUET memory!</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = filteredMemories.map(memory => `
        <div class="memory-card" data-id="${memory.id}">
            ${memory.image ? `
                <img src="${memory.image}" alt="${memory.title}" class="memory-card-image">
            ` : `
                <div class="memory-card-image" style="background: linear-gradient(135deg, #005F73, #0A9396); display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;">
                    📍
                </div>
            `}
            <div class="memory-card-content">
                <div class="memory-card-header">
                    <h3 class="memory-card-title">${memory.title}</h3>
                    <span class="status-badge ${memory.status}">${memory.status}</span>
                </div>
                <p class="memory-card-excerpt">${memory.story}</p>
                <div class="memory-card-meta">
                    <span>📍 ${memory.location}</span>
                    <span>📅 ${formatDate(memory.date)}</span>
                </div>
                <div class="memory-card-actions">
                    ${memory.status !== 'approved' ? `
                        <button class="btn-edit" onclick="openEditModal(${memory.id})">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                            Edit
                        </button>
                    ` : ''}
                    <button class="btn-delete" onclick="openDeleteModal(${memory.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// DISPLAY RECENT ACTIVITY
// ============================================
function displayRecentActivity() {
    const activityList = document.getElementById('recentActivityList');
    
    const recentMemories = [...userMemories]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentMemories.length === 0) {
        activityList.innerHTML = `
            <p style="text-align: center; color: var(--text-gray); padding: 2rem;">
                No recent activity. Start by creating a memory!
            </p>
        `;
        return;
    }
    
    activityList.innerHTML = recentMemories.map(memory => {
        let icon = '📍';
        let bgColor = 'rgba(10, 147, 150, 0.2)';
        
        if (memory.status === 'approved') {
            icon = '✅';
            bgColor = 'rgba(46, 204, 113, 0.2)';
        } else if (memory.status === 'pending') {
            icon = '⏳';
            bgColor = 'rgba(238, 155, 0, 0.2)';
        } else if (memory.status === 'rejected') {
            icon = '❌';
            bgColor = 'rgba(231, 76, 60, 0.2)';
        }
        
        return `
            <div class="activity-item">
                <div class="activity-icon" style="background: ${bgColor};">${icon}</div>
                <div class="activity-info">
                    <div class="activity-title">${memory.title}</div>
                    <div class="activity-time">${getTimeAgo(memory.createdAt)} • ${memory.status}</div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// CREATE NEW MEMORY
// ============================================
document.getElementById('createMemoryForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('newMemoryTitle').value;
    const location = document.getElementById('newMemoryLocation').value;
    const story = document.getElementById('newMemoryStory').value;
    const date = document.getElementById('newMemoryDate').value || new Date().toISOString();
    const imageFile = document.getElementById('newMemoryImage').files[0];
    
    const newMemory = {
        id: Date.now(),
        userId: currentUser.email,
        title: title,
        location: location,
        story: story,
        image: null, // In production, upload to server
        status: 'pending',
        date: date,
        createdAt: new Date().toISOString()
    };
    
    // If image exists, read it as base64 (simplified for demo)
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            newMemory.image = e.target.result;
            saveMemory(newMemory);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveMemory(newMemory);
    }
});

function saveMemory(memory) {
    userMemories.push(memory);
    saveAllMemories();
    loadUserMemories();
    
    // Reset form
    document.getElementById('createMemoryForm').reset();
    document.getElementById('createFilePreview').style.display = 'none';
    document.querySelector('#createDropZone .upload-content').style.display = 'block';
    
    showToast('Memory submitted for review!', '✅');
    showSection('my-memories');
}

// ============================================
// EDIT MEMORY
// ============================================
function openEditModal(memoryId) {
    const memory = userMemories.find(m => m.id === memoryId);
    if (!memory) return;
    
    document.getElementById('editMemoryId').value = memory.id;
    document.getElementById('editMemoryTitle').value = memory.title;
    document.getElementById('editMemoryLocation').value = memory.location;
    document.getElementById('editMemoryStory').value = memory.story;
    
    // Display current image
    const currentImageDiv = document.getElementById('editCurrentImage');
    if (memory.image) {
        currentImageDiv.innerHTML = `<img src="${memory.image}" alt="${memory.title}">`;
    } else {
        currentImageDiv.innerHTML = '<p style="color: var(--text-gray);">No image uploaded</p>';
    }
    
    // Clear file preview
    document.getElementById('editFilePreview').style.display = 'none';
    document.querySelector('#editDropZone .upload-content').style.display = 'block';
    
    document.getElementById('editMemoryModal').classList.add('active');
}

document.getElementById('editMemoryForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const memoryId = parseInt(document.getElementById('editMemoryId').value);
    const memoryIndex = userMemories.findIndex(m => m.id === memoryId);
    
    if (memoryIndex === -1) return;
    
    const title = document.getElementById('editMemoryTitle').value;
    const location = document.getElementById('editMemoryLocation').value;
    const story = document.getElementById('editMemoryStory').value;
    const imageFile = document.getElementById('editMemoryImage').files[0];
    
    // Update memory
    userMemories[memoryIndex].title = title;
    userMemories[memoryIndex].location = location;
    userMemories[memoryIndex].story = story;
    userMemories[memoryIndex].status = 'pending'; // Reset to pending after edit
    
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            userMemories[memoryIndex].image = e.target.result;
            updateMemory();
        };
        reader.readAsDataURL(imageFile);
    } else {
        updateMemory();
    }
    
    function updateMemory() {
        saveAllMemories();
        loadUserMemories();
        closeEditModal();
        showToast('Memory updated successfully!', '✅');
    }
});

function closeEditModal() {
    document.getElementById('editMemoryModal').classList.remove('active');
}

// ============================================
// DELETE MEMORY
// ============================================
function openDeleteModal(memoryId) {
    deleteMemoryId = memoryId;
    document.getElementById('deleteConfirmModal').classList.add('active');
}

document.getElementById('confirmDeleteBtn').addEventListener('click', function() {
    if (!deleteMemoryId) return;
    
    userMemories = userMemories.filter(m => m.id !== deleteMemoryId);
    saveAllMemories();
    loadUserMemories();
    
    closeDeleteModal();
    showToast('Memory deleted successfully', '🗑️');
    deleteMemoryId = null;
});

function closeDeleteModal() {
    document.getElementById('deleteConfirmModal').classList.remove('active');
    deleteMemoryId = null;
}

// ============================================
// FILTER MEMORIES
// ============================================
document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        
        currentFilter = this.dataset.filter;
        const searchTerm = document.getElementById('searchMemories').value;
        displayMemories(currentFilter, searchTerm);
    });
});

// ============================================
// SEARCH MEMORIES
// ============================================
document.getElementById('searchMemories').addEventListener('input', function(e) {
    const searchTerm = e.target.value;
    displayMemories(currentFilter, searchTerm);
});

// ============================================
// PROFILE UPDATE
// ============================================
document.getElementById('profileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const oldEmail = currentUser.email;
    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const dept = document.getElementById('profileDept').value;
    const password = document.getElementById('profilePassword').value;
    
    // Check if new email already exists (if email is changing)
    if (email !== oldEmail) {
        let allUsers = JSON.parse(localStorage.getItem('users')) || [];
        if (allUsers.some(u => u.email === email)) {
            showToast('Email already in use by another account!', '❌');
            return;
        }
    }

    // Update current user
    currentUser.name = name;
    currentUser.email = email;
    currentUser.dept = dept;
    
    if (password) {
        currentUser.password = password;
    }
    
    // Update in localStorage users list
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === oldEmail);
    if (userIndex !== -1) {
        // Preserve other properties like role, createdAt
        users[userIndex] = { ...users[userIndex], ...currentUser };
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Update all memories associated with this user if email changed
    if (email !== oldEmail) {
        let allMemories = JSON.parse(localStorage.getItem('memories')) || [];
        allMemories = allMemories.map(m => {
            if (m.userId === oldEmail) {
                return { ...m, userId: email };
            }
            return m;
        });
        localStorage.setItem('memories', JSON.stringify(allMemories));
        
        // Update local userMemories too
        userMemories = userMemories.map(m => {
            if (m.userId === oldEmail) return { ...m, userId: email };
            return m;
        });
    }

    // Update current session
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    displayUserInfo();
    showToast('Profile updated successfully!', '✅');
    
    // Scroll to top of section
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================
// NAVIGATION
// ============================================
function showSection(sectionName) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    const activeNav = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
}

document.querySelectorAll('.nav-item[data-section]').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        const section = this.dataset.section;
        showSection(section);
    });
});

// ============================================
// LOGOUT
// ============================================
document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
});

// ============================================
// FILE UPLOAD HANDLERS
// ============================================
function setupFileUpload(dropZoneId, inputId, previewId, removeId) {
    const dropZone = document.getElementById(dropZoneId);
    const fileInput = document.getElementById(inputId);
    const filePreview = document.getElementById(previewId);
    const removeBtn = document.getElementById(removeId);
    const uploadContent = dropZone.querySelector('.upload-content');
    
    if (!dropZone || !fileInput) return;
    
    fileInput.addEventListener('change', function() {
        handleFileSelect(this.files[0]);
    });
    
    dropZone.addEventListener('dragover', function(e) {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--gold)';
    });
    
    dropZone.addEventListener('dragleave', function() {
        dropZone.style.borderColor = '';
    });
    
    dropZone.addEventListener('drop', function(e) {
        e.preventDefault();
        dropZone.style.borderColor = '';
        
        if (e.dataTransfer.files.length > 0) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect(e.dataTransfer.files[0]);
        }
    });
    
    if (removeBtn) {
        removeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            fileInput.value = '';
            filePreview.style.display = 'none';
            uploadContent.style.display = 'block';
        });
    }
    
    function handleFileSelect(file) {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const previewImage = filePreview.querySelector('img');
                if (previewImage) {
                    previewImage.src = e.target.result;
                }
                filePreview.style.display = 'flex';
                uploadContent.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    }
}

function initializeEventListeners() {
    // Setup file uploads
    setupFileUpload('createDropZone', 'newMemoryImage', 'createFilePreview', 'createRemoveFile');
    setupFileUpload('editDropZone', 'editMemoryImage', 'editFilePreview', 'editRemoveFile');
    
    // Live Profile Preview
    const profileNameInput = document.getElementById('profileName');
    const profileDeptInput = document.getElementById('profileDept');
    
    if (profileNameInput) {
        profileNameInput.addEventListener('input', function() {
            document.getElementById('userName').textContent = this.value || 'User Name';
            // Update initials live too
            const initials = (this.value || 'U').split(' ').map(n => n[0]).join('').toUpperCase();
            document.getElementById('userInitials').textContent = initials;
        });
    }
    
    if (profileDeptInput) {
        profileDeptInput.addEventListener('input', function() {
            document.getElementById('userDept').textContent = this.value || 'Department & Batch';
        });
    }

    // Character counter
    const storyTextarea = document.getElementById('newMemoryStory');
    const charCount = document.getElementById('storyCharCount');
    
    if (storyTextarea && charCount) {
        storyTextarea.addEventListener('input', function() {
            charCount.textContent = this.value.length;
        });
    }
    
    // Close modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal-overlay').classList.remove('active');
        });
    });
    
    // Click outside modal to close
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
    
    // ESC key to close modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
}

// ============================================
// UPDATE DASHBOARD
// ============================================
function updateDashboard() {
    updateStatistics();
    displayRecentActivity();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    
    return date.toLocaleDateString();
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
}

function showToast(message, icon = '✅') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastIcon && toastMessage) {
        toastIcon.textContent = icon;
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Make functions globally accessible
window.showSection = showSection;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.openDeleteModal = openDeleteModal;
window.closeDeleteModal = closeDeleteModal;
