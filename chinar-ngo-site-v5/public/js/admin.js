// Enhanced Admin Panel JavaScript with Comprehensive Content Management

// Session management
const sessionId = localStorage.getItem('adminSessionId');
if (!sessionId) {
    window.location.href = '/9374205';
}

// Global state
let currentContent = null;

// API helper with auth
async function apiCall(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        'X-Session-Id': sessionId,
        ...options.headers
    };
    
    const response = await fetch(endpoint, {
        ...options,
        headers
    });
    
    if (response.status === 401) {
        localStorage.removeItem('adminSessionId');
        window.location.href = '/9374205';
        return null;
    }
    
    return response.json();
}

// Show alert
function showAlert(message, type = 'success') {
    const container = document.getElementById('alertContainer');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} show`;
    alert.innerHTML = `
        <strong>${type === 'success' ? '✓' : '✗'}</strong> ${message}
    `;
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

// Tab switching
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.tab-btn').classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
    
    // Load specific tab data
    if (tabName === 'submissions') {
        loadSubmissions();
    }
}

// Logout
async function logout() {
    try {
        await apiCall('/admin/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    }
    localStorage.removeItem('adminSessionId');
    window.location.href = '/9374205';
}

// Load all content
async function loadContent() {
    try {
        const data = await apiCall('/admin/content');
        if (data && data.success) {
            currentContent = data.content;
            populateAllForms();
        } else {
            showAlert('Failed to load content', 'error');
        }
    } catch (error) {
        showAlert('Error loading content: ' + error.message, 'error');
    }
}

// Populate all forms
function populateAllForms() {
    if (!currentContent) return;
    
    // Home section
    document.getElementById('homeTitle').value = currentContent.home.title || '';
    document.getElementById('homeSubtitle').value = currentContent.home.subtitle || '';
    document.getElementById('homeDescription').value = currentContent.home.description || '';
    
    if (currentContent.home.backgroundImage) {
        showCurrentImage('homeImagePreview', currentContent.home.backgroundImage);
    }
    
    // Mission section
    document.getElementById('missionTitle').value = currentContent.mission.title || '';
    document.getElementById('missionSubtitle').value = currentContent.mission.subtitle || '';
    document.getElementById('missionHeading').value = currentContent.mission.heading || '';
    document.getElementById('missionParagraph1').value = currentContent.mission.paragraph1 || '';
    document.getElementById('missionParagraph2').value = currentContent.mission.paragraph2 || '';
    document.getElementById('missionImagePosition').value = currentContent.mission.imagePosition || 'right';
    
    if (currentContent.mission.image) {
        showCurrentImage('missionImagePreview', currentContent.mission.image);
    }
    
    loadMissionValues();
    
    // About section
    document.getElementById('aboutTitle').value = currentContent.about.title || '';
    document.getElementById('aboutSubtitle').value = currentContent.about.subtitle || '';
    document.getElementById('aboutHeading').value = currentContent.about.heading || '';
    document.getElementById('aboutParagraph1').value = currentContent.about.paragraph1 || '';
    document.getElementById('aboutParagraph2').value = currentContent.about.paragraph2 || '';
    document.getElementById('aboutParagraph3').value = currentContent.about.paragraph3 || '';
    document.getElementById('aboutTeamText').value = currentContent.about.teamText || '';
    document.getElementById('aboutImagePosition').value = currentContent.about.imagePosition || 'left';
    
    if (currentContent.about.image) {
        showCurrentImage('aboutImagePreview', currentContent.about.image);
    }
    
    // Projects
    loadProjects();
    
    // Impact
    document.getElementById('impactTitle').value = currentContent.impact.title || '';
    document.getElementById('impactSubtitle').value = currentContent.impact.subtitle || '';
    loadImpactStats();

    // Mission Impact (single block)
    if (currentContent.impact && currentContent.impact.missionImpact) {
        document.getElementById('missionImpactHeading').value = currentContent.impact.missionImpact.heading || '';
        document.getElementById('missionImpactText').value = currentContent.impact.missionImpact.text || '';
        document.getElementById('missionImpactAuthor').value = currentContent.impact.missionImpact.author || '';
        if (currentContent.impact.missionImpact.image) {
            showCurrentImage('missionImpactImagePreview', currentContent.impact.missionImpact.image);
        }
    }

    
    // Stories
    loadStories();
}

// Show current image
function showCurrentImage(containerId, imageUrl) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <div style="text-align: center; margin: 15px 0;">
            <p style="font-weight: 600; color: #667eea; margin-bottom: 10px;">Current Image:</p>
            <img src="${imageUrl}" class="current-image" alt="Current image">
        </div>
    `;
}

