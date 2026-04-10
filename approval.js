// approval.js - Approval Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = JSON.parse(currentUser);
    if (!user.isAdmin) {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'index.html';
        return;
    }
    
    // Update admin info
    document.getElementById('adminName').textContent = user.name;
    
    // Load approval data
    loadStatistics();
    loadPendingNotices();
    loadApprovalHistory();
});

// Current item being reviewed
let currentItem = null;
let currentType = null;

function loadStatistics() {
    const pendingItems = DataManager.getPendingItems();
    const pendingNotices = pendingItems.notices;
    const pendingKnowledge = pendingItems.knowledge;
    const pendingAchievements = pendingItems.achievements;
    
    const totalPending = pendingNotices.length + pendingKnowledge.length + pendingAchievements.length;
    
    document.getElementById('totalPending').textContent = totalPending;
    document.getElementById('pendingNotices').textContent = pendingNotices.length;
    document.getElementById('pendingKnowledge').textContent = pendingKnowledge.length;
    document.getElementById('pendingAchievements').textContent = pendingAchievements.length;
    
    document.getElementById('noticeBadge').textContent = pendingNotices.length;
    document.getElementById('knowledgeBadge').textContent = pendingKnowledge.length;
    document.getElementById('achievementBadge').textContent = pendingAchievements.length;
}

function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Load content for tab
    if (tabName === 'notices') {
        loadPendingNotices();
    } else if (tabName === 'knowledge') {
        loadPendingKnowledge();
    } else if (tabName === 'achievements') {
        loadPendingAchievements();
    } else if (tabName === 'history') {
        loadApprovalHistory();
    }
}

