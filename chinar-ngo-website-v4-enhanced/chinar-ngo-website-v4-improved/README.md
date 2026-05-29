# Chinar Charity Foundation Website - Enhanced Version

## 🎉 What's New in This Version

### ✅ Robust Form Submission System
- **Triple-Layer Safety**: Database → Backup Files → Email notifications
- **Never Loses Data**: Even if email fails, submissions are always saved
- **Automatic Retry**: Email sending with exponential backoff (3 attempts)
- **SQLite Database**: All submissions stored in `data/submissions.db`
- **File Backups**: JSON backups in `data/backup/` folder
- **Detailed Logging**: Complete submission tracking in console

### 🎨 Comprehensive Admin Panel
New admin panel features for editing ALL website content:

#### Content Management:
- **Home Section**: Edit title, subtitle, description, and background image
- **Mission Section**: Edit all text, image, position, and mission values (add/edit/remove)
- **About Section**: Edit all paragraphs, image, and positioning  
- **Projects**: Full CRUD operations (Create, Read, Update, Delete) with images
- **Impact Stats**: Edit/add/remove statistics with custom icons
- **Success Stories**: Full CRUD operations with images
- **Form Submissions**: View, search, and manage all form submissions

#### Features:
- ✨ Modern, responsive design
- 🔒 Secure session management
- 📤 Image upload to Cloudinary
- 🗑️ Safe image deletion
- 🎯 Icon picker for Font Awesome icons
- 📊 Submission tracking with email status
- ⚡ Real-time updates
- 💾 Auto-save functionality

---

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
APP_URL=http://localhost:3000

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
RECIPIENT_EMAIL=admin@chinarfoundation.org
```

### 3. Setup Gmail App Password (if using Gmail)
1. Go to your Google Account settings
2. Navigate to Security → 2-Step Verification
3. Scroll to "App passwords"
4. Generate a new app password for "Mail"
5. Use this password in `SMTP_PASS` (not your regular password)

### 4. Cloudinary Setup
1. Create free account at https://cloudinary.com
2. Get your credentials from Dashboard
3. Add them to `.env` file

### 5. Start the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will run on http://localhost:3000

---

## 📁 Project Structure

```
chinar-ngo-website-v4-improved/
├── config/
│   └── content.json          # Website content (editable via admin)
├── data/
│   ├── submissions.db        # SQLite database for form submissions
│   └── backup/               # JSON backup files for submissions
├── public/
│   ├── css/
│   ├── js/
│   │   ├── main.js          # Frontend JavaScript
│   │   └── admin.js         # Admin panel JavaScript
│   └── images/              # Static images
├── routes/
│   └── main.js              # All routes and API endpoints
├── views/
│   ├── index.ejs            # Main website
│   ├── admin-login.ejs      # Admin login page
│   └── admin-dashboard.ejs  # Admin panel
├── server.js                # Express server
├── package.json             # Dependencies
└── .env                     # Environment variables (create this)
```

---

## 🔐 Admin Access

### Login Credentials
- **URL**: http://localhost:3000/9374205 (secret admin route)
- **Email**: admin@chinarfoundation.org
- **Password**: Admin@123

⚠️ **IMPORTANT**: Change these credentials in `routes/main.js` before deploying to production!

### Changing Admin Password
Edit `routes/main.js` line 104-108:
```javascript
const ADMIN_CREDENTIALS = {
  email: 'your-new-email@domain.com',
  // Hash your new password with SHA256
  password: crypto.createHash('sha256').update('YourNewPassword').digest('hex')
};
```

---

## 📧 Form Submission Flow

1. **User submits form** → Validated on frontend and backend
2. **Data saved to SQLite database** → Primary storage (never fails)
3. **Backup created** → JSON file in `data/backup/` folder
4. **Email notification sent** → With retry logic (3 attempts)
5. **Console logging** → Complete submission details
6. **Success response** → Even if email fails, data is safe

### Viewing Submissions
- Login to admin panel
- Go to "Form Submissions" tab
- See all submissions with email status
- Export/delete as needed

---

## 🎨 Customization Guide

### Logo & Favicon
Replace files in `public/images/`:
- `logo.png` - Website logo
- `favicon.png` - Browser tab icon

### Colors & Styling
- Main website: Edit `/public/css/style.css`
- Admin panel: Edit inline styles in `/views/admin-dashboard.ejs`

### Content
All content can be edited through the admin panel **without touching code**:
- Text content
- Images (via Cloudinary)
- Projects
- Statistics
- Success stories

---

## 🛠️ Troubleshooting

### Form submissions not sending emails?
✅ **Data is still saved!** Check:
1. Database: `data/submissions.db`
2. Backup files: `data/backup/`
3. Console logs for detailed error messages
4. Verify SMTP credentials in `.env`
5. Use Gmail App Password (not regular password)

### Admin panel not loading?
1. Check if logged in: Clear browser localStorage
2. Verify session: Try logging out and back in
3. Check browser console for JavaScript errors

### Images not uploading?
1. Verify Cloudinary credentials in `.env`
2. Check file size (max 10MB)
3. Check browser console for errors

### Database issues?
The SQLite database is created automatically. If corrupted:
```bash
rm data/submissions.db
# Restart server - database will be recreated
```

---

## 🚢 Deployment

### Environment Variables
Set all `.env` variables on your hosting platform:
- Heroku: `heroku config:set VAR_NAME=value`
- Vercel: Add in dashboard under Settings → Environment Variables
- Other: Follow platform's documentation

### Build Command
```bash
npm install
```

### Start Command
```bash
npm start
```

---

## 📊 Features Comparison

| Feature | Old Version | New Version |
|---------|-------------|-------------|
| Form submission | ❌ Email only (fails often) | ✅ Database + Backup + Email |
| Data loss risk | ⚠️ High if email fails | ✅ None - multiple backups |
| Admin content editing | ⚠️ Limited | ✅ Comprehensive - all sections |
| Mission values editing | ❌ No | ✅ Yes - full CRUD |
| Form submission viewing | ❌ No | ✅ Yes - in admin panel |
| Image management | ⚠️ Basic | ✅ Advanced with Cloudinary |
| Email retry | ❌ No | ✅ Yes - 3 attempts |
| Logging | ⚠️ Basic | ✅ Detailed console logs |

---

## 🔒 Security Notes

1. **Change default admin credentials** before production
2. Keep the admin route (`/9374205`) secret
3. Use environment variables for sensitive data
4. Enable HTTPS in production
5. Regular backups of `data/` folder
6. Keep dependencies updated: `npm audit fix`

---

## 📞 Support

For issues or questions:
1. Check console logs for detailed error messages
2. Verify all environment variables are set
3. Check `data/backup/` folder for submission backups
4. Review this README thoroughly

---

## 📝 License

MIT License - Feel free to modify and use for your organization.

---

## 🎯 Quick Start Checklist

- [ ] Run `npm install`
- [ ] Create `.env` file with all variables
- [ ] Setup Cloudinary account and add credentials
- [ ] Setup Gmail app password for SMTP
- [ ] Start server: `npm run dev`
- [ ] Test form submission
- [ ] Login to admin panel (`/9374205`)
- [ ] Change admin password
- [ ] Customize content via admin panel
- [ ] Test all admin features
- [ ] Deploy to production

---

**Made with ❤️ for Chinar Charity Foundation**