// Generic Cloudinary uploader (returns uploaded image URL)
async function uploadImageToCloudinary(file, loadingElementId) {
    if (!file) return null;

    const formData = new FormData();
    formData.append('image', file);

    const loadingEl = loadingElementId ? document.getElementById(loadingElementId) : null;
    if (loadingEl) loadingEl.classList.add('show');

    try {
        const response = await fetch('/admin/upload-image', {
            method: 'POST',
            headers: { 'X-Session-Id': sessionId },
            body: formData
        });

        const data = await response.json();
        if (data && data.success && data.imageUrl) {
            return data.imageUrl;
        }

        showAlert((data && data.message) ? data.message : 'Failed to upload image', 'error');
        return null;
    } catch (error) {
        showAlert('Error uploading image: ' + error.message, 'error');
        return null;
    } finally {
        if (loadingEl) loadingEl.classList.remove('show');
    }
}

// Image upload handler for section images (home/mission/about)
function setupImageUpload(inputId, section) {
    const input = document.getElementById(inputId);
    const loadingId = inputId.replace('Input', 'Loading');

    input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = await uploadImageToCloudinary(file, loadingId);
        if (!imageUrl) {
            input.value = '';
            return;
        }

        // Update section with new image
        const updateResponse = await apiCall('/admin/update-image', {
            method: 'POST',
            body: JSON.stringify({
                section: section,
                imageUrl: imageUrl
            })
        });

        if (updateResponse && updateResponse.success) {
            showAlert('Image uploaded successfully!');
            await loadContent(); // Reload to show new image
        } else {
            showAlert((updateResponse && updateResponse.message) ? updateResponse.message : 'Failed to update image', 'error');
        }

        input.value = ''; // Reset input
    });

// Image upload handler for Mission Impact image
function setupMissionImpactImageUpload() {
    const input = document.getElementById('missionImpactImageInput');
    if (!input) return;

    const loadingId = 'missionImpactImageLoading';

    input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = await uploadImageToCloudinary(file, loadingId);
        if (!imageUrl) {
            input.value = '';
            return;
        }

        const updateResponse = await apiCall('/admin/update-mission-impact-image', {
            method: 'POST',
            body: JSON.stringify({ imageUrl })
        });

        if (updateResponse && updateResponse.success) {
            showAlert('Mission impact image uploaded successfully!');
            await loadContent();
        } else {
            showAlert((updateResponse && updateResponse.message) ? updateResponse.message : 'Failed to update mission impact image', 'error');
        }

        input.value = '';
    });
}

}

// Remove section image
async function removeSectionImage(section) {
    if (!confirm(`Are you sure you want to remove the ${section} section image?`)) {
        return;
    }
    
    try {
        const data = await apiCall('/admin/remove-section-image', {
            method: 'POST',
            body: JSON.stringify({ section })
        });
        
        if (data.success) {
            showAlert('Image removed successfully!');
            await loadContent();
        } else {
            showAlert(data.message || 'Failed to remove image', 'error');
        }
    } catch (error) {
        showAlert('Error removing image: ' + error.message, 'error');
    }
}

// Home form submit
document.getElementById('homeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        title: document.getElementById('homeTitle').value,
        subtitle: document.getElementById('homeSubtitle').value,
        description: document.getElementById('homeDescription').value
    };
    
    try {
        const result = await apiCall('/admin/update-home', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (result.success) {
            showAlert('Home content updated successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to update home content', 'error');
        }
    } catch (error) {
        showAlert('Error updating home content: ' + error.message, 'error');
    }
});

