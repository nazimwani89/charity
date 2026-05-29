const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Content file path
const contentFilePath = path.join(__dirname, '../config/content.json');

// Load content
function loadContent() {
  try {
    const data = fs.readFileSync(contentFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading content:', error);
    return null;
  }
}

// Save content
function saveContent(content) {
  try {
    fs.writeFileSync(contentFilePath, JSON.stringify(content, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error saving content:', error);
    return false;
  }
}

// Configure multer for memory storage (for Cloudinary upload)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper function to upload to Cloudinary
async function uploadToCloudinary(buffer, folder = 'chinar-ngo') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: 'auto'
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    uploadStream.end(buffer);
  });
}

// Helper function to delete from Cloudinary
async function deleteFromCloudinary(imageUrl) {
  try {
    // Extract public_id from Cloudinary URL
    const urlParts = imageUrl.split('/');
    const versionIndex = urlParts.findIndex(part => part.startsWith('v'));
    if (versionIndex === -1) return false;
    
    const pathAfterVersion = urlParts.slice(versionIndex + 1).join('/');
    const publicId = pathAfterVersion.replace(/\.[^/.]+$/, ''); // Remove extension
    
    if (publicId) {
      const result = await cloudinary.uploader.destroy(publicId);
      console.log('Cloudinary delete result:', result);
      return result.result === 'ok';
    }
    return false;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    return false;
  }
}

// Admin credentials (hardcoded for security)
const ADMIN_CREDENTIALS = {
  email: 'admin@chinarfoundation.org',
  // Password: Admin@123 (hashed with SHA256)
  password: crypto.createHash('sha256').update('Admin@123').digest('hex')
};

// Session storage (in-memory for simplicity)
const sessions = new Map();

// Middleware to check authentication
function requireAuth(req, res, next) {
  const sessionId = req.headers['x-session-id'];
  
  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  
  const session = sessions.get(sessionId);
  if (Date.now() > session.expires) {
    sessions.delete(sessionId);
    return res.status(401).json({ success: false, message: 'Session expired' });
  }
  
  next();
}

// Home page
router.get('/', (req, res) => {
  const content = loadContent();
  res.render('index', {
    title: 'Chinar Charity Foundation - Helping Those in Need',
    submitted: false,
    content: content
  });
});

// Admin login page - Secret route
router.get('/9374205', (req, res) => {
  res.render('admin-login', {
    title: 'Admin Panel - Chinar Charity Foundation'
  });
});

// Admin login
router.post('/9374205/login', (req, res) => {
  const { email, password } = req.body;
  
  // Validate input
  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Email and password are required' 
    });
  }
  
  // Hash the provided password
  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
  
  // Check credentials
  if (email === ADMIN_CREDENTIALS.email && hashedPassword === ADMIN_CREDENTIALS.password) {
    // Create session
    const sessionId = crypto.randomBytes(32).toString('hex');
    sessions.set(sessionId, {
      email: email,
      expires: Date.now() + (2 * 60 * 60 * 1000) // 2 hours
    });
    
    res.json({ 
      success: true, 
      message: 'Login successful',
      sessionId: sessionId
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: 'Invalid email or password' 
    });
  }
});

// Admin dashboard
router.get('/9374205/dashboard', (req, res) => {
  res.render('admin-dashboard', {
    title: 'Admin Dashboard - Chinar Charity Foundation'
  });
});

// Get content
router.get('/admin/content', requireAuth, (req, res) => {
  const content = loadContent();
  if (content) {
    res.json({ success: true, content: content });
  } else {
    res.status(500).json({ success: false, message: 'Failed to load content' });
  }
});

