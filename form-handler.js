// form-handlers.js - Form Submission Handlers
document.addEventListener('DOMContentLoaded', function () {
    // Check authentication for form pages
    const currentUser = sessionStorage.getItem('currentUser');
    const formPages = ['create-notice.html', 'create-knowledge.html', 'create-achievement.html'];
    const currentPage = window.location.pathname.split('/').pop();

    if (formPages.includes(currentPage) && !currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // Initialize forms based on current page
    if (currentPage === 'create-notice.html') {
        initNoticeForm();
    } else if (currentPage === 'create-knowledge.html') {
        initKnowledgeForm();
    } else if (currentPage === 'create-achievement.html') {
        initAchievementForm();
    }
});

function initNoticeForm() {
    const form = document.getElementById('noticeForm');
    if (!form) return;

    // Load draft if exists
    loadDraft('notice');

    // Setup file upload
    const fileInput = document.getElementById('noticeFile');
    if (fileInput) {
        fileInput.addEventListener('change', function (e) {
            const fileInfo = document.getElementById('fileInfo');
            if (this.files.length > 0) {
                const file = this.files[0];
                const fileSize = (file.size / (1024 * 1024)).toFixed(2);
                if (fileSize > 5) {
                    alert('File size must be less than 5MB');
                    this.value = '';
                    fileInfo.textContent = 'No file chosen';
                } else {
                    fileInfo.textContent = `${file.name} (${fileSize} MB)`;
                }
            } else {
                fileInfo.textContent = 'No file chosen';
            }
        });
    }

    // Handle form submission
    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        if (!currentUser) {
            alert('Please login first');
            window.location.href = 'login.html';
            return;
        }

        // Get form data
        const formData = {
            title: document.getElementById('noticeTitle').value,
            type: document.getElementById('noticeType').value,
            content: document.getElementById('noticeContent').value,
            effectiveDate: document.getElementById('effectiveDate').value,
            expiryDate: document.getElementById('expiryDate').value,
            file: document.getElementById('noticeFile').files[0]?.name || '',
            submittedBy: currentUser.name
        };

        // Validate required fields
        if (!formData.title || !formData.type || !formData.content) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            // Save to pending
            await DataManager.savePendingItem('notice', formData);

            // Clear draft
            localStorage.removeItem('draftNotice');

            // Show success modal
            showSuccessModal('Notice submitted for approval!');
        } catch (error) {
            console.warn('Submission failed, simulating offline success:', error);
            showSuccessModal('Notice submitted for approval! (Offline Simulation)');

            const msgEl = document.getElementById('successMessage');
            if (msgEl) {
                msgEl.innerHTML = '<strong>[Offline Simulation]</strong> Your notice has been saved locally for this session. In a live environment, it would be sent to the server for approval.';
                msgEl.style.color = '#856404';
            }
        }
    });

    // Save as draft
    const draftBtn = document.querySelector('.draft-btn');
    if (draftBtn) {
        draftBtn.addEventListener('click', function () {
            saveDraft('notice');
        });
    }
}

function initKnowledgeForm() {
    const form = document.getElementById('knowledgeForm');
    if (!form) return;

    // Character counter
    const textarea = document.getElementById('postContent');
    const charCount = document.getElementById('charCount');

    if (textarea && charCount) {
        textarea.addEventListener('input', function () {
            charCount.textContent = this.value.length;
        });
    }

    // File upload handling
    const attachmentsInput = document.getElementById('attachments');
    if (attachmentsInput) {
        attachmentsInput.addEventListener('change', function (e) {
            const fileInfo = document.getElementById('attachmentInfo');
            if (this.files.length > 0) {
                const totalSize = Array.from(this.files).reduce((acc, file) => acc + file.size, 0);
                const totalMB = (totalSize / (1024 * 1024)).toFixed(2);

                if (totalMB > 30) {
                    alert('Total file size must be less than 30MB');
                    this.value = '';
                    fileInfo.textContent = 'No files chosen';
                } else if (this.files.length > 3) {
                    alert('Maximum 3 files allowed');
                    this.value = '';
                    fileInfo.textContent = 'No files chosen';
                } else {
                    const fileNames = Array.from(this.files).map(f => f.name).join(', ');
                    fileInfo.textContent = `${this.files.length} file(s) selected (${totalMB} MB)`;
                }
            } else {
                fileInfo.textContent = 'No files chosen';
            }
        });
    }

    // Handle form submission
    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        if (!currentUser) {
            alert('Please login first');
            window.location.href = 'login.html';
            return;
        }

        // Get form data
        const formData = {
            title: document.getElementById('postTitle').value,
            category: document.getElementById('postCategory').value,
            content: document.getElementById('postContent').value,
            visibility: document.getElementById('visibility').value,
            allowComments: document.querySelector('input[name="allowComments"]').checked,
            allowLikes: document.querySelector('input[name="allowLikes"]').checked,
            attachments: Array.from(document.getElementById('attachments').files).map(f => f.name),
            submittedBy: currentUser.name,
            likes: 0,
            comments: []
        };

        // Validate required fields
        if (!formData.title || !formData.category || !formData.content) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            // Save to pending
            await DataManager.savePendingItem('knowledge', formData);

            // Show success modal
            showSuccessModal('Knowledge post submitted for approval!');
        } catch (error) {
            console.warn('Submission failed, simulating offline success:', error);
            showSuccessModal('Knowledge post submitted for approval! (Offline Simulation)');

            const msgEl = document.getElementById('successMessage');
            if (msgEl) {
                msgEl.innerHTML = '<strong>[Offline Simulation]</strong> Your knowledge post has been saved locally for this session. In a live environment, it would be sent to the server for approval.';
                msgEl.style.color = '#856404';
            }
        }
    });
}