function loadPendingNotices() {
    const pendingItems = DataManager.getPendingItems();
    const notices = pendingItems.notices;
    const list = document.getElementById('noticesList');
    
    if (!list) return;
    
    if (notices.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>No Pending Notices</h3>
                <p>All notices have been approved.</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = notices.map(notice => `
        <div class="approval-item">
            <div class="item-header">
                <h4>${notice.title}</h4>
                <span class="item-type ${notice.type}">${notice.type}</span>
            </div>
            <div class="item-content">
                <p>${notice.content.substring(0, 150)}...</p>
            </div>
            <div class="item-meta">
                <span><i class="fas fa-user"></i> ${notice.submittedBy}</span>
                <span><i class="fas fa-calendar"></i> ${new Date(notice.submittedDate).toLocaleDateString()}</span>
                <span><i class="fas fa-clock"></i> ${new Date(notice.submittedDate).toLocaleTimeString()}</span>
            </div>
            <div class="item-actions">
                <button class="view-btn" onclick="reviewItem('notice', ${notice.id})">
                    <i class="fas fa-eye"></i> Review
                </button>
                <button class="quick-approve-btn" onclick="quickApprove('notice', ${notice.id})">
                    <i class="fas fa-check"></i> Quick Approve
                </button>
            </div>
        </div>
    `).join('');
}

function loadPendingKnowledge() {
    const pendingItems = DataManager.getPendingItems();
    const knowledgePosts = pendingItems.knowledge;
    const list = document.getElementById('knowledgeList');
    
    if (!list) return;
    
    if (knowledgePosts.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>No Pending Knowledge Posts</h3>
                <p>All knowledge posts have been approved.</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = knowledgePosts.map(post => `
        <div class="approval-item">
            <div class="item-header">
                <h4>${post.title}</h4>
                <span class="item-category">${post.category}</span>
            </div>
            <div class="item-content">
                <p>${post.content.substring(0, 150)}...</p>
            </div>
            <div class="item-meta">
                <span><i class="fas fa-user"></i> ${post.submittedBy}</span>
                <span><i class="fas fa-calendar"></i> ${new Date(post.submittedDate).toLocaleDateString()}</span>
                <span><i class="fas fa-tags"></i> ${post.tags ? post.tags.length : 0} tags</span>
            </div>
            <div class="item-actions">
                <button class="view-btn" onclick="reviewItem('knowledge', ${post.id})">
                    <i class="fas fa-eye"></i> Review
                </button>
                <button class="quick-approve-btn" onclick="quickApprove('knowledge', ${post.id})">
                    <i class="fas fa-check"></i> Quick Approve
                </button>
            </div>
        </div>
    `).join('');
}

function loadPendingAchievements() {
    const pendingItems = DataManager.getPendingItems();
    const achievements = pendingItems.achievements;
    const list = document.getElementById('achievementsList');
    
    if (!list) return;
    
    if (achievements.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>No Pending Achievements</h3>
                <p>All achievements have been approved.</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = achievements.map(achievement => `
        <div class="approval-item">
            <div class="item-header">
                <h4>${achievement.title}</h4>
                <span class="item-type">${achievement.type}</span>
            </div>
            <div class="item-content">
                <p>${achievement.description.substring(0, 150)}...</p>
            </div>
            <div class="item-meta">
                <span><i class="fas fa-user"></i> ${achievement.submittedBy}</span>
                <span><i class="fas fa-calendar"></i> ${new Date(achievement.submittedDate).toLocaleDateString()}</span>
                <span><i class="fas fa-users"></i> ${achievement.teamMembers ? achievement.teamMembers.length : 1} team members</span>
            </div>
            <div class="item-actions">
                <button class="view-btn" onclick="reviewItem('achievement', ${achievement.id})">
                    <i class="fas fa-eye"></i> Review
                </button>
                <button class="quick-approve-btn" onclick="quickApprove('achievement', ${achievement.id})">
                    <i class="fas fa-check"></i> Quick Approve
                </button>
            </div>
        </div>
    `).join('');
}

function loadApprovalHistory() {
    const history = JSON.parse(localStorage.getItem('approvalHistory')) || [];
    const list = document.getElementById('historyList');
    
    if (!list) return;
    
    if (history.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <h3>No Approval History</h3>
                <p>No items have been approved or rejected yet.</p>
            </div>
        `;
        return;
    }
    
    displayHistory(history);
}

function displayHistory(items) {
    const list = document.getElementById('historyList');
    list.innerHTML = items.map(item => `
        <div class="history-item ${item.action}">
            <div class="history-header">
                <h4>${item.title}</h4>
                <span class="history-status ${item.action}">
                    <i class="fas fa-${item.action === 'approved' ? 'check' : 'times'}"></i>
                    ${item.action.toUpperCase()}
                </span>
            </div>
            <div class="history-content">
                <p><strong>Type:</strong> ${item.itemType}</p>
                <p>${item.content ? item.content.substring(0, 100) + '...' : ''}</p>
            </div>
            <div class="history-meta">
                <span><i class="fas fa-user"></i> ${item.submittedBy}</span>
                <span><i class="fas fa-user-shield"></i> ${item.actionBy}</span>
                <span><i class="fas fa-calendar"></i> ${new Date(item.actionDate).toLocaleDateString()}</span>
                <span><i class="fas fa-clock"></i> ${new Date(item.actionDate).toLocaleTimeString()}</span>
            </div>
            ${item.rejectionReason ? `
                <div class="rejection-reason">
                    <strong>Reason:</strong> ${item.rejectionReason}
                    ${item.rejectionComments ? `<br><strong>Comments:</strong> ${item.rejectionComments}` : ''}
                </div>
            ` : ''}
        </div>
    `).join('');
}

function filterHistory() {
    const filter = document.getElementById('historyFilter').value;
    const date = document.getElementById('historyDate').value;
    const history = JSON.parse(localStorage.getItem('approvalHistory')) || [];
    
    let filtered = history;
    
    if (filter !== 'all') {
        if (filter === 'approved' || filter === 'rejected') {
            filtered = filtered.filter(item => item.action === filter);
        } else {
            filtered = filtered.filter(item => item.itemType === filter);
        }
    }
    
    if (date) {
        filtered = filtered.filter(item => {
            const itemDate = new Date(item.actionDate).toISOString().split('T')[0];
            return itemDate === date;
        });
    }
    
    displayHistory(filtered);
}

function reviewItem(type, id) {
    const pendingItems = DataManager.getPendingItems();
    let items, item;
    
    if (type === 'notice') {
        items = pendingItems.notices;
        item = items.find(n => n.id === id);
    } else if (type === 'knowledge') {
        items = pendingItems.knowledge;
        item = items.find(k => k.id === id);
    } else if (type === 'achievement') {
        items = pendingItems.achievements;
        item = items.find(a => a.id === id);
    }
    
    if (item) {
        currentItem = item;
        currentType = type;
        
        const modal = document.getElementById('reviewModal');
        if (modal) {
            modal.querySelector('#reviewTitle').innerHTML = `
                <i class="fas fa-${type === 'notice' ? 'sticky-note' : type === 'knowledge' ? 'file-alt' : 'trophy'}"></i>
                Review ${type.charAt(0).toUpperCase() + type.slice(1)}
            `;
            
            let content = '';
            let meta = '';
            
            if (type === 'notice') {
                content = `
                    <div class="review-section">
                        <h4>Content:</h4>
                        <p>${item.content}</p>
                    </div>
                    <div class="review-details">
                        <p><strong>Type:</strong> ${item.type}</p>
                        <p><strong>Effective Date:</strong> ${item.effectiveDate || 'N/A'}</p>
                        <p><strong>Expiry Date:</strong> ${item.expiryDate || 'N/A'}</p>
                    </div>
                `;
            } else if (type === 'knowledge') {
                content = `
                    <div class="review-section">
                        <h4>Content:</h4>
                        <p>${item.content}</p>
                    </div>
                    <div class="review-details">
                        <p><strong>Category:</strong> ${item.category}</p>
                        <p><strong>Visibility:</strong> ${item.visibility}</p>
                        <p><strong>Attachments:</strong> ${item.attachments ? item.attachments.length : 0} file(s)</p>
                    </div>
                `;
            } else if (type === 'achievement') {
                content = `
                    <div class="review-section">
                        <h4>Description:</h4>
                        <p>${item.description}</p>
                    </div>
                    <div class="review-details">
                        <p><strong>Type:</strong> ${item.type}</p>
                        <p><strong>Media:</strong> ${item.media ? item.media.length : 0} file(s)</p>
                    </div>
                `;
            }
            
            meta = `
                <p><strong>Submitted By:</strong> ${item.submittedBy}</p>
                <p><strong>Submitted On:</strong> ${new Date(item.submittedDate).toLocaleString()}</p>
            `;
            
            modal.querySelector('#reviewContent').innerHTML = content;
            modal.querySelector('#reviewMeta').innerHTML = meta;
            
            modal.style.display = 'flex';
        }
    }
}

function quickApprove(type, id) {
    if (confirm('Are you sure you want to approve this item?')) {
        approveItemDirect(type, id);
    }
}

function approveItem() {
    if (currentItem && currentType) {
        approveItemDirect(currentType, currentItem.id);
        closeModal('reviewModal');
    }
}

function approveItemDirect(type, id) {
    const success = DataManager.approveItem(type, id);
    
    if (success) {
        // Reload data
        loadStatistics();
        if (type === 'notice') loadPendingNotices();
        if (type === 'knowledge') loadPendingKnowledge();
        if (type === 'achievement') loadPendingAchievements();
        loadApprovalHistory();
    }
}

function showRejectReason() {
    closeModal('reviewModal');
    const modal = document.getElementById('rejectModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function rejectItem() {
    const reason = document.getElementById('rejectReason').value;
    const comments = document.getElementById('rejectComments').value;
    
    if (!reason) {
        alert('Please select a rejection reason');
        return;
    }
    
    if (currentItem && currentType) {
        rejectItemDirect(currentType, currentItem.id, reason, comments);
        closeModal('rejectModal');
    }
}

function rejectItemDirect(type, id, reason, comments) {
    const success = DataManager.rejectItem(type, id, reason, comments);
    
    if (success) {
        // Reload data
        loadStatistics();
        if (type === 'notice') loadPendingNotices();
        if (type === 'knowledge') loadPendingKnowledge();
        if (type === 'achievement') loadPendingAchievements();
        loadApprovalHistory();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Make functions available globally
window.showTab = showTab;
window.reviewItem = reviewItem;
window.quickApprove = quickApprove;
window.approveItem = approveItem;
window.showRejectReason = showRejectReason;
window.rejectItem = rejectItem;
window.closeModal = closeModal;
window.filterHistory = filterHistory;