// Mission form submit
document.getElementById('missionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        title: document.getElementById('missionTitle').value,
        subtitle: document.getElementById('missionSubtitle').value,
        heading: document.getElementById('missionHeading').value,
        paragraph1: document.getElementById('missionParagraph1').value,
        paragraph2: document.getElementById('missionParagraph2').value,
        imagePosition: document.getElementById('missionImagePosition').value
    };
    
    try {
        const result = await apiCall('/admin/update-mission', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (result.success) {
            showAlert('Mission content updated successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to update mission content', 'error');
        }
    } catch (error) {
        showAlert('Error updating mission content: ' + error.message, 'error');
    }
});

// Load Mission Values
function loadMissionValues() {
    const container = document.getElementById('missionValuesContainer');
    const values = currentContent.mission.values || [];
    
    container.innerHTML = values.map((value, index) => `
        <div class="value-card" data-index="${index}">
            <div class="form-group">
                <label>Icon Class (Font Awesome)</label>
                <input type="text" class="value-icon" value="${value.icon}" placeholder="fas fa-heart">
                <small style="color: #666;">Example: fas fa-heart, fas fa-users, fas fa-star</small>
            </div>
            <div class="form-group">
                <label>Title</label>
                <input type="text" class="value-title" value="${value.title}" required>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="value-description" required>${value.description}</textarea>
            </div>
            <button class="btn btn-danger" onclick="removeMissionValue(${index})">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
    `).join('');
}

