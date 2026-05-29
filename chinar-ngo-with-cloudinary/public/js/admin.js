// Check authentication
const sessionId = localStorage.getItem('adminSessionId');
if (!sessionId) {
    window.location.href = '/9374205';
}

// Global variables
let currentContent = null;
let projectImageUrl = null;
let storyImageUrl = null;
let cloudinaryWidget = null;
let cloudName = '';

// Load content and Cloudinary config on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCloudinaryConfig();
    loadContent();
});

// Load Cloudinary configuration
async function loadCloudinaryConfig() {
    const data = await apiCall('/admin/cloudinary-config');
    if (data && data.success && data.cloudName) {
        cloudName = data.cloudName;
        console.log('✅ Cloudinary configured:', cloudName);
    } else {
        console.warn('⚠️  Cloudinary not configured');
        showAlert('Cloudinary not configured. Please set up credentials in .env file.', 'warning');
    }
}

// Open Cloudinary widget
function openCloudinaryWidget(callback) {
    if (!cloudName) {
        showAlert('Cloudinary is not configured. Please add credentials to .env file.', 'error');
        return;
    }
    
    if (typeof cloudinary === 'undefined') {
        showAlert('Cloudinary widget not loaded. Please refresh the page.', 'error');
        return;
    }
    
    // Create widget if not exists
    if (!cloudinaryWidget) {
        cloudinaryWidget = cloudinary.createUploadWidget({
            cloudName: cloudName,
            uploadPreset: 'ml_default', // Use the default unsigned preset
            sources: ['local', 'url', 'camera'],
            multiple: false,
            maxFiles: 1,
            clientAllowedFormats: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'ico', 'svg'],
            maxImageFileSize: 10000000, // 10MB
            folder: 'chinar-ngo',
            resourceType: 'image',
            styles: {
                palette: {
                    window: '#FFFFFF',
                    windowBorder: '#667eea',
                    tabIcon: '#667eea',
                    menuIcons: '#667eea',
                    textDark: '#000000',
                    textLight: '#FFFFFF',
                    link: '#667eea',
                    action: '#667eea',
                    inactiveTabIcon: '#0E2F5A',
                    error: '#e74c3c',
                    inProgress: '#667eea',
                    complete: '#2ecc71',
                    sourceBg: '#F4F4F5'
                }
            }
        }, (error, result) => {
            if (!error && result && result.event === 'success') {
                console.log('Upload successful:', result.info);
                callback(result.info.secure_url);
            } else if (error) {
                console.error('Cloudinary upload error:', error);
                showAlert('Image upload failed: ' + error.message, 'error');
            }
        });
    }
    
    cloudinaryWidget.open();
}

// Switch tabs
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.closest('.tab').classList.add('active');
    
    // Update content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${tabName}-section`).classList.add('active');
}

// Show alert
function showAlert(message, type = 'success') {
    const alert = document.getElementById('globalAlert');
    alert.className = `alert alert-${type} show`;
    alert.textContent = message;
    
    setTimeout(() => {
        alert.classList.remove('show');
    }, 5000);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// API call helper
async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method: method,
        headers: {
            'X-Session-Id': sessionId
        }
    };
    
    if (body && !(body instanceof FormData)) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    } else if (body instanceof FormData) {
        options.body = body;
    }
    
    try {
        const response = await fetch(endpoint, options);
        const data = await response.json();
        
        if (response.status === 401) {
            localStorage.removeItem('adminSessionId');
            window.location.href = '/9374205';
            return null;
        }
        
        return data;
    } catch (error) {
        console.error('API call error:', error);
        return { success: false, message: 'Network error occurred' };
    }
}

// Load content
async function loadContent() {
    const data = await apiCall('/admin/content');
    
    if (data && data.success) {
        currentContent = data.content;
        populateFields();
    } else {
        showAlert('Failed to load content', 'error');
    }
}

