/* ========================================
   WCSH DGAS - Main JavaScript File
   All functionality and interactions with Audit
======================================== */

// === GLOBAL VARIABLES ===
let guidelines = [];
let recentlyViewed = [];
let favorites = [];
let auditLog = [];
let mostViewedGuidelines = {};

// === INITIALIZE ON PAGE LOAD ===
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// === MAIN INITIALIZATION ===
function initializeApp() {
    loadFromStorage();
    setupEventListeners();
    loadGuidelines();
    displayRecentlyViewed();
    updateMostViewed();
    highlightActiveNav();
    initScrollTop();
    initPWA();
}

// === LOAD DATA FROM LOCALSTORAGE ===
function loadFromStorage() {
    const stored = {
        recent: localStorage.getItem('dgas_recent'),
        favorites: localStorage.getItem('dgas_favorites'),
        audit: localStorage.getItem('dgas_audit'),
        mostViewed: localStorage.getItem('dgas_most_viewed')
    };
    
    recentlyViewed = stored.recent ? JSON.parse(stored.recent) : [];
    favorites = stored.favorites ? JSON.parse(stored.favorites) : [];
    auditLog = stored.audit ? JSON.parse(stored.audit) : [];
    mostViewedGuidelines = stored.mostViewed ? JSON.parse(stored.mostViewed) : {};
}

// === SAVE TO LOCALSTORAGE ===
function saveToStorage() {
    localStorage.setItem('dgas_recent', JSON.stringify(recentlyViewed));
    localStorage.setItem('dgas_favorites', JSON.stringify(favorites));
    localStorage.setItem('dgas_audit', JSON.stringify(auditLog));
    localStorage.setItem('dgas_most_viewed', JSON.stringify(mostViewedGuidelines));
}

// === SETUP EVENT LISTENERS ===
function setupEventListeners() {
    // Search functionality
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // Mobile menu toggle
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }
    
    // Hospital image click to gallery
    const hospitalImage = document.getElementById('hospital-image');
    if (hospitalImage) {
        hospitalImage.addEventListener('click', function() {
            logAccess('Gallery View', { source: 'home_page_image' });
            window.location.href = 'pages/gallery.html';
        });
    }
    
    // Guideline card clicks
    document.querySelectorAll('.guideline-card-mini').forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('h4')?.textContent;
            if (title) {
                addToRecent(title);
                trackMostViewed(title);
                logAccess('Guideline Card Click', { title: title });
            }
        });
    });
}

// === SEARCH FUNCTIONALITY ===
function performSearch() {
    const searchInput = document.getElementById('search-input');
    const query = searchInput.value.trim();
    
    if (!query) {
        showToast('Please enter a search term', 'error');
        return;
    }
    
    // Log search
    logAccess('Search', { query: query });
    
    // Redirect to search results page
    window.location.href = `pages/search-results.html?q=${encodeURIComponent(query)}`;
}

// === LOAD GUIDELINES (Sample Data) ===
function loadGuidelines() {
    // Sample guidelines - will be loaded from JSON
    guidelines = [
        {
            id: 'guide-001',
            title: 'Emergency Protocols',
            category: 'Clinical',
            department: 'Emergency',
            version: '2.1',
            lastUpdated: 'December 2024',
            documentControl: 'WCSH-EM-001',
            driveLink: 'https://drive.google.com/file/d/sample1'
        },
        {
            id: 'guide-002',
            title: 'Surgical Guidelines',
            category: 'Clinical',
            department: 'Surgery',
            version: '3.0',
            lastUpdated: 'December 2024',
            documentControl: 'WCSH-SUR-002',
            driveLink: 'https://drive.google.com/file/d/sample2'
        },
        {
            id: 'guide-003',
            title: 'Pediatric Care Standards',
            category: 'Clinical',
            department: 'Pediatrics',
            version: '1.5',
            lastUpdated: 'November 2024',
            documentControl: 'WCSH-PED-003',
            driveLink: 'https://drive.google.com/file/d/sample3'
        }
    ];
}

// === RECENTLY VIEWED FUNCTIONS ===
function addToRecent(title, metadata = {}) {
    // Remove if already exists
    recentlyViewed = recentlyViewed.filter(item => item.title !== title);
    
    // Add to beginning
    recentlyViewed.unshift({
        title: title,
        timestamp: new Date().toISOString(),
        ...metadata
    });
    
    // Keep only last 10
    recentlyViewed = recentlyViewed.slice(0, 10);
    
    saveToStorage();
    displayRecentlyViewed();
}

function displayRecentlyViewed() {
    const recentSection = document.getElementById('recent-section');
    const recentGrid = document.getElementById('recent-grid');
    
    if (!recentSection || !recentGrid) return;
    
    if (recentlyViewed.length === 0) {
        recentSection.style.display = 'none';
        return;
    }
    
    recentSection.style.display = 'block';
    recentGrid.innerHTML = '';
    
    // Show only last 3 on home page
    const displayItems = recentlyViewed.slice(0, 3);
    
    displayItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'guideline-card-mini';
        card.innerHTML = `
            <i class="fas fa-file-medical"></i>
            <h4>${item.title}</h4>
            <p>Viewed: ${formatDate(item.timestamp)}</p>
        `;
        card.addEventListener('click', () => {
            logAccess('Recent Item Click', { title: item.title });
            if (item.driveLink) {
                window.open(item.driveLink, '_blank');
            }
        });
        recentGrid.appendChild(card);
    });
}

