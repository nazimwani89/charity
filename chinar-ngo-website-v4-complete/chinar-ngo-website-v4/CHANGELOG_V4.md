# Changelog - Chinar NGO Website

## Version 4.0.0 - January 2024

### 🎉 Major Features

#### Cloudinary Integration
- **NEW**: All images (except logo/favicon) are now stored on Cloudinary
- **NEW**: Automatic image upload to Cloudinary via admin panel
- **NEW**: Automatic image deletion from Cloudinary when removed
- **NEW**: Increased upload limit to 10MB (from 5MB)
- **NEW**: Better image performance and reliability
- **CHANGED**: Images stored in `chinar-ngo` folder on Cloudinary

#### Logo & Favicon Management
- **REMOVED**: Logo and Favicon tabs from admin panel
- **CHANGED**: Logo and favicon are now managed directly in codebase
  - Logo: `/public/images/logo.png`
  - Favicon: `/public/favicon.ico`
- **BENEFIT**: Simpler admin interface, cleaner code management

#### Form Validation Improvements
- **NEW**: Email format validation with regex pattern
- **NEW**: Phone number validation (minimum 10 characters)
- **NEW**: Age validation (1-120 years range)
- **NEW**: Input sanitization for all form fields
- **NEW**: Maximum length limits to prevent overflow
- **IMPROVED**: Error messages are more user-friendly
- **IMPROVED**: Better HTML email template with emojis

#### Email Configuration
- **UPDATED**: SMTP configuration to use port 465 (SSL)
- **IMPROVED**: Auto-detection of secure connection based on port
- **IMPROVED**: Better connection timeout handling
- **UPDATED**: Email credentials in .env file

#### Environment Configuration
- **UPDATED**: All credentials moved to .env file
- **NEW**: Cloudinary credentials added
- **UPDATED**: SMTP credentials updated
- **SECURITY**: Sensitive data no longer in code

### 🔧 Technical Improvements

#### Dependencies
- **ADDED**: `cloudinary@^2.5.1` - Cloud image storage
- **UPDATED**: `multer@^2.0.0` - Latest version with security fixes
- **UPDATED**: `nodemailer@^7.0.11` - Fixed security vulnerabilities
- **REMOVED**: 0 vulnerabilities (was 1 moderate)

#### Backend Changes
- **REFACTORED**: `/routes/main.js` - Added Cloudinary upload/delete functions
- **ADDED**: Helper function `uploadToCloudinary(buffer, folder)`
- **ADDED**: Helper function `deleteFromCloudinary(imageUrl)`
- **CHANGED**: Multer storage from disk to memory (for Cloudinary)
- **IMPROVED**: Error handling for image operations
- **IMPROVED**: Form validation logic with regex patterns

#### Frontend Changes
- **UPDATED**: `/public/js/admin.js` - Removed branding upload functions
- **IMPROVED**: Image upload feedback with Cloudinary status
- **IMPROVED**: Loading states for form submissions
- **REMOVED**: Logo/favicon upload functionality from admin JS

#### View Changes
- **UPDATED**: `/views/admin-dashboard.ejs` - Removed branding section
- **REMOVED**: Logo upload tab
- **REMOVED**: Favicon upload tab
- **IMPROVED**: Cleaner admin interface

### 📝 Documentation

- **ADDED**: `README_V4.md` - Comprehensive v4 documentation
- **ADDED**: `verify-setup.sh` - Setup verification script
- **UPDATED**: Package.json description and version

### 🐛 Bug Fixes

- **FIXED**: Email sending with Gmail SMTP
- **FIXED**: Port 465 SSL connection issues
- **FIXED**: Form validation edge cases
- **FIXED**: Image upload error handling
- **FIXED**: Session timeout handling

### 🔒 Security Improvements

- **FIXED**: Nodemailer vulnerabilities (updated to v7.0.11)
- **IMPROVED**: Input sanitization for all form fields
- **IMPROVED**: File upload validation
- **IMPROVED**: CSRF protection via session tokens
- **ADDED**: Maximum length limits for all inputs

### 📊 Performance Improvements

- **IMPROVED**: Image loading with Cloudinary CDN
- **IMPROVED**: Reduced server storage usage
- **IMPROVED**: Faster image uploads
- **OPTIMIZED**: Image delivery through Cloudinary

### 🗑️ Removed

- **REMOVED**: Local image storage for uploaded content
- **REMOVED**: `/admin/upload-branding` endpoint
- **REMOVED**: Logo/favicon upload from admin panel
- **REMOVED**: `uploadBrandingFile()` function from admin.js
- **REMOVED**: Local image deletion logic (now handled by Cloudinary)

---

## Version 3.0.0 - January 2024

### Features
- Admin panel for content management
- Logo and favicon upload
- Project and story management
- Impact statistics
- Form submission with email
- Session-based authentication

---

## Version 2.0.0 - Earlier

### Features
- Basic content management
- Static file serving
- Email integration

---

## Version 1.0.0 - Initial Release

### Features
- Initial website structure
- Basic pages (Home, About, Projects)
- Contact form
- Responsive design