// Add Mission Value
function addMissionValue() {
    const container = document.getElementById('missionValuesContainer');
    const index = container.children.length;
    
    const newValue = document.createElement('div');
    newValue.className = 'value-card';
    newValue.dataset.index = index;
    newValue.innerHTML = `
        <div class="form-group">
            <label>Icon Class (Font Awesome)</label>
            <input type="text" class="value-icon" value="fas fa-star" placeholder="fas fa-heart">
            <small style="color: #666;">Example: fas fa-heart, fas fa-users, fas fa-star</small>
        </div>
        <div class="form-group">
            <label>Title</label>
            <input type="text" class="value-title" value="" required>
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea class="value-description" required></textarea>
        </div>
        <button class="btn btn-danger" onclick="removeMissionValue(${index})">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    
    container.appendChild(newValue);
}

// Remove Mission Value
function removeMissionValue(index) {
    if (!confirm('Remove this value?')) return;
    
    const container = document.getElementById('missionValuesContainer');
    const cards = container.querySelectorAll('.value-card');
    if (cards[index]) {
        cards[index].remove();
    }
}

// Save Mission Values
async function saveMissionValues() {
    const container = document.getElementById('missionValuesContainer');
    const cards = container.querySelectorAll('.value-card');
    
    const values = Array.from(cards).map(card => ({
        icon: card.querySelector('.value-icon').value || 'fas fa-star',
        title: card.querySelector('.value-title').value,
        description: card.querySelector('.value-description').value
    }));
    
    try {
        const result = await apiCall('/admin/update-mission-values', {
            method: 'POST',
            body: JSON.stringify({ values })
        });
        
        if (result.success) {
            showAlert('Mission values updated successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to update mission values', 'error');
        }
    } catch (error) {
        showAlert('Error updating mission values: ' + error.message, 'error');
    }
}

// About form submit
document.getElementById('aboutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        title: document.getElementById('aboutTitle').value,
        subtitle: document.getElementById('aboutSubtitle').value,
        heading: document.getElementById('aboutHeading').value,
        paragraph1: document.getElementById('aboutParagraph1').value,
        paragraph2: document.getElementById('aboutParagraph2').value,
        paragraph3: document.getElementById('aboutParagraph3').value,
        teamText: document.getElementById('aboutTeamText').value,
        imagePosition: document.getElementById('aboutImagePosition').value
    };
    
    try {
        const result = await apiCall('/admin/update-about', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (result.success) {
            showAlert('About content updated successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to update about content', 'error');
        }
    } catch (error) {
        showAlert('Error updating about content: ' + error.message, 'error');
    }
});

// Load Projects
function loadProjects() {
    const grid = document.getElementById('projectsGrid');
    const projects = currentContent.projects || [];
    
    grid.innerHTML = projects.map(project => `
        <div class="project-card">
            <img src="${project.image}" alt="${project.title}">
            <h3><i class="${project.icon}"></i> ${project.title}</h3>
            <p>${project.description}</p>
            <div class="card-actions">
                <button class="btn btn-info" onclick="editProject(${project.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="deleteProject(${project.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Show Add Project Form
function showAddProjectForm() {
    const formHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-top: 20px;">
            <h3>Add New Project</h3>
            <form id="addProjectForm">
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" id="newProjectTitle" required>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="newProjectDescription" required></textarea>
                </div>
                <div class="form-group">
                    <label>Project Image</label>
                    <input type="file" id="newProjectImageFile" accept="image/*" required>
                    <div id="newProjectImageLoading" class="loading">Uploading...</div>
                    <input type="hidden" id="newProjectImage" required>
                    <div id="newProjectImagePreview"></div>
                    <small>Choose an image to upload (saved to Cloudinary)</small>
                </div>
                <div class="form-group">
                    <label>Icon Class</label>
                    <input type="text" id="newProjectIcon" value="fas fa-star">
                </div>
                <button type="submit" class="btn btn-success">
                    <i class="fas fa-plus"></i> Add Project
                </button>
                <button type="button" class="btn btn-secondary" onclick="cancelAddProject()">
                    Cancel
                </button>
            </form>
        </div>
    `;
    
    const container = document.querySelector('#projects .section-card');
    const existingForm = document.getElementById('addProjectForm');
    if (!existingForm) {
        container.insertAdjacentHTML('beforeend', formHTML);
        
        // Setup project image upload (Cloudinary)
        const newProjectFileInput = document.getElementById('newProjectImageFile');
        newProjectFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const imageUrl = await uploadImageToCloudinary(file, 'newProjectImageLoading');
            if (imageUrl) {
                document.getElementById('newProjectImage').value = imageUrl;
                showCurrentImage('newProjectImagePreview', imageUrl);
            }
        });

        document.getElementById('addProjectForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                title: document.getElementById('newProjectTitle').value,
                description: document.getElementById('newProjectDescription').value,
                image: document.getElementById('newProjectImage').value,
                icon: document.getElementById('newProjectIcon').value || 'fas fa-star'
            };

            if (!data.image) {
                showAlert('Please upload a project image first.', 'error');
                return;
            }
            
            try {
                const result = await apiCall('/admin/add-project', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });
                
                if (result.success) {
                    showAlert('Project added successfully!');
                    await loadContent();
                    cancelAddProject();
                } else {
                    showAlert(result.message || 'Failed to add project', 'error');
                }
            } catch (error) {
                showAlert('Error adding project: ' + error.message, 'error');
            }
        });
    }
}

function cancelAddProject() {
    const form = document.getElementById('addProjectForm');
    if (form) {
        form.closest('div').remove();
    }
}

// Edit Project
function editProject(id) {
    const project = currentContent.projects.find(p => p.id === id);
    if (!project) return;
    
    const formHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-top: 20px;" id="editProjectForm-${id}">
            <h3>Edit Project</h3>
            <form>
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" id="editProjectTitle-${id}" value="${project.title}" required>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="editProjectDescription-${id}" required>${project.description}</textarea>
                </div>
                <div class="form-group">
                    <label>Project Image</label>
                    <input type="file" id="editProjectImageFile-${id}" accept="image/*">
                    <div id="editProjectImageLoading-${id}" class="loading">Uploading...</div>
                    <input type="hidden" id="editProjectImage-${id}" value="${project.image}" required>
                    <div id="editProjectImagePreview-${id}"></div>
                    <small>Upload a new image (optional). Current image shown below.</small>
                    <div style="text-align: center; margin: 15px 0;">
                        <p style="font-weight: 600; color: #667eea; margin-bottom: 10px;">Current Image:</p>
                        <img src="${project.image}" class="current-image" alt="Current image">
                    </div>
                </div>
                <div class="form-group">
                    <label>Icon Class</label>
                    <input type="text" id="editProjectIcon-${id}" value="${project.icon}">
                </div>
                <button type="submit" class="btn btn-success">
                    <i class="fas fa-save"></i> Save Changes
                </button>
                <button type="button" class="btn btn-secondary" onclick="cancelEditProject(${id})">
                    Cancel
                </button>
            </form>
        </div>
    `;
    
    const existing = document.getElementById(`editProjectForm-${id}`);
    if (existing) {
        existing.remove();
        return;
    }
    
    const container = document.querySelector('#projects .section-card');
    container.insertAdjacentHTML('beforeend', formHTML);
    
    // Setup project image upload (Cloudinary) for edit form
    const editProjectFileInput = document.getElementById(`editProjectImageFile-${id}`);
    const editProjectPreviewId = `editProjectImagePreview-${id}`;
    showCurrentImage(editProjectPreviewId, project.image);

    editProjectFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = await uploadImageToCloudinary(file, `editProjectImageLoading-${id}`);
        if (imageUrl) {
            document.getElementById(`editProjectImage-${id}`).value = imageUrl;
            showCurrentImage(editProjectPreviewId, imageUrl);
        }
    });

    document.querySelector(`#editProjectForm-${id} form`).addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            id: id,
            title: document.getElementById(`editProjectTitle-${id}`).value,
            description: document.getElementById(`editProjectDescription-${id}`).value,
            image: document.getElementById(`editProjectImage-${id}`).value,
            icon: document.getElementById(`editProjectIcon-${id}`).value || 'fas fa-star'
        };

        if (!data.image) {
            showAlert('Please upload a project image first.', 'error');
            return;
        }
        
        try {
            const result = await apiCall('/admin/update-project', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            
            if (result.success) {
                showAlert('Project updated successfully!');
                await loadContent();
                cancelEditProject(id);
            } else {
                showAlert(result.message || 'Failed to update project', 'error');
            }
        } catch (error) {
            showAlert('Error updating project: ' + error.message, 'error');
        }
    });
}

