# Chinar Charity Foundation Website - Updated v4

## What's New in v4 🎉

### Major Updates

#### 1. ✅ **Cloudinary Integration for Image Management**
- All images (except logo and favicon) are now uploaded to and served from Cloudinary
- Automatic image deletion from Cloudinary when removed from the website
- Supports images up to 10MB
- Better performance and reliability for image hosting
- Images are stored in the `chinar-ngo` folder on Cloudinary

**Sections using Cloudinary:**
- Home background image
- Mission section image
- About section image
- All project images
- All story images

#### 2. ✅ **Logo & Favicon Management Simplified**
- **Logo and Favicon are now managed in the codebase** (not via admin panel)
- To update logo: Replace `/public/images/logo.png` file
- To update favicon: Replace `/public/favicon.ico` file
- Admin panel no longer has Logo & Favicon tab (cleaner interface)

#### 3. ✅ **Enhanced Form Validation & Robustness**
- Email format validation using regex
- Phone number validation (minimum 10 characters, numeric format)
- Age validation (1-120 years)
- Input sanitization and trimming
- Maximum length limits for all fields to prevent overflow
- Improved error messages for better user experience
- Better HTML email formatting with emojis and styling

#### 4. ✅ **Environment Variables Updated**
All credentials are now configured in `.env` file:
```env
# Email Configuration (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=swani7001@gmail.com
SMTP_PASS=dipgkiyhkifqromr
RECIPIENT_EMAIL=swani7001@gmail.com

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=dtkj5hc2i
CLOUDINARY_API_KEY=224613938421922
CLOUDINARY_API_SECRET=nozIs9KRHsg-KEq-LOyCrWyZ4dY
```

#### 5. ✅ **Improved SMTP Configuration**
- Supports both port 465 (SSL) and 587 (TLS)
- Auto-detection of secure connection based on port
- Better error handling and logging
- Connection timeout settings for reliability

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Run the server
npm start

# For development with auto-reload
npm run dev
```

### Access Points

- **Website**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/9374205
- **Admin Credentials**:
  - Email: `admin@chinarfoundation.org`
  - Password: `Admin@123`

## 📁 Project Structure

```
chinar-ngo-updated-v4/
├── config/
│   └── content.json          # Website content (managed via admin)
├── public/
│   ├── css/
│   │   └── style.css         # Main stylesheet
│   ├── images/
│   │   ├── logo.png          # Organization logo (update this file)
│   │   └── background.jpg    # Default background
│   ├── js/
│   │   ├── main.js           # Frontend JavaScript
│   │   └── admin.js          # Admin panel JavaScript
│   └── favicon.ico           # Browser tab icon (update this file)
├── routes/
│   └── main.js               # Express routes with Cloudinary integration
├── views/
│   ├── index.ejs             # Main website template
│   ├── admin-login.ejs       # Admin login page
│   └── admin-dashboard.ejs   # Admin dashboard
├── .env                      # Environment variables (credentials)
├── .env.example              # Template for environment variables
├── package.json              # Node.js dependencies
└── server.js                 # Express server configuration
```

## 🔧 Configuration

### Cloudinary Setup

1. Your Cloudinary account is already configured in `.env`
2. Images are automatically uploaded to the `chinar-ngo` folder
3. When you delete an image from the admin panel, it's automatically removed from Cloudinary

### Email Setup

1. Email is configured to use Gmail SMTP
2. The current configuration uses an App Password for security
3. All form submissions are sent to: `swani7001@gmail.com`

### Updating Logo & Favicon

#### Logo (PNG format)
```bash
# Replace the file at:
public/images/logo.png

# Recommended size: 512x512px or similar square dimensions
# Format: PNG with transparent background
```

#### Favicon (ICO format)
```bash
# Replace the file at:
public/favicon.ico

# Use online tools to convert PNG to ICO:
# - https://favicon.io/
# - https://convertio.co/png-ico/
# - https://www.icoconverter.com/
```

## 📝 Admin Panel Features

### Content Management
- **Home Section**: Title, subtitle, description, and background image
- **Mission Section**: Complete mission statement with image
- **About Section**: Detailed about us content with image
- **Impact Statistics**: Four customizable statistics
- **Projects**: Add, edit, delete projects with images
- **Success Stories**: Add, edit, delete stories with images

### Image Management
- All images uploaded via admin panel go to Cloudinary
- Automatic cleanup when images are deleted
- Image preview before uploading
- File size validation (up to 10MB)
- Format validation (images only)

## 🔐 Security Features

- **Session-based authentication** with 2-hour expiration
- **SHA256 password hashing**
- **Input sanitization** for all form submissions
- **File type validation** for uploads
- **CSRF protection** via session tokens
- **Secure admin route** (obscured URL)

## 📧 Contact Form Features

### Validation
- Required fields: Name, Email, Phone, Age, State, Country, Message
- Email format validation
- Phone number validation (minimum 10 characters)
- Age validation (1-120 years)
- Maximum lengths to prevent overflow

### Email Delivery
- Styled HTML emails with emojis
- Reply-to field set to submitter's email
- Comprehensive error handling
- Fallback to console logging if email fails
- User-friendly error messages

## 🛠️ Troubleshooting

### Cloudinary Upload Issues
```bash
# Check your Cloudinary credentials in .env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Test Cloudinary connection in server logs
# Look for upload success/failure messages
```

### Email Not Sending
```bash
# Verify SMTP settings in .env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465  # or 587 for TLS
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password  # Not regular password!

# Generate Gmail App Password:
# 1. Go to Google Account settings
# 2. Security → 2-Step Verification
# 3. App passwords → Generate new
```

### Admin Panel Access
- URL: http://localhost:3000/9374205
- If session expires, you'll be redirected to login
- Session lasts 2 hours from login

## 📊 Dependencies

### Production
- `express` - Web framework
- `ejs` - Templating engine
- `nodemailer` - Email sending
- `body-parser` - Request body parsing
- `dotenv` - Environment variable management
- `multer` - File upload handling
- `cloudinary` - Cloud image storage

### Development
- `nodemon` - Auto-restart on file changes

## 🔄 Migration from v3 to v4

### What Changed
1. **Logo/Favicon**: No longer managed via admin panel - update files directly
2. **Images**: All other images now use Cloudinary instead of local storage
3. **Form Validation**: Enhanced with regex patterns and sanitization
4. **Email Format**: Improved HTML template with better styling

### Database
- No database required - uses JSON file for content storage
- `config/content.json` stores all website content

## 📱 Responsive Design

The website is fully responsive and works on:
- Desktop (1920px and above)
- Tablets (768px - 1024px)
- Mobile phones (320px - 768px)

## 🎨 Customization

### Colors
Edit `public/css/style.css` to customize:
- Primary color: `#2ecc71` (green)
- Secondary color: `#3498db` (blue)
- Accent colors throughout the design

### Content
All text content can be updated via the admin panel at:
http://localhost:3000/9374205

## 📄 License

MIT License - Free to use and modify

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review server logs for detailed errors
3. Verify all environment variables are set correctly

---

**Version**: 4.0.0  
**Last Updated**: January 2024  
**Technology Stack**: Node.js, Express, EJS, Cloudinary, Nodemailer
