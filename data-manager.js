// data-manager.js - Data Management for the Portal with Offline Fallback
class DataManager {
    static API_BASE = 'api/';

    static async request(endpoint, method = 'GET', data = null, needsAuth = false) {
        const url = this.API_BASE + endpoint;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (needsAuth) {
            const token = localStorage.getItem('jwt');
            if (token) {
                options.headers['Authorization'] = `Bearer ${token}`;
            }
        }

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                if (response.status === 401) {
                    sessionStorage.removeItem('currentUser');
                    localStorage.removeItem('jwt');
                    window.location.href = 'login.html';
                }
                const errorData = await response.json();
                throw new Error(errorData.message || 'API request failed');
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            // We throw the error so the calling function knows the API is down
            throw error;
        }
    }

    static async getPendingItems() {
        let results = { notices: [], knowledge: [], achievements: [] };

        // Try to get from API
        try {
            const [notices, knowledge, achievements] = await Promise.all([
                this.request('notices.php?status=pending', 'GET', null, true).catch(() => []),
                this.request('knowledge.php?status=pending', 'GET', null, true).catch(() => []),
                this.request('achievements.php?status=pending', 'GET', null, true).catch(() => [])
            ]);
            results = {
                notices: Array.isArray(notices) ? notices : [],
                knowledge: Array.isArray(knowledge) ? knowledge : [],
                achievements: Array.isArray(achievements) ? achievements : []
            };
        } catch (err) {
            console.warn('Could not fetch pending items from API, relying on local storage.');
        }

        // Get Local Pending
        const localPending = JSON.parse(localStorage.getItem('local_pending_items') || '[]');

        // Merge strategy: Local items + API items, then deduplicate keeping the first occurrence
        const mergeAndDeduplicate = (local, api, itemType) => {
            // Local items are already unshifted (newest first) in savePendingItem if we did it right,
            // but let's be safe: assume localPending is newest-first.
            const combined = [...local.filter(i => i.itemType === itemType || i.type === itemType), ...api];
            const seen = new Set();
            return combined.filter(item => {
                const content = (item.content || item.description || '').trim();
                const key = `${itemType}_${item.title.trim()}_${content}`.toLowerCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        };

        results.notices = mergeAndDeduplicate(localPending, results.notices, 'notice');
        results.knowledge = mergeAndDeduplicate(localPending, results.knowledge, 'knowledge');
        results.achievements = mergeAndDeduplicate(localPending, results.achievements, 'achievement');

        // Cleanup local storage for synced items
        const apiTitles = new Set([
            ...results.notices.filter(i => !i.id.toString().startsWith('local_')).map(i => `notice_${i.title.trim()}_${(i.content || '').trim()}`.toLowerCase()),
            ...results.knowledge.filter(i => !i.id.toString().startsWith('local_')).map(i => `knowledge_${i.title.trim()}_${(i.content || '').trim()}`.toLowerCase()),
            ...results.achievements.filter(i => !i.id.toString().startsWith('local_')).map(i => `achievement_${i.title.trim()}_${(i.description || '').trim()}`.toLowerCase())
        ]);

        const freshLocal = localPending.filter(item => {
            const content = (item.content || item.description || '').trim();
            const key = `${item.itemType || item.type}_${item.title.trim()}_${content}`.toLowerCase();
            return !apiTitles.has(key);
        });

        if (freshLocal.length !== localPending.length) {
            localStorage.setItem('local_pending_items', JSON.stringify(freshLocal));
        }

        return results;
    }

    static async getApprovedItems() {
        let results = { notices: [], knowledge: [], achievements: [] };

        // Try to get from API
        try {
            const [notices, knowledge, achievements] = await Promise.all([
                this.request('notices.php?status=approved').catch(() => []),
                this.request('knowledge.php?status=approved').catch(() => []),
                this.request('achievements.php?status=approved').catch(() => [])
            ]);
            results = {
                notices: Array.isArray(notices) ? notices : [],
                knowledge: Array.isArray(knowledge) ? knowledge : [],
                achievements: Array.isArray(achievements) ? achievements : []
            };
        } catch (err) {
            console.warn('Could not fetch approved items from API, relying on local storage.');
        }

        // Get Local Approved
        const localApproved = JSON.parse(localStorage.getItem('local_approved_items') || '[]');

        // Merge and Deduplicate Approved items
        const mergeAndDeduplicate = (local, api, itemType) => {
            const combined = [...local.filter(i => i.itemType === itemType || i.type === itemType), ...api];
            const seen = new Set();
            return combined.filter(item => {
                const content = (item.content || item.description || '').trim();
                const key = `${itemType}_${item.title.trim()}_${content}`.toLowerCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        };

        results.notices = mergeAndDeduplicate(localApproved, results.notices, 'notice');
        results.knowledge = mergeAndDeduplicate(localApproved, results.knowledge, 'knowledge');
        results.achievements = mergeAndDeduplicate(localApproved, results.achievements, 'achievement');

        return results;
    }

    static async savePendingItem(type, item) {
        let endpoint = '';
        if (type === 'notice') endpoint = 'notices.php';
        else if (type === 'knowledge') endpoint = 'knowledge.php';
        else if (type === 'achievement') endpoint = 'achievements.php';

        try {
            const result = await this.request(endpoint, 'POST', item, true);
            this.showNotification(result.message || 'Submitted successfully!', 'success');
            return result;
        } catch (error) {
            console.warn('API submission failed, saving locally:', error);

            // Create local-only item
            const localItem = {
                ...item,
                id: 'local_' + Date.now(),
                submittedDate: new Date().toISOString(),
                isLocal: true,
                type: type // Ensure type matches what the dashboard expects
            };

            const localPending = JSON.parse(localStorage.getItem('local_pending_items') || '[]');
            localPending.push(localItem);
            localStorage.setItem('local_pending_items', JSON.stringify(localPending));

            this.showNotification('Submitted successfully (Offline Mode)', 'success');
            return { success: true, message: 'Saved locally', isLocal: true };
        }
    }

    static async approveItem(type, id) {
        if (id.toString().startsWith('local_')) {
            // Handle local approval
            const localPending = JSON.parse(localStorage.getItem('local_pending_items') || '[]');
            const index = localPending.findIndex(item => item.id === id);

            if (index !== -1) {
                const item = localPending.splice(index, 1)[0];
                const localApproved = JSON.parse(localStorage.getItem('local_approved_items') || '[]');
                item.approvedDate = new Date().toISOString();
                item.status = 'approved';

                // Clear previous approved achievements if user wants "previous one removed"
                // For this demo, we'll keep the last one as the primary
                if (type === 'achievement') {
                    // Option: Clear older local achievements to strictly follow "previous one removed"
                    // localApproved = localApproved.filter(a => a.type !== 'achievement');
                }

                localApproved.unshift(item); // Add to front of local list

                localStorage.setItem('local_pending_items', JSON.stringify(localPending));
                localStorage.setItem('local_approved_items', JSON.stringify(localApproved));

                // Add to history
                this.addHistory(item, 'approved');
                this.showNotification('Item approved (Local)', 'success');
                return true;
            }
            return false;
        }

        try {
            const item = { item_type: type, item_id: id, action: 'approved' };
            const result = await this.request('approve.php', 'POST', item, true);
            this.showNotification(result.message, 'success');
            return true;
        } catch (err) {
            console.error('API Approval failed:', err);
            return false;
        }
    }

    static async rejectItem(type, id, reason, comments = '') {
        if (id.toString().startsWith('local_')) {
            // Handle local rejection
            const localPending = JSON.parse(localStorage.getItem('local_pending_items') || '[]');
            const index = localPending.findIndex(item => item.id === id);

            if (index !== -1) {
                const item = localPending.splice(index, 1)[0];
                item.rejectedDate = new Date().toISOString();
                item.status = 'rejected';
                item.rejectionReason = reason;
                item.rejectionComments = comments;

                localStorage.setItem('local_pending_items', JSON.stringify(localPending));

                // Add to history
                this.addHistory(item, 'rejected');
                this.showNotification('Item rejected (Local)', 'warning');
                return true;
            }
            return false;
        }

        try {
            const item = {
                item_type: type,
                item_id: id,
                action: 'rejected',
                reason: reason,
                comments: comments
            };
            const result = await this.request('approve.php', 'POST', item, true);
            this.showNotification(result.message, 'warning');
            return true;
        } catch (err) {
            console.error('API Rejection failed:', err);
            return false;
        }
    }

    static addHistory(item, action) {
        const history = JSON.parse(localStorage.getItem('approvalHistory') || '[]');
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');

        history.unshift({
            title: item.title,
            itemType: item.type,
            action: action,
            actionBy: currentUser.name || 'Admin',
            actionDate: new Date().toISOString(),
            submittedBy: item.submittedBy,
            content: item.content || item.description,
            rejectionReason: item.rejectionReason,
            rejectionComments: item.rejectionComments
        });

        localStorage.setItem('approvalHistory', JSON.stringify(history));
    }

    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
        `;

        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 8px;
                    color: white;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    z-index: 10000;
                    animation: slideIn 0.3s ease;
                    max-width: 400px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                }
                .notification-success { background: #28a745; }
                .notification-warning { background: #ffc107; color: #212529; }
                .notification-info { background: #17a2b8; }
                .notification-error { background: #dc3545; }
                .notification-close {
                    background: none; border: none; color: inherit; font-size: 20px; cursor: pointer;
                    margin-left: auto; padding: 0; width: 24px; height: 24px; display: flex;
                    align-items: center; justify-content: center;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(notification);
        setTimeout(() => {
            if (notification.parentElement) notification.remove();
        }, 5000);
    }
}

window.DataManager = DataManager;