function cancelEditProject(id) {
    const form = document.getElementById(`editProjectForm-${id}`);
    if (form) {
        form.remove();
    }
}

// Delete Project
async function deleteProject(id) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    
    try {
        const result = await apiCall('/admin/delete-project', {
            method: 'POST',
            body: JSON.stringify({ id })
        });
        
        if (result.success) {
            showAlert('Project deleted successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to delete project', 'error');
        }
    } catch (error) {
        showAlert('Error deleting project: ' + error.message, 'error');
    }
}

// Load Impact Stats
function loadImpactStats() {
    const container = document.getElementById('impactStatsContainer');
    const stats = currentContent.impact.stats || [];
    
    container.innerHTML = stats.map((stat, index) => `
        <div class="stat-card" data-index="${index}">
            <div class="grid grid-2">
                <div class="form-group">
                    <label>Number</label>
                    <input type="text" class="stat-number" value="${stat.number}" required>
                </div>
                <div class="form-group">
                    <label>Label</label>
                    <input type="text" class="stat-label" value="${stat.label}" required>
                </div>
            </div>
            <div class="form-group">
                <label>Icon Class</label>
                <input type="text" class="stat-icon" value="${stat.icon}" placeholder="fas fa-users">
            </div>
            <button class="btn btn-danger" onclick="removeImpactStat(${index})">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
    `).join('');
}