// Populate form fields
function populateFields() {
    if (!currentContent) return;
    
    // Home section
    document.getElementById('homeTitle').value = currentContent.home.title || '';
    document.getElementById('homeSubtitle').value = currentContent.home.subtitle || '';
    document.getElementById('homeDescription').value = currentContent.home.description || '';
    if (currentContent.home.backgroundImage) {
        showImagePreview('homeImagePreview', currentContent.home.backgroundImage);
    }
    
    // Mission section
    document.getElementById('missionTitle').value = currentContent.mission.title || '';
    document.getElementById('missionSubtitle').value = currentContent.mission.subtitle || '';
    document.getElementById('missionHeading').value = currentContent.mission.heading || '';
    document.getElementById('missionParagraph1').value = currentContent.mission.paragraph1 || '';
    document.getElementById('missionParagraph2').value = currentContent.mission.paragraph2 || '';
    document.getElementById('missionImagePosition').value = currentContent.mission.imagePosition || 'right';
    if (currentContent.mission.image) {
        showImagePreview('missionImagePreview', currentContent.mission.image);
    }
    
    // Mission values
    renderMissionValues();
    
    // About section
    document.getElementById('aboutTitle').value = currentContent.about.title || '';
    document.getElementById('aboutSubtitle').value = currentContent.about.subtitle || '';
    document.getElementById('aboutHeading').value = currentContent.about.heading || '';
    document.getElementById('aboutParagraph1').value = currentContent.about.paragraph1 || '';
    document.getElementById('aboutParagraph2').value = currentContent.about.paragraph2 || '';
    document.getElementById('aboutParagraph3').value = currentContent.about.paragraph3 || '';
    document.getElementById('aboutImagePosition').value = currentContent.about.imagePosition || 'left';
    if (currentContent.about.image) {
        showImagePreview('aboutImagePreview', currentContent.about.image);
    }
    
    // Impact section
    document.getElementById('impactTitle').value = currentContent.impact.title || '';
    document.getElementById('impactSubtitle').value = currentContent.impact.subtitle || '';
    if (currentContent.impact.stats && currentContent.impact.stats.length >= 4) {
        document.getElementById('stat1Number').value = currentContent.impact.stats[0].number || '';
        document.getElementById('stat1Label').value = currentContent.impact.stats[0].label || '';
        document.getElementById('stat2Number').value = currentContent.impact.stats[1].number || '';
        document.getElementById('stat2Label').value = currentContent.impact.stats[1].label || '';
        document.getElementById('stat3Number').value = currentContent.impact.stats[2].number || '';
        document.getElementById('stat3Label').value = currentContent.impact.stats[2].label || '';
        document.getElementById('stat4Number').value = currentContent.impact.stats[3].number || '';
        document.getElementById('stat4Label').value = currentContent.impact.stats[3].label || '';
    }
    
    // Logo
    if (currentContent.logo) {
        showImagePreview('logoImagePreview', currentContent.logo);
    }
    
    // Favicon
    if (currentContent.favicon) {
        const faviconPreview = document.getElementById('faviconImagePreview');
        faviconPreview.innerHTML = `<p style="color: #2ecc71; padding: 20px; text-align: center;"><i class="fas fa-check-circle"></i> Current favicon set</p>`;
        
        // Update favicon in browser
        const faviconLink = document.getElementById('favicon');
        if (faviconLink) {
            faviconLink.href = currentContent.favicon;
        }
    }
    
    // Projects
    renderProjects();
    
    // Stories
    renderStories();
}

// Show image preview
function showImagePreview(elementId, imageUrl) {
    const preview = document.getElementById(elementId);
    preview.innerHTML = `<img src="${imageUrl}" alt="Preview" style="max-width: 100%; border-radius: 8px;">`;
}

