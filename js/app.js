
let map;
let selectedLocation = null;
let currentPlaceCard = null;
let isLoggedIn = false;
let currentUser = null;
let galleryPosition = 0;

// CUET Campus coordinates
const CUET_CENTER = [22.464444, 91.970722]; // [lat, lng] for Leaflet
const CUET_BOUNDS = [
    [22.458389, 91.963444], // Southwest corner [lat, lng]
    [22.469778, 91.980000]  // Northeast corner [lat, lng]
];

// ============================================
// SAMPLE MEMORY DATA
// ============================================
const dummyMemories = [
    {
        lng: 91.9710,
        lat: 22.4615,
        title: "Late Night Library Sessions",
        story: "Countless nights spent at the Central Library preparing for exams. The quiet atmosphere, the smell of old books, and the company of friends studying together - these are memories I'll cherish forever.",
        image: "https://via.placeholder.com/400x200/005F73/FFFFFF?text=Central+Library",
        author: "Ahmed Khan",
        dept: "CSE 2021",
        date: "2 hours ago",
        featured: true
    },
    {
        lng: 91.9718,
        lat: 22.4604,
        title: "First Day at Zero Point",
        story: "Standing at Zero Point on my first day, looking at the beautiful campus, I knew this place would become my second home. The seniors were welcoming and the atmosphere was incredible.",
        image: null,
        author: "Fatima Rahman",
        dept: "EEE 2022",
        date: "5 hours ago",
        featured: false
    },
    {
        lng: 91.9725,
        lat: 22.4595,
        title: "Cafeteria Chai Breaks",
        story: "The cafeteria wasn't just about food - it was where friendships were forged over tea and samosas. Late night discussions about engineering and life goals happened here.",
        image: "https://via.placeholder.com/400x200/0A9396/FFFFFF?text=Cafeteria",
        author: "Rashed Islam",
        dept: "ME 2020",
        date: "1 day ago",
        featured: true
    },
    {
        lng: 91.9705,
        lat: 22.4620,
        title: "Shaheed Minar Remembrance",
        story: "Every year on 21st February, we gather at the Shaheed Minar to pay our respects. Standing here fills me with pride for our heritage and our university.",
        image: "https://via.placeholder.com/400x200/94D2BD/001219?text=Shaheed+Minar",
        author: "Nusrat Jahan",
        dept: "ARCH 2023",
        date: "2 days ago",
        featured: false
    },
    {
        lng: 91.9715,
        lat: 22.4590,
        title: "Cricket Field Victory",
        story: "Our department won the inter-department cricket tournament here! The energy, the cheers, the celebration - it was one of the best moments of my university life.",
        image: null,
        author: "Tanvir Ahmed",
        dept: "IPE 2019",
        date: "1 week ago",
        featured: true
    },
    {
        lng: 91.9700,
        lat: 22.4635,
        title: "Hostel Night Tales",
        story: "The hostel was more than just a place to sleep. Midnight discussions, birthday celebrations, and shared struggles - we became a family here.",
        image: "https://via.placeholder.com/400x200/EE9B00/001219?text=Hostel+Life",
        author: "Masud Rana",
        dept: "CE 2022",
        date: "3 days ago",
        featured: false
    }
];