// Add Impact Stat
function addImpactStat() {
    const container = document.getElementById('impactStatsContainer');
    const index = container.children.length;
    
    const newStat = document.createElement('div');
    newStat.className = 'stat-card';
    newStat.dataset.index = index;
    newStat.innerHTML = `
        <div class="grid grid-2">
            <div class="form-group">
                <label>Number</label>
                <input type="text" class="stat-number" value="" required>
            </div>
            <div class="form-group">
                <label>Label</label>
                <input type="text" class="stat-label" value="" required>
            </div>
        </div>
        <div class="form-group">
            <label>Icon Class</label>
            <input type="text" class="stat-icon" value="fas fa-star" placeholder="fas fa-users">
        </div>
        <button class="btn btn-danger" onclick="removeImpactStat(${index})">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    
    container.appendChild(newStat);
}

// Remove Impact Stat
function removeImpactStat(index) {
    if (!confirm('Remove this stat?')) return;
    
    const container = document.getElementById('impactStatsContainer');
    const cards = container.querySelectorAll('.stat-card');
    if (cards[index]) {
        cards[index].remove();
    }
}

// Save Impact Stats
async function saveImpactStats() {
    const title = document.getElementById('impactTitle').value;
    const subtitle = document.getElementById('impactSubtitle').value;
    
    const container = document.getElementById('impactStatsContainer');
    const cards = container.querySelectorAll('.stat-card');
    
    const stats = Array.from(cards).map(card => ({
        number: card.querySelector('.stat-number').value,
        label: card.querySelector('.stat-label').value,
        icon: card.querySelector('.stat-icon').value || 'fas fa-star'
    }));
    
    try {
        const result = await apiCall('/admin/update-impact', {
            method: 'POST',
            body: JSON.stringify({ title, subtitle, stats })
        });
        
        if (result.success) {
            showAlert('Impact section updated successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to update impact section', 'error');
        }
    } catch (error) {
        showAlert('Error updating impact section: ' + error.message, 'error');
    }
}

// Save Mission Impact (single block)
async function saveMissionImpact() {
    const heading = document.getElementById('missionImpactHeading').value;
    const text = document.getElementById('missionImpactText').value;
    const author = document.getElementById('missionImpactAuthor').value;

    try {
        const result = await apiCall('/admin/update-mission-impact', {
            method: 'POST',
            body: JSON.stringify({ heading, text, author })
        });

        if (result && result.success) {
            showAlert('Mission impact updated successfully!');
            await loadContent();
        } else {
            showAlert((result && result.message) ? result.message : 'Failed to update mission impact', 'error');
        }
    } catch (error) {
        showAlert('Error updating mission impact: ' + error.message, 'error');
    }
}

// Remove Mission Impact image
async function removeMissionImpactImage() {
    if (!confirm('Are you sure you want to remove the mission impact image?')) {
        return;
    }

    try {
        const data = await apiCall('/admin/remove-mission-impact-image', {
            method: 'POST'
        });

        if (data && data.success) {
            showAlert('Mission impact image removed successfully!');
            await loadContent();
        } else {
            showAlert((data && data.message) ? data.message : 'Failed to remove mission impact image', 'error');
        }
    } catch (error) {
        showAlert('Error removing mission impact image: ' + error.message, 'error');
    }
}


// Load Stories
function loadStories() {
    const grid = document.getElementById('storiesGrid');
    const stories = currentContent.stories || [];
    
    grid.innerHTML = stories.map(story => `
        <div class="story-card">
            <img src="${story.image}" alt="${story.name}">
            <h3>${story.name}</h3>
            <p>${story.story}</p>
            <div class="card-actions">
                <button class="btn btn-info" onclick="editStory(${story.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="deleteStory(${story.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Show Add Story Form
function showAddStoryForm() {
    const formHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-top: 20px;">
            <h3>Add New Story</h3>
            <form id="addStoryForm">
                <div class="form-group">
                    <label>Name/Title</label>
                    <input type="text" id="newStoryName" required>
                </div>
                <div class="form-group">
                    <label>Story</label>
                    <textarea id="newStoryStory" required></textarea>
                </div>
                <div class="form-group">
                    <label>Story Image</label>
                    <input type="file" id="newStoryImageFile" accept="image/*" required>
                    <div id="newStoryImageLoading" class="loading">Uploading...</div>
                    <input type="hidden" id="newStoryImage" required>
                    <div id="newStoryImagePreview"></div>
                    <small>Choose an image to upload (saved to Cloudinary)</small>
                </div>
                <button type="submit" class="btn btn-success">
                    <i class="fas fa-plus"></i> Add Story
                </button>
                <button type="button" class="btn btn-secondary" onclick="cancelAddStory()">
                    Cancel
                </button>
            </form>
        </div>
    `;
    
    const container = document.querySelector('#stories .section-card');
    const existingForm = document.getElementById('addStoryForm');
    if (!existingForm) {
        container.insertAdjacentHTML('beforeend', formHTML);
        
        // Setup story image upload (Cloudinary)
        const newStoryFileInput = document.getElementById('newStoryImageFile');
        newStoryFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const imageUrl = await uploadImageToCloudinary(file, 'newStoryImageLoading');
            if (imageUrl) {
                document.getElementById('newStoryImage').value = imageUrl;
                showCurrentImage('newStoryImagePreview', imageUrl);
            }
        });

        document.getElementById('addStoryForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                name: document.getElementById('newStoryName').value,
                story: document.getElementById('newStoryStory').value,
                image: document.getElementById('newStoryImage').value
            };

            if (!data.image) {
                showAlert('Please upload a story image first.', 'error');
                return;
            }
            
            try {
                const result = await apiCall('/admin/add-story', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });
                
                if (result.success) {
                    showAlert('Story added successfully!');
                    await loadContent();
                    cancelAddStory();
                } else {
                    showAlert(result.message || 'Failed to add story', 'error');
                }
            } catch (error) {
                showAlert('Error adding story: ' + error.message, 'error');
            }
        });
    }
}

function cancelAddStory() {
    const form = document.getElementById('addStoryForm');
    if (form) {
        form.closest('div').remove();
    }
}

// Edit Story
function editStory(id) {
    const story = currentContent.stories.find(s => s.id === id);
    if (!story) return;
    
    const formHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-top: 20px;" id="editStoryForm-${id}">
            <h3>Edit Story</h3>
            <form>
                <div class="form-group">
                    <label>Name/Title</label>
                    <input type="text" id="editStoryName-${id}" value="${story.name}" required>
                </div>
                <div class="form-group">
                    <label>Story</label>
                    <textarea id="editStoryStory-${id}" required>${story.story}</textarea>
                </div>
                <div class="form-group">
                    <label>Story Image</label>
                    <input type="file" id="editStoryImageFile-${id}" accept="image/*">
                    <div id="editStoryImageLoading-${id}" class="loading">Uploading...</div>
                    <input type="hidden" id="editStoryImage-${id}" value="${story.image}" required>
                    <div id="editStoryImagePreview-${id}"></div>
                    <small>Upload a new image (optional). Current image shown below.</small>
                    <div style="text-align: center; margin: 15px 0;">
                        <p style="font-weight: 600; color: #667eea; margin-bottom: 10px;">Current Image:</p>
                        <img src="${story.image}" class="current-image" alt="Current image">
                    </div>
                </div>
                <button type="submit" class="btn btn-success">
                    <i class="fas fa-save"></i> Save Changes
                </button>
                <button type="button" class="btn btn-secondary" onclick="cancelEditStory(${id})">
                    Cancel
                </button>
            </form>
        </div>
    `;
    
    const existing = document.getElementById(`editStoryForm-${id}`);
    if (existing) {
        existing.remove();
        return;
    }
    
    const container = document.querySelector('#stories .section-card');
    container.insertAdjacentHTML('beforeend', formHTML);
    
    // Setup story image upload (Cloudinary) for edit form
    const editStoryFileInput = document.getElementById(`editStoryImageFile-${id}`);
    const editStoryPreviewId = `editStoryImagePreview-${id}`;
    showCurrentImage(editStoryPreviewId, story.image);

    editStoryFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = await uploadImageToCloudinary(file, `editStoryImageLoading-${id}`);
        if (imageUrl) {
            document.getElementById(`editStoryImage-${id}`).value = imageUrl;
            showCurrentImage(editStoryPreviewId, imageUrl);
        }
    });

    document.querySelector(`#editStoryForm-${id} form`).addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            id: id,
            name: document.getElementById(`editStoryName-${id}`).value,
            story: document.getElementById(`editStoryStory-${id}`).value,
            image: document.getElementById(`editStoryImage-${id}`).value
        };

        if (!data.image) {
            showAlert('Please upload a story image first.', 'error');
            return;
        }
        
        try {
            const result = await apiCall('/admin/update-story', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            
            if (result.success) {
                showAlert('Story updated successfully!');
                await loadContent();
                cancelEditStory(id);
            } else {
                showAlert(result.message || 'Failed to update story', 'error');
            }
        } catch (error) {
            showAlert('Error updating story: ' + error.message, 'error');
        }
    });
}