// Upload image via Cloudinary widget
function uploadImageViaCloudinary(section) {
    openCloudinaryWidget(async (imageUrl) => {
        // Show loading
        const infoElement = document.getElementById(`${section}ImageInfo`);
        infoElement.classList.add('show');
        infoElement.innerHTML = '<div class="loader"></div> Saving...';
        
        // Get old image URL
        let oldImageUrl = '';
        if (section === 'home' && currentContent.home) {
            oldImageUrl = currentContent.home.backgroundImage;
        } else if (section === 'mission' && currentContent.mission) {
            oldImageUrl = currentContent.mission.image;
        } else if (section === 'about' && currentContent.about) {
            oldImageUrl = currentContent.about.image;
        } else if (section === 'logo') {
            oldImageUrl = currentContent.logo;
        } else if (section === 'favicon') {
            oldImageUrl = currentContent.favicon;
        }
        
        // Update image
        const data = await apiCall('/admin/update-image', 'POST', {
            section: section,
            imageUrl: imageUrl,
            oldImageUrl: oldImageUrl
        });
        
        if (data && data.success) {
            showImagePreview(`${section}ImagePreview`, imageUrl);
            infoElement.innerHTML = '<i class="fas fa-check-circle"></i> Image updated!';
            
            // Update current content
            if (section === 'home') currentContent.home.backgroundImage = imageUrl;
            else if (section === 'mission') currentContent.mission.image = imageUrl;
            else if (section === 'about') currentContent.about.image = imageUrl;
            else if (section === 'logo') currentContent.logo = imageUrl;
            else if (section === 'favicon') currentContent.favicon = imageUrl;
            
            showAlert(data.message, 'success');
            
            setTimeout(() => {
                infoElement.classList.remove('show');
            }, 3000);
        } else {
            infoElement.innerHTML = '<i class="fas fa-times-circle"></i> Upload failed';
            showAlert(data?.message || 'Failed to update image', 'error');
            
            setTimeout(() => {
                infoElement.classList.remove('show');
            }, 3000);
        }
    });
}

// Remove section image
async function removeSectionImage(section) {
    if (!confirm('Are you sure you want to remove this image? The layout will adjust automatically.')) {
        return;
    }
    
    const data = await apiCall('/admin/remove-section-image', 'POST', { section });
    
    if (data && data.success) {
        const preview = document.getElementById(`${section}ImagePreview`);
        preview.innerHTML = '<p style="color: #95a5a6; padding: 20px; text-align: center;">No image</p>';
        
        // Update current content
        if (section === 'mission') currentContent.mission.image = '';
        else if (section === 'about') currentContent.about.image = '';
        else if (section === 'home') currentContent.home.backgroundImage = '';
        
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to remove image', 'error');
    }
}

// Update home content
async function updateHome() {
    const data = await apiCall('/admin/update-home', 'POST', {
        title: document.getElementById('homeTitle').value,
        subtitle: document.getElementById('homeSubtitle').value,
        description: document.getElementById('homeDescription').value
    });
    
    if (data && data.success) {
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update home content', 'error');
    }
}

// Render mission values
function renderMissionValues() {
    const container = document.getElementById('missionValuesList');
    if (!currentContent || !currentContent.mission || !currentContent.mission.values) return;
    
    container.innerHTML = currentContent.mission.values.map((value, index) => `
        <div class="value-item" style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 10px; border: 1px solid #e0e0e0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <h4 style="margin: 0;"><i class="${value.icon}"></i> ${value.title}</h4>
                <button onclick="removeValue(${index})" class="btn btn-sm btn-danger">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <p style="margin: 0; color: #666;">${value.description}</p>
        </div>
    `).join('');
}

// Add mission value
function addValue() {
    const title = prompt('Enter value title:');
    if (!title) return;
    
    const description = prompt('Enter value description:');
    if (!description) return;
    
    const icon = prompt('Enter Font Awesome icon class (e.g., fas fa-heart):', 'fas fa-star');
    
    currentContent.mission.values.push({
        icon: icon || 'fas fa-star',
        title: title,
        description: description
    });
    
    renderMissionValues();
    updateMissionValues();
}

// Remove mission value
function removeValue(index) {
    if (!confirm('Are you sure you want to remove this value?')) return;
    
    currentContent.mission.values.splice(index, 1);
    renderMissionValues();
    updateMissionValues();
}

