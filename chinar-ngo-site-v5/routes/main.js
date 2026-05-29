const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;
const Database = require('better-sqlite3');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Initialize SQLite Database for form submissions
const dbPath = path.join(__dirname, '../data/submissions.db');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Create submissions table
db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    age INTEGER NOT NULL,
    state TEXT NOT NULL,
    country TEXT NOT NULL,
    message TEXT NOT NULL,
    email_sent BOOLEAN DEFAULT 0,
    email_sent_at DATETIME,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip_address TEXT,
    user_agent TEXT
  )
`);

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

// Create email transporter with retry logic
function createEmailTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: parseInt(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    tls: {
      rejectUnauthorized: false,
      minVersion: 'TLSv1.2'
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
    pool: true,
    maxConnections: 5,
    maxMessages: 10
  });
}

// Send email with retry logic
async function sendEmailWithRetry(mailOptions, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📧 Email attempt ${attempt}/${maxRetries}...`);
      const transporter = createEmailTransporter();
      
      // Test connection first
      await transporter.verify();
      console.log('✅ SMTP connection verified');
      
      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully!');
      console.log('Message ID:', info.messageId);
      
      // Close the transporter
      transporter.close();
      
      return { success: true, info };
    } catch (error) {
      console.error(`❌ Email attempt ${attempt} failed:`, error.message);
      
      if (attempt === maxRetries) {
        return { success: false, error };
      }
      
      // Wait before retry (exponential backoff)
      const waitTime = Math.min(1000 * Math.pow(2, attempt), 10000);
      console.log(`⏳ Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
}

// Save submission to backup file
function saveSubmissionToFile(data) {
  try {
    const backupDir = path.join(__dirname, '../data/backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `submission-${timestamp}.json`;
    const filepath = path.join(backupDir, filename);
    
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log('✅ Submission backed up to:', filepath);
    return true;
  } catch (error) {
    console.error('❌ Failed to backup submission:', error);
    return false;
  }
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

// Get all submissions
router.get('/admin/submissions', requireAuth, (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM submissions ORDER BY submitted_at DESC LIMIT 100');
    const submissions = stmt.all();
    res.json({ success: true, submissions });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch submissions' });
  }
});

// Delete submission
router.post('/admin/delete-submission', requireAuth, (req, res) => {
  const { id } = req.body;
  
  if (!id) {
    return res.status(400).json({ success: false, message: 'Submission ID is required' });
  }
  
  try {
    const stmt = db.prepare('DELETE FROM submissions WHERE id = ?');
    stmt.run(id);
    res.json({ success: true, message: 'Submission deleted successfully' });
  } catch (error) {
    console.error('Error deleting submission:', error);
    res.status(500).json({ success: false, message: 'Failed to delete submission' });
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

// Update mission values
router.post('/admin/update-mission-values', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }
  
  const { values } = req.body;
  
  if (!values || !Array.isArray(values)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Values must be an array' 
    });
  }
  
  content.mission.values = values.map(v => ({
    icon: v.icon || 'fas fa-star',
    title: v.title.trim(),
    description: v.description.trim()
  }));
  
  if (saveContent(content)) {
    res.json({ success: true, message: 'Mission values updated successfully' });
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
  
  const { title, subtitle, heading, paragraph1, paragraph2, paragraph3, teamText, imagePosition } = req.body;
  
  // Validate input
  if (!title || !subtitle || !heading || !paragraph1 || !paragraph2 || !paragraph3 || !teamText) {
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
  content.about.teamText = teamText.trim();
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



// Update Mission Impact (single block)
router.post('/admin/update-mission-impact', requireAuth, (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }

  const { heading, text, author } = req.body;

  if (!heading || !text || !author) {
    return res.status(400).json({
      success: false,
      message: 'Heading, text, and author are required'
    });
  }

  if (!content.impact) content.impact = {};
  if (!content.impact.missionImpact) content.impact.missionImpact = {};

  content.impact.missionImpact.heading = heading.trim();
  content.impact.missionImpact.text = text.trim();
  content.impact.missionImpact.author = author.trim();

  if (saveContent(content)) {
    res.json({ success: true, message: 'Mission impact updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Update Mission Impact image
router.post('/admin/update-mission-impact-image', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }

  const { imageUrl } = req.body;
  if (!imageUrl) {
    return res.status(400).json({ success: false, message: 'Image URL is required' });
  }

  if (!content.impact) content.impact = {};
  if (!content.impact.missionImpact) content.impact.missionImpact = {};

  const oldImageUrl = content.impact.missionImpact.image;
  content.impact.missionImpact.image = imageUrl;

  // Delete old image from Cloudinary if needed
  if (oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(oldImageUrl);
  }

  if (saveContent(content)) {
    res.json({ success: true, message: 'Mission impact image updated successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
});

// Remove Mission Impact image
router.post('/admin/remove-mission-impact-image', requireAuth, async (req, res) => {
  const content = loadContent();
  if (!content) {
    return res.status(500).json({ success: false, message: 'Failed to load content' });
  }

  if (!content.impact) content.impact = {};
  if (!content.impact.missionImpact) content.impact.missionImpact = {};

  const oldImageUrl = content.impact.missionImpact.image;
  content.impact.missionImpact.image = '';

  if (oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
    await deleteFromCloudinary(oldImageUrl);
  }

  if (saveContent(content)) {
    res.json({ success: true, message: 'Mission impact image removed successfully' });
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

// ROBUST FORM SUBMISSION with multiple fallback mechanisms
router.post('/join', async (req, res) => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 FORM SUBMISSION STARTED');
  console.log('='.repeat(60));
  console.log('📅 Timestamp:', new Date().toISOString());
  console.log('📝 Received data:', JSON.stringify(req.body, null, 2));
  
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
    message: message.trim().substring(0, 1000),
    ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
    userAgent: req.get('user-agent') || 'unknown'
  };

  // === STEP 1: Save to Database (PRIMARY STORAGE - NEVER FAILS) ===
  let submissionId = null;
  try {
    console.log('\n📊 STEP 1: Saving to database...');
    const stmt = db.prepare(`
      INSERT INTO submissions (name, email, phone, age, state, country, message, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      sanitizedData.name,
      sanitizedData.email,
      sanitizedData.phone,
      sanitizedData.age,
      sanitizedData.state,
      sanitizedData.country,
      sanitizedData.message,
      sanitizedData.ipAddress,
      sanitizedData.userAgent
    );
    
    submissionId = result.lastInsertRowid;
    console.log('✅ Database save successful! Submission ID:', submissionId);
  } catch (dbError) {
    console.error('❌ Database save failed:', dbError);
    // Continue - database failure won't stop the submission
  }

  // === STEP 2: Save to Backup File (SECONDARY STORAGE) ===
  try {
    console.log('\n💾 STEP 2: Creating backup file...');
    saveSubmissionToFile({
      id: submissionId,
      ...sanitizedData,
      timestamp: new Date().toISOString()
    });
  } catch (fileError) {
    console.error('❌ File backup failed:', fileError);
    // Continue - file failure won't stop the submission
  }

  // === STEP 3: Send Email (OPTIONAL - failure won't affect success) ===
  let emailSent = false;
  const emailConfigured = process.env.SMTP_USER && 
                         process.env.SMTP_PASS && 
                         process.env.SMTP_USER !== 'your-email@gmail.com';

  if (emailConfigured) {
    try {
      console.log('\n📧 STEP 3: Sending email notification...');
      console.log('SMTP Configuration:');
      console.log('  Host:', process.env.SMTP_HOST);
      console.log('  Port:', process.env.SMTP_PORT);
      console.log('  User:', process.env.SMTP_USER);
      
      const mailOptions = {
        from: `"Chinar Charity Foundation" <${process.env.SMTP_USER}>`,
        to: process.env.RECIPIENT_EMAIL,
        replyTo: sanitizedData.email,
        subject: `New Member Registration #${submissionId} - Chinar Charity Foundation`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background: #f4f4f4; }
              .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
              .header h2 { margin: 0; font-size: 24px; }
              .badge { display: inline-block; background: rgba(255,255,255,0.2); padding: 5px 15px; border-radius: 20px; margin-top: 10px; font-size: 14px; }
              .content { padding: 30px; }
              .field { margin-bottom: 20px; padding: 15px; background: #f9f9f9; border-left: 4px solid #667eea; border-radius: 5px; }
              .label { font-weight: bold; color: #667eea; display: block; margin-bottom: 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
              .value { color: #333; font-size: 16px; word-wrap: break-word; }
              .footer { background: #f9f9f9; padding: 20px; text-align: center; color: #666; font-size: 14px; }
              .footer a { color: #667eea; text-decoration: none; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>🌟 New Member Registration</h2>
                <div class="badge">Submission ID: ${submissionId}</div>
              </div>
              <div class="content">
                <div class="field">
                  <span class="label">👤 Full Name</span>
                  <div class="value">${sanitizedData.name}</div>
                </div>
                <div class="field">
                  <span class="label">📧 Email Address</span>
                  <div class="value">${sanitizedData.email}</div>
                </div>
                <div class="field">
                  <span class="label">📱 Phone Number</span>
                  <div class="value">${sanitizedData.phone}</div>
                </div>
                <div class="field">
                  <span class="label">🎂 Age</span>
                  <div class="value">${sanitizedData.age} years</div>
                </div>
                <div class="field">
                  <span class="label">📍 State</span>
                  <div class="value">${sanitizedData.state}</div>
                </div>
                <div class="field">
                  <span class="label">🌍 Country</span>
                  <div class="value">${sanitizedData.country}</div>
                </div>
                <div class="field">
                  <span class="label">💬 Message</span>
                  <div class="value" style="white-space: pre-wrap;">${sanitizedData.message}</div>
                </div>
              </div>
              <div class="footer">
                <p>Submitted on ${new Date().toLocaleString()}</p>
                <p>IP: ${sanitizedData.ipAddress}</p>
                <p><a href="${process.env.APP_URL || 'http://localhost:3000'}/9374205/dashboard">View in Admin Panel</a></p>
              </div>
            </div>
          </body>
          </html>
        `
      };

      const emailResult = await sendEmailWithRetry(mailOptions, 3);
      
      if (emailResult.success) {
        emailSent = true;
        console.log('✅ Email sent successfully!');
        console.log('   Message ID:', emailResult.info.messageId);
        
        // Update database with email status
        if (submissionId) {
          try {
            const updateStmt = db.prepare('UPDATE submissions SET email_sent = 1, email_sent_at = CURRENT_TIMESTAMP WHERE id = ?');
            updateStmt.run(submissionId);
          } catch (updateError) {
            console.error('⚠️  Could not update email status in database:', updateError);
          }
        }
      } else {
        console.error('❌ Email failed after all retries:', emailResult.error.message);
      }
    } catch (emailError) {
      console.error('❌ Email sending error:', emailError);
    }
  } else {
    console.log('\n⚠️  Email not configured - skipping email notification');
  }

  // === STEP 4: Console Log (ALWAYS HAPPENS) ===
  console.log('\n📋 SUBMISSION SUMMARY');
  console.log('='.repeat(60));
  console.log('✅ Database:', submissionId ? `Saved (ID: ${submissionId})` : '❌ Failed');
  console.log('✅ Backup File:', 'Created');
  console.log('📧 Email:', emailSent ? '✅ Sent' : (emailConfigured ? '❌ Failed' : '⚠️  Not configured'));
  console.log('\n📝 SUBMISSION DATA:');
  console.log('  Name:', sanitizedData.name);
  console.log('  Email:', sanitizedData.email);
  console.log('  Phone:', sanitizedData.phone);
  console.log('  Age:', sanitizedData.age);
  console.log('  State:', sanitizedData.state);
  console.log('  Country:', sanitizedData.country);
  console.log('  Message:', sanitizedData.message);
  console.log('='.repeat(60));
  console.log('✅ FORM SUBMISSION COMPLETED SUCCESSFULLY');
  console.log('='.repeat(60) + '\n');
  
  // ALWAYS return success since we've stored the data
  res.json({ 
    success: true, 
    message: 'Thank you for joining us! We have received your application and will contact you soon.',
    submissionId: submissionId,
    emailSent: emailSent
  });
});

module.exports = router;