function cancelEditStory(id) {
    const form = document.getElementById(`editStoryForm-${id}`);
    if (form) {
        form.remove();
    }
}

// Delete Story
async function deleteStory(id) {
    if (!confirm('Are you sure you want to delete this story?')) return;
    
    try {
        const result = await apiCall('/admin/delete-story', {
            method: 'POST',
            body: JSON.stringify({ id })
        });
        
        if (result.success) {
            showAlert('Story deleted successfully!');
            await loadContent();
        } else {
            showAlert(result.message || 'Failed to delete story', 'error');
        }
    } catch (error) {
        showAlert('Error deleting story: ' + error.message, 'error');
    }
}

// Load Submissions
async function loadSubmissions() {
    const loading = document.getElementById('submissionsLoading');
    const container = document.getElementById('submissionsContainer');
    
    loading.classList.add('show');
    
    try {
        const data = await apiCall('/admin/submissions');
        
        if (data && data.success) {
            const submissions = data.submissions || [];
            
            if (submissions.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No submissions yet.</p>';
            } else {
                container.innerHTML = `
                    <div class="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Age</th>
                                    <th>Location</th>
                                    <th>Message</th>
                                    <th>Email Status</th>
                                    <th>Submitted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${submissions.map(sub => `
                                    <tr>
                                        <td><strong>#${sub.id}</strong></td>
                                        <td>${sub.name}</td>
                                        <td><a href="mailto:${sub.email}">${sub.email}</a></td>
                                        <td><a href="tel:${sub.phone}">${sub.phone}</a></td>
                                        <td>${sub.age}</td>
                                        <td>${sub.state}, ${sub.country}</td>
                                        <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis;" title="${sub.message}">${sub.message}</td>
                                        <td>
                                            ${sub.email_sent ? 
                                                '<span class="badge badge-success">✓ Sent</span>' : 
                                                '<span class="badge badge-warning">⚠ Failed</span>'}
                                        </td>
                                        <td>${new Date(sub.submitted_at).toLocaleString()}</td>
                                        <td>
                                            <button class="btn btn-danger" style="padding: 5px 10px;" onclick="deleteSubmission(${sub.id})">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <p style="margin-top: 20px; color: #666; text-align: center;">
                        Total: ${submissions.length} submission(s)
                    </p>
                `;
            }
        } else {
            container.innerHTML = '<p style="text-align: center; color: red;">Failed to load submissions.</p>';
        }
    } catch (error) {
        container.innerHTML = '<p style="text-align: center; color: red;">Error loading submissions.</p>';
        showAlert('Error loading submissions: ' + error.message, 'error');
    } finally {
        loading.classList.remove('show');
    }
}

// Delete Submission
async function deleteSubmission(id) {
    if (!confirm('Are you sure you want to delete this submission?')) return;
    
    try {
        const result = await apiCall('/admin/delete-submission', {
            method: 'POST',
            body: JSON.stringify({ id })
        });
        
        if (result.success) {
            showAlert('Submission deleted successfully!');
            await loadSubmissions();
        } else {
            showAlert(result.message || 'Failed to delete submission', 'error');
        }
    } catch (error) {
        showAlert('Error deleting submission: ' + error.message, 'error');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadContent();
    
    // Setup image uploads
    setupImageUpload('homeImageInput', 'home');
    setupImageUpload('missionImageInput', 'mission');
    setupImageUpload('aboutImageInput', 'about');
    setupMissionImpactImageUpload();
});