// Update mission values
async function updateMissionValues() {
    const data = await apiCall('/admin/update-mission-values', 'POST', {
        values: currentContent.mission.values
    });
    
    if (data && data.success) {
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update mission values', 'error');
    }
}

// Update mission content
async function updateMission() {
    const data = await apiCall('/admin/update-mission', 'POST', {
        title: document.getElementById('missionTitle').value,
        subtitle: document.getElementById('missionSubtitle').value,
        heading: document.getElementById('missionHeading').value,
        paragraph1: document.getElementById('missionParagraph1').value,
        paragraph2: document.getElementById('missionParagraph2').value,
        imagePosition: document.getElementById('missionImagePosition').value
    });
    
    if (data && data.success) {
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update mission content', 'error');
    }
}

// Update about content
async function updateAbout() {
    const data = await apiCall('/admin/update-about', 'POST', {
        title: document.getElementById('aboutTitle').value,
        subtitle: document.getElementById('aboutSubtitle').value,
        heading: document.getElementById('aboutHeading').value,
        paragraph1: document.getElementById('aboutParagraph1').value,
        paragraph2: document.getElementById('aboutParagraph2').value,
        paragraph3: document.getElementById('aboutParagraph3').value,
        imagePosition: document.getElementById('aboutImagePosition').value
    });
    
    if (data && data.success) {
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update about content', 'error');
    }
}