// Update home content
router.post('/admin/update-home', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { title, subtitle, description } = req.body;
  
  // Validate input
  if (!title || !subtitle || !description) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }
  
  content.home.title = title.trim();
  content.home.subtitle = subtitle.trim();
  content.home.description = description.trim();
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Home content updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Update mission content
router.post('/admin/update-mission', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { title, subtitle, heading, paragraph1, paragraph2, imagePosition } = req.body;
  
  // Validate input
  if (!title || !subtitle || !heading || !paragraph1 || !paragraph2) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }
  
  content.mission.title = title.trim();
  content.mission.subtitle = subtitle.trim();
  content.mission.heading = heading.trim();
  content.mission.paragraph1 = paragraph1.trim();
  content.mission.paragraph2 = paragraph2.trim();
  if (imagePosition) {
    content.mission.imagePosition = imagePosition;
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Mission content updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Update about content
router.post('/admin/update-about', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { title, subtitle, heading, paragraph1, paragraph2, paragraph3, imagePosition } = req.body;
  
  // Validate input
  if (!title || !subtitle || !heading || !paragraph1 || !paragraph2 || !paragraph3) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }
  
  content.about.title = title.trim();
  content.about.subtitle = subtitle.trim();
  content.about.heading = heading.trim();
  content.about.paragraph1 = paragraph1.trim();
  content.about.paragraph2 = paragraph2.trim();
  content.about.paragraph3 = paragraph3.trim();
  if (imagePosition) {
    content.about.imagePosition = imagePosition;
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'About content updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Upload image to Cloudinary
router.post('/admin/upload-image', requireAuth, upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ 
      success: false, 
      message: 'No image file provided' 
    });
  }
  
  try {
    // Upload to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer);
    
    res.json({ 
      success: true, 
      message: 'Image uploaded successfully',
      imageUrl: result.secure_url,
      publicId: result.public_id
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to upload image to Cloudinary' 
    });
  }
});