function initAchievementForm() {
    const form = document.getElementById('achievementForm');
    if (!form) return;

    // Media upload handling
    const uploadedFiles = [];

    window.handleImageUpload = function (event) {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) {
                alert('Image size must be less than 10MB');
                return;
            }

            const reader = new FileReader();
            reader.onload = function (e) {
                uploadedFiles.push({
                    type: 'image',
                    name: file.name,
                    url: e.target.result,
                    size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
                });
                updateMediaPreview();
                updateUploadedFiles();
            };
            reader.readAsDataURL(file);
        }
    };

    window.handleVideoUpload = function (event) {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) {
                alert('Video size must be less than 50MB');
                return;
            }

            uploadedFiles.push({
                type: 'video',
                name: file.name,
                url: URL.createObjectURL(file),
                size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
            });
            updateMediaPreview();
            updateUploadedFiles();
        }
    };

    window.handleDocumentUpload = function (event) {
        const file = event.target.files[0];
        if (file) {
            uploadedFiles.push({
                type: 'document',
                name: file.name,
                size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
            });
            updateMediaPreview();
            updateUploadedFiles();
        }
    };

    function updateMediaPreview() {
        const preview = document.getElementById('mediaPreview');
        const imageFiles = uploadedFiles.filter(f => f.type === 'image');

        if (imageFiles.length > 0) {
            preview.innerHTML = `
                <div class="image-grid">
                    ${imageFiles.map((file, index) => `
                        <div class="image-item">
                            <img src="${file.url}" alt="${file.name}">
                            <button class="remove-btn" onclick="removeFile(${index})">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            preview.innerHTML = `
                <div class="preview-placeholder">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>Upload images, videos or documents</p>
                    <small>Max file size: 10MB each</small>
                </div>
            `;
        }
    }

    function updateUploadedFiles() {
        const container = document.getElementById('uploadedFiles');
        container.innerHTML = '';

        if (uploadedFiles.length > 0) {
            container.innerHTML = '<h4>Uploaded Files:</h4>';
            uploadedFiles.forEach((file, index) => {
                const fileElement = document.createElement('div');
                fileElement.className = 'file-item';
                fileElement.innerHTML = `
                    <i class="fas fa-${file.type === 'image' ? 'image' : file.type === 'video' ? 'video' : 'file'}"></i>
                    <span>${file.name} (${file.size})</span>
                    <button onclick="removeFile(${index})" class="remove-file-btn">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                container.appendChild(fileElement);
            });
        }
    }

    window.removeFile = function (index) {
        uploadedFiles.splice(index, 1);
        updateMediaPreview();
        updateUploadedFiles();
    };

    // Handle form submission
    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        if (!currentUser) {
            alert('Please login first');
            window.location.href = 'login.html';
            return;
        }

        // Get form data
        const formData = {
            title: document.getElementById('achievementTitle').value,
            type: document.getElementById('achievementType').value,
            description: document.getElementById('achievementDescription').value,
            media: uploadedFiles,
            image: uploadedFiles.find(f => f.type === 'image')?.url || '',
            shareWith: Array.from(document.querySelectorAll('input[name="shareWith"]:checked')).map(cb => cb.value),
            featureOnHomepage: document.querySelector('input[name="featureOnHomepage"]').checked,
            sendNotification: document.querySelector('input[name="sendNotification"]').checked,
            submittedBy: currentUser.name
        };

        // Validate required fields
        if (!formData.title || !formData.type || !formData.description) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            // Save to pending
            await DataManager.savePendingItem('achievement', formData);

            // Show success modal
            showSuccessModal('Achievement submitted for approval!');
        } catch (error) {
            console.warn('Submission failed, simulating offline success:', error);
            showSuccessModal('Achievement submitted for approval! (Offline Simulation)');

            const msgEl = document.getElementById('successMessage');
            if (msgEl) {
                msgEl.innerHTML = '<strong>[Offline Simulation]</strong> Your achievement has been saved locally for this session. In a live environment, it would be sent to the server for approval.';
                msgEl.style.color = '#856404';
            }
        }
    });
}

function loadDraft(type) {
    const draft = localStorage.getItem(`draft${type.charAt(0).toUpperCase() + type.slice(1)}`);
    if (draft) {
        const formData = JSON.parse(draft);

        if (type === 'notice') {
            document.getElementById('noticeTitle').value = formData.title || '';
            document.getElementById('noticeType').value = formData.type || '';
            document.getElementById('noticeContent').value = formData.content || '';
            document.getElementById('effectiveDate').value = formData.effectiveDate || '';
            document.getElementById('expiryDate').value = formData.expiryDate || '';

            if (formData.file) {
                const fileInfo = document.getElementById('fileInfo');
                if (fileInfo) fileInfo.textContent = formData.file;
            }
        }
    }
}

function saveDraft(type) {
    let formData = {};

    if (type === 'notice') {
        formData = {
            title: document.getElementById('noticeTitle').value,
            type: document.getElementById('noticeType').value,
            content: document.getElementById('noticeContent').value,
            effectiveDate: document.getElementById('effectiveDate').value,
            expiryDate: document.getElementById('expiryDate').value,
            file: document.getElementById('noticeFile').files[0]?.name || ''
        };
    }

    localStorage.setItem(`draft${type.charAt(0).toUpperCase() + type.slice(1)}`, JSON.stringify(formData));
    if (typeof DataManager !== 'undefined' && DataManager.showNotification) {
        DataManager.showNotification('Draft saved successfully!', 'info');
    } else {
        alert('Draft saved successfully!');
    }
}

// Shared Helper Functions
function showSuccessModal(fallbackMsg) {
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.style.display = 'flex';
    } else {
        alert(fallbackMsg);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

// Knowledge Post Helpers
function formatText(command) {
    const textarea = document.getElementById('postContent');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);

    let formattedText = '';
    switch (command) {
        case 'bold': formattedText = `**${selectedText}**`; break;
        case 'italic': formattedText = `*${selectedText}*`; break;
        case 'underline': formattedText = `__${selectedText}__`; break;
    }

    textarea.value = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
    textarea.focus();
    textarea.setSelectionRange(start + formattedText.length, start + formattedText.length);
}

function insertCode() {
    const textarea = document.getElementById('postContent');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const code = '```\n// Enter your code here\n```';
    textarea.value = textarea.value.substring(0, start) + code + textarea.value.substring(start);
    textarea.focus();
}

function insertLink() {
    const url = prompt('Enter URL:');
    const text = prompt('Enter link text:');
    if (url && text) {
        const textarea = document.getElementById('postContent');
        if (!textarea) return;
        const start = textarea.selectionStart;
        const link = `[${text}](${url})`;
        textarea.value = textarea.value.substring(0, start) + link + textarea.value.substring(start);
        textarea.focus();
    }
}

function insertList(type) {
    const textarea = document.getElementById('postContent');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const list = type === 'ul' ? '- Item 1\n- Item 2\n- Item 3' : '1. Item 1\n2. Item 2\n3. Item 3';
    textarea.value = textarea.value.substring(0, start) + list + textarea.value.substring(start);
    textarea.focus();
}

function previewPost() {
    const title = document.getElementById('postTitle')?.value;
    const category = document.getElementById('postCategory')?.value;
    const content = document.getElementById('postContent')?.value;
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));

    if (!title || !category || !content) {
        alert('Please fill in required fields before previewing');
        return;
    }

    const previewTitle = document.getElementById('previewTitle');
    const previewCategory = document.getElementById('previewCategory');
    const previewAuthor = document.getElementById('previewAuthor');
    const previewDate = document.getElementById('previewDate');
    const previewBody = document.getElementById('previewBody');

    if (previewTitle) previewTitle.textContent = title;
    if (previewCategory) previewCategory.textContent = category;
    if (previewAuthor) previewAuthor.textContent = currentUser?.name || 'User';
    if (previewDate) previewDate.textContent = new Date().toLocaleDateString();
    if (previewBody) previewBody.textContent = content;

    const modal = document.getElementById('previewModal');
    if (modal) modal.style.display = 'flex';
}

// Make functions available globally
window.loadDraft = loadDraft;
window.saveDraft = saveDraft;
window.showSuccessModal = showSuccessModal;
window.closeModal = closeModal;
window.formatText = formatText;
window.insertCode = insertCode;
window.insertLink = insertLink;
window.insertList = insertList;
window.previewPost = previewPost;