// Render projects
function renderProjects() {
    const container = document.getElementById('projectsList');
    if (!currentContent || !currentContent.projects) return;
    
    container.innerHTML = currentContent.projects.map(project => `
        <div class="project-card">
            <img src="${project.image}" alt="${project.title}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
            <div class="project-info">
                <h3><i class="${project.icon}"></i> ${project.title}</h3>
                <p>${project.description}</p>
                <div class="project-actions">
                    <button onclick="editProject(${project.id})" class="btn btn-sm btn-primary">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="deleteProject(${project.id})" class="btn btn-sm btn-danger">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add project
function addProject() {
    openCloudinaryWidget((imageUrl) => {
        const title = prompt('Enter project title:');
        if (!title) return;
        
        const description = prompt('Enter project description:');
        if (!description) return;
        
        const icon = prompt('Enter Font Awesome icon class (e.g., fas fa-graduation-cap):', 'fas fa-star');
        
        apiCall('/admin/add-project', 'POST', {
            title: title,
            description: description,
            image: imageUrl,
            icon: icon || 'fas fa-star'
        }).then(data => {
            if (data && data.success) {
                currentContent.projects.push(data.project);
                renderProjects();
                showAlert(data.message, 'success');
            } else {
                showAlert(data?.message || 'Failed to add project', 'error');
            }
        });
    });
}

// Edit project
function editProject(id) {
    const project = currentContent.projects.find(p => p.id === id);
    if (!project) return;
    
    const title = prompt('Enter project title:', project.title);
    if (!title) return;
    
    const description = prompt('Enter project description:', project.description);
    if (!description) return;
    
    const icon = prompt('Enter Font Awesome icon class:', project.icon);
    
    const changeImage = confirm('Do you want to change the project image?');
    
    if (changeImage) {
        openCloudinaryWidget((imageUrl) => {
            updateProjectData(id, title, description, imageUrl, icon);
        });
    } else {
        updateProjectData(id, title, description, project.image, icon);
    }
}

// Update project data
async function updateProjectData(id, title, description, image, icon) {
    const data = await apiCall('/admin/update-project', 'POST', {
        id: id,
        title: title,
        description: description,
        image: image,
        icon: icon
    });
    
    if (data && data.success) {
        const projectIndex = currentContent.projects.findIndex(p => p.id === id);
        if (projectIndex !== -1) {
            currentContent.projects[projectIndex] = { id, title, description, image, icon };
        }
        renderProjects();
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update project', 'error');
    }
}

// Delete project
async function deleteProject(id) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    
    const data = await apiCall('/admin/delete-project', 'POST', { id });
    
    if (data && data.success) {
        currentContent.projects = currentContent.projects.filter(p => p.id !== id);
        renderProjects();
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to delete project', 'error');
    }
}

// Update impact stats
async function updateImpact() {
    const stats = [
        {
            number: document.getElementById('stat1Number').value,
            label: document.getElementById('stat1Label').value,
            icon: 'fas fa-users'
        },
        {
            number: document.getElementById('stat2Number').value,
            label: document.getElementById('stat2Label').value,
            icon: 'fas fa-project-diagram'
        },
        {
            number: document.getElementById('stat3Number').value,
            label: document.getElementById('stat3Label').value,
            icon: 'fas fa-hands-helping'
        },
        {
            number: document.getElementById('stat4Number').value,
            label: document.getElementById('stat4Label').value,
            icon: 'fas fa-globe'
        }
    ];
    
    const data = await apiCall('/admin/update-impact', 'POST', {
        title: document.getElementById('impactTitle').value,
        subtitle: document.getElementById('impactSubtitle').value,
        stats: stats
    });
    
    if (data && data.success) {
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update impact stats', 'error');
    }
}

// Render stories
function renderStories() {
    const container = document.getElementById('storiesList');
    if (!currentContent || !currentContent.stories) return;
    
    container.innerHTML = currentContent.stories.map(story => `
        <div class="story-card">
            <img src="${story.image}" alt="${story.name}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
            <div class="story-info">
                <h3>${story.name}</h3>
                <p>${story.story}</p>
                <div class="story-actions">
                    <button onclick="editStory(${story.id})" class="btn btn-sm btn-primary">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="deleteStory(${story.id})" class="btn btn-sm btn-danger">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add story
function addStory() {
    openCloudinaryWidget((imageUrl) => {
        const name = prompt('Enter story title:');
        if (!name) return;
        
        const story = prompt('Enter story content:');
        if (!story) return;
        
        apiCall('/admin/add-story', 'POST', {
            name: name,
            story: story,
            image: imageUrl
        }).then(data => {
            if (data && data.success) {
                currentContent.stories.push(data.story);
                renderStories();
                showAlert(data.message, 'success');
            } else {
                showAlert(data?.message || 'Failed to add story', 'error');
            }
        });
    });
}

// Edit story
function editStory(id) {
    const story = currentContent.stories.find(s => s.id === id);
    if (!story) return;
    
    const name = prompt('Enter story title:', story.name);
    if (!name) return;
    
    const storyContent = prompt('Enter story content:', story.story);
    if (!storyContent) return;
    
    const changeImage = confirm('Do you want to change the story image?');
    
    if (changeImage) {
        openCloudinaryWidget((imageUrl) => {
            updateStoryData(id, name, storyContent, imageUrl);
        });
    } else {
        updateStoryData(id, name, storyContent, story.image);
    }
}

// Update story data
async function updateStoryData(id, name, story, image) {
    const data = await apiCall('/admin/update-story', 'POST', {
        id: id,
        name: name,
        story: story,
        image: image
    });
    
    if (data && data.success) {
        const storyIndex = currentContent.stories.findIndex(s => s.id === id);
        if (storyIndex !== -1) {
            currentContent.stories[storyIndex] = { id, name, story, image };
        }
        renderStories();
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to update story', 'error');
    }
}

// Delete story
async function deleteStory(id) {
    if (!confirm('Are you sure you want to delete this story?')) return;
    
    const data = await apiCall('/admin/delete-story', 'POST', { id });
    
    if (data && data.success) {
        currentContent.stories = currentContent.stories.filter(s => s.id !== id);
        renderStories();
        showAlert(data.message, 'success');
    } else {
        showAlert(data?.message || 'Failed to delete story', 'error');
    }
}

// Logout
async function logout() {
    await apiCall('/admin/logout', 'POST');
    localStorage.removeItem('adminSessionId');
    window.location.href = '/9374205';
}

// Preview site
function previewSite() {
    window.open('/', '_blank');
}
