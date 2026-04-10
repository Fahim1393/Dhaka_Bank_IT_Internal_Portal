// script.js - Main JavaScript File for the Portal
document.addEventListener('DOMContentLoaded', function () {
    // Initialize the application
    initApplication();
});

function initApplication() {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    setupEventListeners();
    checkUserAuthentication();
    updateUI();
    updateStats();
}

function updateDateTime() {
    const now = new Date();
    const datetimeElements = document.querySelectorAll('.datetime');

    datetimeElements.forEach(element => {
        const formattedDate = now.getDate().toString().padStart(2, '0') + '.' +
            (now.getMonth() + 1).toString().padStart(2, '0') + '.' +
            now.getFullYear();
        const timeString = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        }).toUpperCase();
        const formattedTime = timeString.replace(':', '.').replace(' ', '');
        const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });

        element.textContent = `${formattedTime} ${dayName} ${formattedDate}`;
    });
}

function setupEventListeners() {
    // Setup global search
    const globalSearch = document.getElementById('globalSearch');
    const searchButton = document.querySelector('.search-box button');

    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }

    if (globalSearch) {
        globalSearch.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // Setup modal close buttons
    document.querySelectorAll('.close-btn').forEach(button => {
        button.addEventListener('click', function () {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function (event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

function checkUserAuthentication() {
    const currentUser = sessionStorage.getItem('currentUser');

    // Check if we're on a protected page
    const protectedPages = ['create-notice.html', 'create-knowledge.html', 'create-achievement.html', 'approval.html', 'calculator.html'];
    const currentPage = window.location.pathname.split('/').pop();

    if (protectedPages.includes(currentPage) && !currentUser) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return;
    }

    if (currentUser) {
        try {
            const user = JSON.parse(currentUser);
            updateLoginUI(user);
            applyRoleBasedAccess(user);
        } catch (e) {
            console.error("Error parsing user data:", e);
            sessionStorage.removeItem('currentUser');
        }
    }
}

function updateLoginUI(user) {
    // Update login text and user info
    const loginTextElements = document.querySelectorAll('#loginText');
    const userInfoElements = document.querySelectorAll('#userInfo');
    const userNameElements = document.querySelectorAll('#userName');
    const userRoleElements = document.querySelectorAll('#userRole');
    const logoutTextElements = document.querySelectorAll('#logoutText');
    const footerUserInfoElements = document.querySelectorAll('#footerUserInfo');

    if (user) {
        loginTextElements.forEach(element => {
            if (element) element.textContent = user.name;
        });

        userNameElements.forEach(element => {
            if (element) element.textContent = user.name;
        });

        userRoleElements.forEach(element => {
            if (element) element.textContent = user.role;
        });

        userInfoElements.forEach(element => {
            if (element) element.style.display = 'block';
        });

        logoutTextElements.forEach(element => {
            if (element) element.textContent = `Logout (${user.name})`;
        });

        footerUserInfoElements.forEach(element => {
            if (element) element.textContent = ` | ${user.name} (${user.role})`;
        });

        // Update logout links
        document.querySelectorAll('.logout-link').forEach(link => {
            link.href = '#';
            link.onclick = function (e) {
                e.preventDefault();
                logout();
            };
        });
    } else {
        loginTextElements.forEach(element => {
            if (element) element.textContent = 'Log In';
        });

        userInfoElements.forEach(element => {
            if (element) element.style.display = 'none';
        });

        logoutTextElements.forEach(element => {
            if (element) element.textContent = 'Logout';
        });

        footerUserInfoElements.forEach(element => {
            if (element) element.textContent = '';
        });

        // Update login links
        document.querySelectorAll('.logout-link').forEach(link => {
            link.href = 'login.html';
            link.onclick = null;
        });
    }
}

function applyRoleBasedAccess(user) {
    // Show/hide approval menu based on role
    const approvalMenus = document.querySelectorAll('#approvalMenu, a[href="approval.html"]');

    approvalMenus.forEach(menu => {
        if (menu && menu.parentElement) {
            if (user && user.isAdmin) {
                menu.style.display = 'block';
            } else {
                menu.style.display = 'none';
            }
        }
    });
}

// Note: loadApprovedNotices, loadApprovedKnowledgePosts, and loadApprovedAchievements 
// are now managed by the specific page logic (e.g., in index.html) to allow for 
// resilient offline loading and fallback data.

function updateStats() {
    // Statistics update logic removed as it was conflicting with Emergency Help section
    // and those specific counters are not currently displayed in the UI.
}


async function viewNoticeDetail(id) {
    try {
        const approvedItems = await DataManager.getApprovedItems();
        const notice = approvedItems.notices.find(n => n.id.toString() === id.toString());
        if (notice) {
            const modal = document.getElementById('noticeDetailsModal');
            if (modal) {
                document.getElementById('noticeDetailTitle').textContent = notice.title;
                document.getElementById('noticeDetailContent').textContent = notice.content;
                document.getElementById('noticeDetailDate').textContent = new Date(notice.submittedDate).toLocaleDateString();
                document.getElementById('noticeDetailAuthor').textContent = notice.submittedBy;
                document.getElementById('noticeDetailType').textContent = notice.type;

                const badge = modal.querySelector('.notice-badge');
                if (badge) {
                    badge.textContent = notice.type.toUpperCase();
                    badge.className = `notice-badge ${notice.type}`;
                }

                modal.style.display = 'flex';
            }
        }
    } catch (err) {
        console.error("Error loading notice detail:", err);
    }
}

async function viewKnowledgePostDetail(id) {
    try {
        const approvedItems = await DataManager.getApprovedItems();
        const post = approvedItems.knowledge.find(p => p.id.toString() === id.toString());
        if (post) {
            alert(`Knowledge Post: ${post.title}\n\n${post.content}\n\nBy: ${post.submittedBy}\nPosted: ${new Date(post.submittedDate).toLocaleDateString()}`);
        }
    } catch (err) {
        console.error("Error loading knowledge detail:", err);
    }
}

async function performSearch() {
    const searchTerm = document.getElementById('globalSearch').value.trim();
    if (!searchTerm) {
        alert('Please enter a search term');
        return;
    }

    const approvedItems = await DataManager.getApprovedItems();
    const allNotices = approvedItems.notices || [];
    const allKnowledge = approvedItems.knowledge || [];
    const allAchievements = approvedItems.achievements || [];

    const results = [];

    // Search in notices
    allNotices.forEach(notice => {
        if (notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            notice.content.toLowerCase().includes(searchTerm.toLowerCase())) {
            results.push(`📢 Notice: ${notice.title}`);
        }
    });

    // Search in knowledge posts
    allKnowledge.forEach(post => {
        if (post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            post.content.toLowerCase().includes(searchTerm.toLowerCase())) {
            results.push(`📚 Knowledge: ${post.title}`);
        }
    });

    // Search in achievements
    allAchievements.forEach(achievement => {
        if (achievement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            achievement.description.toLowerCase().includes(searchTerm.toLowerCase())) {
            results.push(`🏆 Achievement: ${achievement.title}`);
        }
    });

    if (results.length > 0) {
        let message = `Search Results for "${searchTerm}":\n\n`;
        results.forEach((result, index) => {
            message += `${index + 1}. ${result}\n`;
        });
        alert(message);
    } else {
        alert(`No results found for "${searchTerm}"`);
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Make functions available globally
window.viewNoticeDetail = viewNoticeDetail;
window.viewNotice = viewNoticeDetail; // Alias used in some layouts
window.viewKnowledgePostDetail = viewKnowledgePostDetail;
window.viewKnowledgePost = viewKnowledgePostDetail; // Alias used in some layouts
window.performSearch = performSearch;
window.logout = logout;
window.openModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
    }
};

/**
 * LANDING PAGE (INDEX.HTML) SPECIFIC LOGIC
 * Consolidating display functions to maintain single source of truth
 */

async function initializeLandingPage() {
    try {
        // Fetch all approved items once for efficiency
        const approvedData = await DataManager.getApprovedItems();

        renderApprovedNotices(approvedData.notices || []);
        renderApprovedKnowledgePosts(approvedData.knowledge || []);
        renderApprovedAchievements(approvedData.achievements || []);
    } catch (err) {
        console.error("Error initializing landing page:", err);
        renderApprovedNotices([]);
        renderApprovedKnowledgePosts([]);
        renderApprovedAchievements([]);
    }
}

function renderApprovedNotices(approvedNotices) {
    const noticeList = document.getElementById('noticeList');
    if (noticeList) {
        if (approvedNotices.length === 0) {
            noticeList.innerHTML = '<li style="text-align: center; padding: 20px; color: #999;">No notices approved yet.</li>';
            return;
        }

        noticeList.innerHTML = approvedNotices.slice(0, 3).map(notice => `
            <li onclick="viewNoticeDetail('${notice.id}')">
                <strong>${notice.title}</strong><br>
                <small>${notice.content.substring(0, 80)}...</small>
                <div class="notice-meta-small">
                    <span class="badge ${notice.type}">${notice.type}</span>
                    <span>${new Date(notice.submittedDate).toLocaleDateString()}</span>
                </div>
            </li>
        `).join('');
    }
}

function renderApprovedKnowledgePosts(approvedPosts) {
    const postList = document.getElementById('knowledgePostList');
    if (postList) {
        if (approvedPosts.length === 0) {
            postList.innerHTML = '<li style="text-align: center; padding: 20px; color: #999;">No knowledge posts approved yet.</li>';
            return;
        }

        postList.innerHTML = approvedPosts.slice(0, 2).map(post => `
            <li onclick="viewKnowledgePostDetail('${post.id}')">
                <strong>${post.title}</strong><br>
                <small>${post.content.substring(0, 80)}...</small>
                <div class="post-stats">
                    <span class="like-btn"><i class="far fa-thumbs-up"></i> <span class="like-count">${post.likes || 0}</span></span>
                    <span class="comment-btn"><i class="far fa-comment"></i> <span class="comment-count">${post.comments ? (Array.isArray(post.comments) ? post.comments.length : post.comments) : 0}</span></span>
                </div>
            </li>
        `).join('');
    }
}

function renderApprovedAchievements(approvedAchievements) {
    const imageContent = document.getElementById('achievementImageContent');
    const vlogContent = document.getElementById('achievementVlogContent');

    if (!imageContent && !vlogContent) return;

    if (approvedAchievements.length === 0) {
        const emptyState = (icon, text) => `
            <div class="achievement-display empty-state">
                <i class="fas ${icon}" style="font-size: 48px; color: #ddd; margin-bottom: 15px;"></i>
                <p style="color: #999;">${text}</p>
            </div>
        `;
        if (imageContent) imageContent.innerHTML = emptyState('fa-trophy', 'No achievements approved yet.');
        if (vlogContent) vlogContent.innerHTML = emptyState('fa-video', 'No vlogs approved yet.');
        return;
    }

    // Find the latest achievement with an image for the Image box
    const getImageUrl = (item) => {
        if (item.image && item.image.length > 5) return item.image;
        if (item.media) {
            try {
                const media = typeof item.media === 'string' ? JSON.parse(item.media) : item.media;
                if (Array.isArray(media)) {
                    const img = media.find(m => m.type === 'image');
                    return img ? img.url : null;
                }
            } catch (e) { }
        }
        return null;
    };

    const latestWithImage = approvedAchievements.find(a => getImageUrl(a) !== null) || approvedAchievements[0];
    const latestVlog = approvedAchievements.find(a => a.type && a.type.toLowerCase().includes('vlog')) || approvedAchievements[0];

    if (imageContent && latestWithImage) {
        const displayImage = getImageUrl(latestWithImage) || 'https://images.unsplash.com/photo-1578574515323-c3c8ef01456e?q=80&w=2070&auto=format&fit=crop';
        imageContent.innerHTML = `
            <div class="achievement-display">
                <div class="achievement-badge">${latestWithImage.type || 'Achievement'}</div>
                <h4>${latestWithImage.title}</h4>
                <div class="img-container" style="margin-top: 10px; overflow: hidden; border-radius: 8px; border: 1px solid #eee;">
                    <img src="${displayImage}" alt="${latestWithImage.title}" 
                         style="width: 100%; height: 200px; object-fit: cover; transition: transform 0.3s;"
                         onerror="this.src='https://images.unsplash.com/photo-1523292562811-8fa7962a78c8?q=80&w=2070&auto=format&fit=crop'">
                </div>
                <p style="font-size: 12px; color: #666; margin-top: 10px;"><i class="fas fa-user"></i> By ${latestWithImage.submittedBy || 'Anonymous'}</p>
            </div>
        `;
    }

    if (vlogContent && latestVlog) {
        vlogContent.innerHTML = `
            <div class="achievement-display">
                <div class="achievement-badge"><i class="fas fa-video"></i> Vlog Entry</div>
                <h4>${latestVlog.title}</h4>
                <div class="achievement-description-box" style="margin-top: 15px; font-style: italic; color: #444; line-height: 1.6; border-left: 3px solid #003366; padding: 12px; background: #fcfcfc; border-radius: 0 4px 4px 0;">
                    "${latestVlog.description || 'Commitment to excellence at Dhaka Bank.'}"
                </div>
                <p style="font-size: 12px; color: #666; margin-top: 15px;">
                    <i class="fas fa-tag"></i> ${latestVlog.type || 'Achievement'} | <i class="fas fa-history"></i> Latest Approved
                </p>
            </div>
        `;
    }
}

// Global mapping for index.html initialization
window.initializeLandingPage = initializeLandingPage;
window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
};