// ============================================
// MAP INITIALIZATION (Leaflet)
// ============================================
function initMap() {
    // Initialize Leaflet map
    map = L.map('map', {
        center: CUET_CENTER,
        zoom: 15.5,
        minZoom: 14,
        maxZoom: 19,
        maxBounds: L.latLngBounds(CUET_BOUNDS),
        maxBoundsViscosity: 1.0
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add fullscreen control if available
    if (typeof L.control.fullscreen === 'function') {
        L.control.fullscreen({
            position: 'topright'
        }).addTo(map);
    }

    // Add memory markers
    addMemoryMarkers();

    // Map click handler for location selection
    map.on('click', function(e) {
        if (!isLoggedIn) {
            showToast('Please login to share memories', 'info');
            return;
        }
        onMapClick(e);
    });
}

// ============================================
// CREATE CUSTOM MARKER ICON
// ============================================
function createMarkerIcon(featured = false) {
    const size = featured ? 40 : 36;
    const iconHtml = `
        <div class="memory-marker" style="width: ${size}px; height: ${size}px;">
            <div class="memory-marker-inner"></div>
        </div>
    `;
    
    return L.divIcon({
        html: iconHtml,
        className: 'custom-marker',
        iconSize: [size, size],
        iconAnchor: [size / 2, size]
    });
}

// ============================================
// ADD MEMORY MARKERS TO MAP
// ============================================
function addMemoryMarkers() {
    dummyMemories.forEach(memory => {
        const marker = L.marker([memory.lat, memory.lng], {
            icon: createMarkerIcon(memory.featured)
        }).addTo(map);

        marker.on('click', function() {
            showPlaceCard(memory);
        });
    });
}

// ============================================
// SHOW ANIMATED PLACE CARD
// ============================================
function showPlaceCard(memory) {
    const placeCard = document.getElementById('place-card');
    const placeCardContent = document.getElementById('place-card-content');
    const backdrop = document.getElementById('modal-backdrop');
    
    if (!placeCard || !placeCardContent) return;
    
    // Build card content
    let cardHTML = '';
    
    if (memory.image) {
        cardHTML += `<img src="${memory.image}" alt="${memory.title}" class="place-card-image" onerror="this.style.display='none'">`;
    }
    
    cardHTML += `
        <div class="place-card-body">
            <div class="place-card-header">
                <h3 class="place-card-title">${memory.title}</h3>
                ${memory.featured ? '<span class="featured-badge">⭐ Featured</span>' : ''}
            </div>
            <p class="place-card-story">${memory.story}</p>
            <div class="place-card-meta">
                <div class="place-card-meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <span>${memory.author} • ${memory.dept}</span>
                </div>
                <div class="place-card-meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>${memory.date}</span>
                </div>
            </div>
        </div>
    `;
    
    placeCardContent.innerHTML = cardHTML;
    
    // Animate in
    placeCard.classList.remove('hidden');
    if (backdrop) backdrop.classList.add('active');
    
    setTimeout(() => {
        placeCard.classList.add('visible');
    }, 10);
    
    currentPlaceCard = memory;
}

// ============================================
// CLOSE PLACE CARD
// ============================================
function closePlaceCard() {
    const placeCard = document.getElementById('place-card');
    const backdrop = document.getElementById('modal-backdrop');
    
    if (!placeCard) return;
    
    placeCard.classList.remove('visible');
    if (backdrop) backdrop.classList.remove('active');
    
    setTimeout(() => {
        placeCard.classList.add('hidden');
    }, 300);
    
    currentPlaceCard = null;
}

// ============================================
// MAP CLICK HANDLER - SELECT LOCATION
// ============================================
function onMapClick(e) {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    // Check if within CUET bounds
    if (lat >= CUET_BOUNDS[0][0] && lat <= CUET_BOUNDS[1][0] &&
        lng >= CUET_BOUNDS[0][1] && lng <= CUET_BOUNDS[1][1]) {
        
        // Remove previous selection marker
        if (selectedLocation && selectedLocation.marker) {
            map.removeLayer(selectedLocation.marker);
        }

        // Create selection marker
        const selectionIcon = L.divIcon({
            html: '<div style="width: 24px; height: 24px; background: #2ECC71; border: 4px solid white; border-radius: 50%; box-shadow: 0 4px 16px rgba(46, 204, 113, 0.5);"></div>',
            className: 'selection-marker',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        const marker = L.marker([lat, lng], { icon: selectionIcon }).addTo(map);

        selectedLocation = { lat, lng, marker };

        // Update UI
        updateLocationStatus(true);
        enableSubmitButton();
        
        // Scroll to form
        document.getElementById('submit-section').scrollIntoView({ behavior: 'smooth' });
    }
}

// ============================================
// UPDATE LOCATION STATUS
// ============================================
function updateLocationStatus(selected) {
    const statusElement = document.getElementById('location-status');
    const textElement = document.getElementById('location-text');

    if (selected && selectedLocation) {
        statusElement.classList.add('selected');
        textElement.textContent = `📍 ${selectedLocation.lat.toFixed(6)}°N, ${selectedLocation.lng.toFixed(6)}°E`;
    } else {
        statusElement.classList.remove('selected');
        textElement.textContent = 'No location selected';
    }
}

// ============================================
// ENABLE/DISABLE SUBMIT BUTTON
// ============================================
function enableSubmitButton() {
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn && selectedLocation && isLoggedIn) {
        submitBtn.disabled = false;
    }
}

// ============================================
// MODAL FUNCTIONALITY
// ============================================
function setupModals() {
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    
    // Login triggers
    document.querySelectorAll('.login-trigger, .nav-login-btn').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('loginModal');
        });
    });
    
    // Close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            closeAllModals();
        });
    });
    
    // Click outside to close
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeAllModals();
            }
        });
    });
    
    // Switch between login/register
    document.querySelectorAll('.switch-to-register').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllModals();
            setTimeout(() => openModal('registerModal'), 200);
        });
    });
    
    document.querySelectorAll('.switch-to-login').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllModals();
            setTimeout(() => openModal('loginModal'), 200);
        });
    });
    
    // ESC key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
            closePlaceCard();
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// ============================================
// GALLERY FUNCTIONALITY
// ============================================
function setupGallery() {
    const track = document.getElementById('galleryTrack');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    
    if (!track) return;
    
    // Get memories from localStorage
    let allMemories = JSON.parse(localStorage.getItem('memories')) || [];
    
    // If no memories in storage, use dummy data (and save them as approved for demo)
    if (allMemories.length === 0) {
        allMemories = dummyMemories.map((m, index) => ({
            ...m,
            id: Date.now() + index,
            status: 'approved', // Dummy data is approved by default
            createdAt: new Date().toISOString()
        }));
        localStorage.setItem('memories', JSON.stringify(allMemories));
    }
    
    // Filter ONLY approved memories
    const approvedMemories = allMemories.filter(m => m.status === 'approved');
    
    track.innerHTML = ''; // Clear existing content
    
    if (approvedMemories.length === 0) {
        track.innerHTML = `
            <div style="text-align: center; width: 100%; color: var(--text-gray); padding: 2rem;">
                <p>No approved memories yet. Be the first to share one!</p>
            </div>
        `;
        return;
    }

    // Populate gallery with approved memories
    approvedMemories.forEach(memory => {
        const card = document.createElement('div');
        card.className = 'gallery-card';
        card.innerHTML = `
            ${memory.image ? `<img src="${memory.image}" alt="${memory.title}" class="gallery-card-image" onerror="this.style.display='none'">` : '<div class="gallery-card-image" style="background: linear-gradient(135deg, var(--teal), var(--cyan)); display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;">📷</div>'}
            <div class="gallery-card-content">
                <h4 class="gallery-card-title">${memory.title}</h4>
                <p class="gallery-card-excerpt">${memory.story}</p>
                <div class="gallery-card-meta">
                    <span>📍 ${memory.author || 'Anonymous'}</span>
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            showPlaceCard(memory);
            const mapSection = document.getElementById('map-section');
            if (mapSection) {
                mapSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
        
        track.appendChild(card);
    });
    
    // Gallery navigation
    const cardWidth = 280 + 24; // Updated card width (280px) + gap
    const visibleCards = Math.floor(track.parentElement.offsetWidth / cardWidth);
    let maxPosition = -(approvedMemories.length - visibleCards) * cardWidth;
    
    // Reset position
    galleryPosition = 0;
    track.style.transform = `translateX(0px)`;
    
    if (prevBtn) {
        prevBtn.onclick = () => { // Use onclick to replace potential previous listeners
            galleryPosition = Math.min(galleryPosition + cardWidth, 0);
            track.style.transform = `translateX(${galleryPosition}px)`;
        };
    }
    
    if (nextBtn) {
        nextBtn.onclick = () => {
             // Recalculate maxPosition in case of resize or dynamic content
            const currentVisible = Math.floor(track.parentElement.offsetWidth / cardWidth);
            maxPosition = Math.min(0, -(approvedMemories.length - currentVisible) * cardWidth);
            
            galleryPosition = Math.max(galleryPosition - cardWidth, maxPosition);
            track.style.transform = `translateX(${galleryPosition}px)`;
        };
    }
}

// ============================================
// FILE UPLOAD HANDLER
// ============================================
function setupFileUpload() {
    const fileInput = document.getElementById('memory-image');
    const dropZone = document.getElementById('dropZone');
    const filePreview = document.getElementById('filePreview');
    const previewImage = document.getElementById('previewImage');
    const fileName = document.getElementById('fileName');
    const removeFile = document.getElementById('removeFile');
    const uploadContent = dropZone?.querySelector('.upload-content');

    if (!fileInput || !dropZone) return;

    fileInput.addEventListener('change', handleFileSelect);
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--gold)';
        dropZone.style.background = 'rgba(238, 155, 0, 0.1)';
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = '';
        dropZone.style.background = '';
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '';
        dropZone.style.background = '';
        
        if (e.dataTransfer.files.length > 0) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect({ target: fileInput });
        }
    });
    
    if (removeFile) {
        removeFile.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.value = '';
            filePreview.style.display = 'none';
            uploadContent.style.display = 'block';
        });
    }

    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (previewImage) previewImage.src = e.target.result;
                if (fileName) fileName.textContent = file.name;
                if (filePreview) filePreview.style.display = 'flex';
                if (uploadContent) uploadContent.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    }
}

// ============================================
// FORM SUBMISSION HANDLER
// ============================================
function setupFormSubmission() {
    const form = document.getElementById('memory-form');
    const placeSelect = document.getElementById('memory-place');

    if (placeSelect) {
        placeSelect.addEventListener('change', function() {
            if (this.value && this.value !== 'custom') {
                // Approximate coordinates for dropdown locations
                const locations = {
                    'library': { lat: 22.4615, lng: 91.9710 },
                    'zero-point': { lat: 22.4604, lng: 91.9718 },
                    'shaheed-minar': { lat: 22.4620, lng: 91.9705 },
                    'tsc': { lat: 22.4610, lng: 91.9725 },
                    'cafeteria': { lat: 22.4595, lng: 91.9725 },
                    'academic-1': { lat: 22.4640, lng: 91.9730 },
                    'cricket-field': { lat: 22.4590, lng: 91.9715 },
                    'boys-hostel': { lat: 22.4635, lng: 91.9700 },
                    'girls-hostel': { lat: 22.4650, lng: 91.9680 }
                };

                if (locations[this.value]) {
                    selectedLocation = locations[this.value];
                    updateLocationStatus(true);
                    enableSubmitButton();
                }
            }
        });
    }

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            if (!isLoggedIn || !currentUser) {
                alert('Please login to submit memories');
                window.location.href = 'login.html';
                return;
            }

            if (!selectedLocation) {
                alert('Please select a location from the dropdown or on the map first');
                return;
            }

            const title = document.getElementById('memory-title').value;
            const story = document.getElementById('memory-story').value;
            const imageFile = document.getElementById('memory-image').files[0];

            // Create new memory object
            const newMemory = {
                id: Date.now(),
                userId: currentUser.email,
                title: title,
                story: story,
                location: selectedLocation,
                image: null,
                status: 'pending',
                author: currentUser.name || 'Anonymous',
                dept: currentUser.dept || '',
                date: new Date().toISOString(),
                createdAt: new Date().toISOString()
            };

            // If image exists, read it as base64
            if (imageFile) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    newMemory.image = e.target.result;
                    saveMemoryToStorage(newMemory);
                };
                reader.readAsDataURL(imageFile);
            } else {
                saveMemoryToStorage(newMemory);
            }
        });
    }
}

function saveMemoryToStorage(memory) {
    // Get existing memories
    let allMemories = JSON.parse(localStorage.getItem('memories')) || [];
    
    // Add new memory
    allMemories.push(memory);
    
    // Save back to localStorage
    localStorage.setItem('memories', JSON.stringify(allMemories));
    
    console.log('Memory saved:', memory);
    showToast('Memory submitted for review!', 'success');
    
    // Reset form
    const form = document.getElementById('memory-form');
    form.reset();
    
    // Clear file preview
    const filePreview = document.getElementById('filePreview');
    const uploadContent = document.querySelector('#dropZone .upload-content');
    if (filePreview) filePreview.style.display = 'none';
    if (uploadContent) uploadContent.style.display = 'block';
    
    // Remove location marker
    if (selectedLocation && selectedLocation.marker && typeof map !== 'undefined' && map) {
        map.removeLayer(selectedLocation.marker);
    }
    selectedLocation = null;
    updateLocationStatus(false);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('successToast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// ============================================
// SMOOTH SCROLL FOR NAVIGATION
// ============================================
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================
// MOBILE MENU
// ============================================
function setupMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        
        // Close menu when link clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
}

// ============================================
// ACTIVE NAV LINK HIGHLIGHT
// ============================================
function setupNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// ============================================
// INITIALIZE EVERYTHING
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication status
    checkAuthStatus();
    
    // Initialize map
    if (document.getElementById('map')) {
        initMap();
    }
    
    // Setup all features
    setupModals();
    setupGallery();
    setupFileUpload();
    setupFormSubmission();
    setupSmoothScroll();
    setupMobileMenu();
    setupNavHighlight();
    setupAuthButtons();

    // Add custom CSS for markers
    const style = document.createElement('style');
    style.textContent = `
        .custom-marker {
            background: transparent !important;
            border: none !important;
        }
        .memory-marker {
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .memory-marker-inner {
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #EE9B00, #CA6702);
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 4px 15px rgba(238, 155, 0, 0.5);
        }
        .memory-marker:hover {
            transform: scale(1.2);
        }
        .memory-marker:hover .memory-marker-inner {
            box-shadow: 0 6px 20px rgba(238, 155, 0, 0.7);
        }
        .selection-marker {
            background: transparent !important;
            border: none !important;
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
    `;
    document.head.appendChild(style);
});

// ============================================
// AUTHENTICATION HANDLING
// ============================================
function checkAuthStatus() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    isLoggedIn = !!currentUser;
    
    updateAuthUI();
    enableFormIfLoggedIn();
}

function updateAuthUI() {
    const authLinks = document.querySelector('.auth-links');
    const userLinks = document.querySelector('.user-links');
    const loginRequiredNote = document.getElementById('loginRequiredNote');
    
    if (isLoggedIn && currentUser) {
        // Hide login/register buttons
        if (authLinks) {
            authLinks.style.display = 'none';
        }
        
        // Show user dashboard and logout
        if (userLinks) {
            userLinks.style.display = 'flex';
            userLinks.style.gap = '0.5rem';
        }
        
        // Hide login required note
        if (loginRequiredNote) {
            loginRequiredNote.style.display = 'none';
        }
    } else {
        // Show login/register buttons
        if (authLinks) {
            authLinks.style.display = 'flex';
            authLinks.style.gap = '0.5rem';
        }
        
        // Hide user links
        if (userLinks) {
            userLinks.style.display = 'none';
        }
        
        // Show login required note
        if (loginRequiredNote) {
            loginRequiredNote.style.display = 'block';
        }
    }
}

function enableFormIfLoggedIn() {
    const formElements = [
        'memory-title',
        'memory-place',
        'memory-story',
        'memory-image',
        'submit-btn'
    ];
    
    formElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.disabled = !isLoggedIn;
        }
    });
}

function setupAuthButtons() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('currentUser');
                window.location.reload();
            }
        });
    }
    
    // Login triggers
    document.querySelectorAll('.login-trigger').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            if (!isLoggedIn) {
                window.location.href = 'login.html';
            }
        });
    });
    
    // Share memory links
    document.querySelectorAll('.share-memory-link, #heroShareBtn').forEach(link => {
        link.addEventListener('click', (e) => {
            if (!isLoggedIn) {
                e.preventDefault();
                if (confirm('Please login to share memories. Go to login page?')) {
                    window.location.href = 'login.html';
                }
            }
        });
    });
}

// Make functions globally accessible
window.closePlaceCard = closePlaceCard;
window.openModal = openModal;
window.closeAllModals = closeAllModals;