// === MOST VIEWED TRACKING ===
function trackMostViewed(title) {
    if (!mostViewedGuidelines[title]) {
        mostViewedGuidelines[title] = {
            count: 0,
            firstViewed: new Date().toISOString(),
            lastViewed: new Date().toISOString()
        };
    }
    
    mostViewedGuidelines[title].count++;
    mostViewedGuidelines[title].lastViewed = new Date().toISOString();
    
    saveToStorage();
}

function updateMostViewed() {
    // Convert to array and sort by count
    const sorted = Object.entries(mostViewedGuidelines)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 10);
    
    // Update popular section if exists
    const popularGrid = document.getElementById('popular-grid');
    if (popularGrid && sorted.length > 0) {
        // Keep existing cards and just update if needed
        console.log('Most viewed guidelines:', sorted);
    }
}

function getMostViewedList() {
    return Object.entries(mostViewedGuidelines)
        .sort((a, b) => b[1].count - a[1].count)
        .map(([title, data]) => ({
            title: title,
            views: data.count,
            lastViewed: data.lastViewed
        }));
}

// === FAVORITES FUNCTIONS ===
function toggleFavorite(guidelineId) {
    const index = favorites.indexOf(guidelineId);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showToast('Removed from favorites', 'success');
        logAccess('Favorite Removed', { guidelineId: guidelineId });
    } else {
        favorites.push(guidelineId);
        showToast('Added to favorites', 'success');
        logAccess('Favorite Added', { guidelineId: guidelineId });
    }
    
    saveToStorage();
    updateFavoriteButtons();
}

function updateFavoriteButtons() {
    document.querySelectorAll('.btn-favorite').forEach(btn => {
        const id = btn.dataset.id;
        const isFavorite = favorites.includes(id);
        
        if (isFavorite) {
            btn.innerHTML = '<i class="fas fa-heart"></i> Remove from Favorites';
            btn.classList.add('active');
        } else {
            btn.innerHTML = '<i class="far fa-heart"></i> Add to Favorites';
            btn.classList.remove('active');
        }
    });
}

// === AUDIT LOG ===
function logAccess(action, details = {}) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        action: action,
        details: details,
        page: window.location.pathname,
        userAgent: navigator.userAgent.substring(0, 100) // Truncate for storage
    };
    
    auditLog.push(logEntry);
    
    // Keep only last 500 entries to prevent storage overflow
    if (auditLog.length > 500) {
        auditLog = auditLog.slice(-500);
    }
    
    saveToStorage();
}

// === GUIDELINE ACCESS TRACKING ===
function trackGuidelineAccess(title, documentControl, driveLink) {
    addToRecent(title, { documentControl: documentControl, driveLink: driveLink });
    trackMostViewed(title);
    logAccess('Guideline Access', {
        title: title,
        documentControl: documentControl,
        type: 'guideline'
    });
}

function trackSOPAccess(title, documentControl, driveLink) {
    addToRecent(title, { documentControl: documentControl, driveLink: driveLink });
    trackMostViewed(title);
    logAccess('SOP Access', {
        title: title,
        documentControl: documentControl,
        type: 'sop'
    });
}

// === TOAST NOTIFICATION ===
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// === HIGHLIGHT ACTIVE NAVIGATION ===
function highlightActiveNav() {
    const currentPage = window.location.pathname;
    
    document.querySelectorAll('.nav-item, .nav-subitem').forEach(item => {
        const href = item.getAttribute('href');
        
        if (href && currentPage.includes(href.replace('../', '').replace('./', ''))) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// === SCROLL TO TOP ===
function initScrollTop() {
    const scrollBtn = document.getElementById('scroll-top');
    if (!scrollBtn) return;
    
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollBtn.classList.add('show');
        } else {
            scrollBtn.classList.remove('show');
        }
    });
    
    scrollBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        logAccess('Scroll to Top');
    });
}

// === PWA INSTALLATION ===
function initPWA() {
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button if you have one
        const installBtn = document.getElementById('install-btn');
        if (installBtn) {
            installBtn.style.display = 'block';
            installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    logAccess('PWA Install', { outcome: outcome });
                    deferredPrompt = null;
                }
            });
        }
    });
    
    window.addEventListener('appinstalled', () => {
        logAccess('PWA Installed');
        showToast('DGAS App installed successfully!', 'success');
    });
}

// === UTILITY FUNCTIONS ===
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// === EXPORT AUDIT LOG (For Admin) ===
function exportAuditLog() {
    const dataStr = JSON.stringify(auditLog, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wcsh-dgas-audit-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    logAccess('Audit Export');
    showToast('Audit log exported', 'success');
}

function exportMostViewed() {
    const mostViewed = getMostViewedList();
    const dataStr = JSON.stringify(mostViewed, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wcsh-dgas-most-viewed-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showToast('Most viewed list exported', 'success');
}

// === KEYBOARD SHORTCUTS ===
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K: Focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('search-input')?.focus();
    }
    
    // Escape: Clear search or close sidebar
    if (e.key === 'Escape') {
        const searchInput = document.getElementById('search-input');
        const sidebar = document.querySelector('.sidebar');
        
        if (searchInput === document.activeElement) {
            searchInput.value = '';
            searchInput.blur();
        } else if (sidebar?.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    }
});

// === LOG PAGE VIEW ===
logAccess('Page View', {
    page: window.location.pathname,
    referrer: document.referrer
});

console.log('WCSH DGAS System Initialized ✓');
console.log('Audit tracking: ENABLED');
console.log('Most viewed tracking: ENABLED');