// Update section image
router.post('/admin/update-image', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { section, imageUrl } = req.body;
  
  if (!section || !imageUrl) {
    return res.status(400).json({ 
      success: false, 
      message: 'Section and image URL are required' 
    });
  }
  
  // Get old image URL for deletion
  let oldImageUrl = null;
  
  // Update based on section
  if (section === 'home') {
    oldImageUrl = content.home.backgroundImage;
    content.home.backgroundImage = imageUrl;
  } else if (section === 'mission') {
    oldImageUrl = content.mission.image;
    content.mission.image = imageUrl;
  } else if (section === 'about') {
    oldImageUrl = content.about.image;
    content.about.image = imageUrl;
  } else {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid section' 
    });
  }
  
  // Delete old image from Cloudinary if it exists and is a Cloudinary URL
  if (oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(oldImageUrl);
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Image updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Remove image from section (set to empty/null)
router.post('/admin/remove-section-image', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { section } = req.body;
  
  if (!section) {
    return res.status(400).json({ 
      success: false, 
      message: 'Section is required' 
    });
  }
  
  let oldImageUrl = null;
  
  // Remove based on section
  if (section === 'mission') {
    oldImageUrl = content.mission.image;
    content.mission.image = '';
  } else if (section === 'about') {
    oldImageUrl = content.about.image;
    content.about.image = '';
  } else {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid section. Only mission and about images can be removed.' 
    });
  }
  
  // Delete from Cloudinary if it's a Cloudinary URL
  if (oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(oldImageUrl);
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Image removed from section successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Add project
router.post('/admin/add-project', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { title, description, image, icon } = req.body;
  
  if (!title || !description || !image) {
    return res.status(400).json({ 
      success: false, 
      message: 'Title, description, and image are required' 
    });
  }
  
  const newProject = {
    id: Date.now(),
    title: title.trim(),
    description: description.trim(),
    image: image.trim(),
    icon: icon || 'fas fa-star'
  };
  
  content.projects.push(newProject);
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Project added successfully', project: newProject });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Update project
router.post('/admin/update-project', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { id, title, description, image, icon } = req.body;
  
  if (!id || !title || !description || !image) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }
  
  const projectIndex = content.projects.findIndex(p => p.id === parseInt(id));
  if (projectIndex === -1) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }
  
  // Get old image URL for deletion
  const oldImageUrl = content.projects[projectIndex].image;
  
  content.projects[projectIndex] = {
    id: parseInt(id),
    title: title.trim(),
    description: description.trim(),
    image: image.trim(),
    icon: icon || content.projects[projectIndex].icon
  };
  
  // Delete old image from Cloudinary if it's different and is a Cloudinary URL
  if (oldImageUrl !== image && oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(oldImageUrl);
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Project updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Delete project
router.post('/admin/delete-project', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { id } = req.body;
  
  if (!id) {
    return res.status(400).json({ 
      success: false, 
      message: 'Project ID is required' 
    });
  }
  
  const projectIndex = content.projects.findIndex(p => p.id === parseInt(id));
  if (projectIndex === -1) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }
  
  // Get image URL for deletion
  const imageUrl = content.projects[projectIndex].image;
  
  content.projects.splice(projectIndex, 1);
  
  // Delete image from Cloudinary if it's a Cloudinary URL
  if (imageUrl && imageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(imageUrl);
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Project deleted successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Update impact stats
router.post('/admin/update-impact', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { title, subtitle, stats } = req.body;
  
  if (!title || !subtitle || !stats || !Array.isArray(stats)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid data provided' 
    });
  }
  
  content.impact.title = title.trim();
  content.impact.subtitle = subtitle.trim();
  content.impact.stats = stats.map(stat => ({
    number: stat.number.trim(),
    label: stat.label.trim(),
    icon: stat.icon || 'fas fa-star'
  }));
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Impact stats updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Add story
router.post('/admin/add-story', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { name, story, image } = req.body;
  
  if (!name || !story || !image) {
    return res.status(400).json({ 
      success: false, 
      message: 'Name, story, and image are required' 
    });
  }
  
  const newStory = {
    id: Date.now(),
    name: name.trim(),
    story: story.trim(),
    image: image.trim()
  };
  
  content.stories.push(newStory);
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Story added successfully', story: newStory });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Update story
router.post('/admin/update-story', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { id, name, story, image } = req.body;
  
  if (!id || !name || !story || !image) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }
  
  const storyIndex = content.stories.findIndex(s => s.id === parseInt(id));
  if (storyIndex === -1) {
    return res.status(404).json({ success: false, message: 'Story not found' });
  }
  
  // Get old image URL for deletion
  const oldImageUrl = content.stories[storyIndex].image;
  
  content.stories[storyIndex] = {
    id: parseInt(id),
    name: name.trim(),
    story: story.trim(),
    image: image.trim()
  };
  
  // Delete old image from Cloudinary if it's different and is a Cloudinary URL
  if (oldImageUrl !== image && oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(oldImageUrl);
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Story updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Delete story
router.post('/admin/delete-story', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { id } = req.body;
  
  if (!id) {
    return res.status(400).json({ 
      success: false, 
      message: 'Story ID is required' 
    });
  }
  
  const storyIndex = content.stories.findIndex(s => s.id === parseInt(id));
  if (storyIndex === -1) {
    return res.status(404).json({ success: false, message: 'Story not found' });
  }
  
  // Get image URL for deletion
  const imageUrl = content.stories[storyIndex].image;
  
  content.stories.splice(storyIndex, 1);
  
  // Delete image from Cloudinary if it's a Cloudinary URL
  if (imageUrl && imageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(imageUrl);
  }
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Story deleted successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Admin logout
router.post('/admin/logout', requireAuth, (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (sessionId) {
    sessions.delete(sessionId);
  }
  res.json({ success: true, message: 'Logged out successfully' });
});

// Handle form submission (original functionality with improved validation)
router.post('/join', async (req, res) => {
  console.log('\n=== Form Submission Started ===');
  console.log('Received data:', JSON.stringify(req.body, null, 2));
  
  const { name, email, phone, age, state, country, message } = req.body;

  // Enhanced validation
  if (!name || !email || !phone || !age || !state || !country || !message) {
    console.error('❌ Validation Error: Missing required fields');
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required. Please fill out the complete form.' 
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide a valid email address.' 
    });
  }

  // Validate phone format (basic validation)
  const phoneRegex = /^[0-9\s\-\+\(\)]+$/;
  if (!phoneRegex.test(phone) || phone.trim().length < 10) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide a valid phone number.' 
    });
  }

  // Validate age
  const ageNum = parseInt(age);
  if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide a valid age.' 
    });
  }

  // Sanitize inputs
  const sanitizedData = {
    name: name.trim().substring(0, 100),
    email: email.trim().toLowerCase().substring(0, 100),
    phone: phone.trim().substring(0, 20),
    age: ageNum,
    state: state.trim().substring(0, 100),
    country: country.trim().substring(0, 100),
    message: message.trim().substring(0, 1000)
  };

  // Check if email is configured
  const emailConfigured = process.env.SMTP_USER && 
                         process.env.SMTP_PASS && 
                         process.env.SMTP_USER !== 'your-email@gmail.com';

  if (!emailConfigured) {
    console.warn('⚠️  Email not configured - Saving submission to console only');
    console.log('\n📝 NEW MEMBER REGISTRATION:');
    console.log('============================');
    console.log(`Name: ${sanitizedData.name}`);
    console.log(`Email: ${sanitizedData.email}`);
    console.log(`Phone: ${sanitizedData.phone}`);
    console.log(`Age: ${sanitizedData.age}`);
    console.log(`State: ${sanitizedData.state}`);
    console.log(`Country: ${sanitizedData.country}`);
    console.log(`Message: ${sanitizedData.message}`);
    console.log('============================\n');
    
    return res.json({ 
      success: true, 
      message: 'Thank you for joining us! Your application has been received.' 
    });
  }

  try {
    console.log('📧 Creating email transporter...');
    console.log(`SMTP Host: ${process.env.SMTP_HOST}`);
    console.log(`SMTP Port: ${process.env.SMTP_PORT}`);
    console.log(`SMTP User: ${process.env.SMTP_USER}`);
    
    // Create transporter with proper configuration
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: parseInt(process.env.SMTP_PORT) === 465, // true for 465, false for 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      },
      tls: {
        rejectUnauthorized: false,
        minVersion: 'TLSv1.2'
      },
      connectionTimeout: 10000, // 10 seconds
      greetingTimeout: 10000,
      socketTimeout: 10000
    });

    console.log('✅ Transporter created, verifying connection...');
    
    // Verify connection
    try {
      await transporter.verify();
      console.log('✅ SMTP connection verified successfully');
    } catch (verifyError) {
      console.error('❌ SMTP Verification Failed:', verifyError.message);
      throw new Error(`SMTP connection failed: ${verifyError.message}`);
    }

    // Email content
    const mailOptions = {
      from: `"Chinar Charity Foundation" <${process.env.SMTP_USER}>`,
      to: process.env.RECIPIENT_EMAIL,
      replyTo: sanitizedData.email,
      subject: 'New Member Registration - Chinar Charity Foundation',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2ecc71; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 5px 5px; }
            .field { margin-bottom: 15px; padding: 10px; background: white; border-left: 3px solid #2ecc71; }
            .label { font-weight: bold; color: #555; display: block; margin-bottom: 5px; }
            .value { color: #333; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>🌟 New Member Registration</h2>
            </div>
            <div class="content">
              <div class="field">
                <span class="label">👤 Name:</span>
                <span class="value">${sanitizedData.name}</span>
              </div>
              <div class="field">
                <span class="label">📧 Email:</span>
                <span class="value">${sanitizedData.email}</span>
              </div>
              <div class="field">
                <span class="label">📱 Phone:</span>
                <span class="value">${sanitizedData.phone}</span>
              </div>
              <div class="field">
                <span class="label">🎂 Age:</span>
                <span class="value">${sanitizedData.age}</span>
              </div>
              <div class="field">
                <span class="label">📍 State:</span>
                <span class="value">${sanitizedData.state}</span>
              </div>
              <div class="field">
                <span class="label">🌍 Country:</span>
                <span class="value">${sanitizedData.country}</span>
              </div>
              <div class="field">
                <span class="label">💬 Message:</span>
                <div class="value" style="margin-top: 10px; white-space: pre-wrap;">${sanitizedData.message}</div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('📤 Sending email...');
    console.log(`From: ${mailOptions.from}`);
    console.log(`To: ${mailOptions.to}`);
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    console.log('=== Form Submission Completed ===\n');
    
    res.json({ 
      success: true, 
      message: 'Thank you for joining us! We will contact you soon.' 
    });
  } catch (error) {
    console.error('\n❌ ERROR in form submission:');
    console.error('Error Type:', error.name);
    console.error('Error Code:', error.code);
    console.error('Error Message:', error.message);
    console.error('Full Error:', error);
    console.error('=== Form Submission Failed ===\n');
    
    // Log the submission data even if email fails
    console.log('\n📝 SUBMISSION DATA (Email failed but data captured):');
    console.log('============================');
    console.log(`Name: ${sanitizedData.name}`);
    console.log(`Email: ${sanitizedData.email}`);
    console.log(`Phone: ${sanitizedData.phone}`);
    console.log(`Age: ${sanitizedData.age}`);
    console.log(`State: ${sanitizedData.state}`);
    console.log(`Country: ${sanitizedData.country}`);
    console.log(`Message: ${sanitizedData.message}`);
    console.log('============================\n');
    
    // Provide user-friendly error messages
    let userMessage = 'There was an error submitting your application. ';
    
    if (error.code === 'ESOCKET' || error.code === 'ETIMEDOUT') {
      userMessage += 'Email service is temporarily unavailable. Your information has been logged and we will contact you soon.';
    } else if (error.code === 'EAUTH') {
      userMessage += 'Email authentication failed. Your information has been logged and we will contact you soon.';
    } else {
      userMessage += 'Please try again later or contact us directly.';
    }
    
    res.status(500).json({ 
      success: false, 
      message: userMessage,
      errorType: error.code || 'UNKNOWN'
    });
  }
});

module.exports = router;
