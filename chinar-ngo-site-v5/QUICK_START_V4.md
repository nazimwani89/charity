# Quick Start Guide - Chinar NGO Website v4

## 🚀 Getting Started in 5 Minutes

### Step 1: Install Dependencies (1 min)

```bash
npm install
```

### Step 2: Verify Configuration (30 seconds)

```bash
./verify-setup.sh
```

This will check:
- ✓ Node.js and npm installation
- ✓ All dependencies
- ✓ Environment variables
- ✓ Project structure
- ✓ Cloudinary configuration

### Step 3: Start the Server (10 seconds)

```bash
npm start
```

You should see:
```
Server is running on http://localhost:3000
Chinar Charity Foundation website is live!
```

### Step 4: Access the Website (1 min)

**Main Website:**
- Open browser: http://localhost:3000
- View all sections: Home, Mission, Projects, Impact, Stories, About

**Admin Panel:**
- Open browser: http://localhost:3000/9374205
- Login with:
  - Email: `admin@chinarfoundation.org`
  - Password: `Admin@123`

### Step 5: Test Everything (2 min)

#### Test Image Upload (Cloudinary)
1. Go to Admin Panel → Projects tab
2. Click "Add New Project"
3. Fill in details and upload an image
4. Submit - image should upload to Cloudinary
5. Check your Cloudinary dashboard: https://cloudinary.com/console
6. Should see image in `chinar-ngo` folder

#### Test Image Deletion
1. Delete the project you just created
2. Image should be removed from Cloudinary automatically
3. Verify in Cloudinary console

#### Test Form Submission
1. Go to main website: http://localhost:3000
2. Scroll to "Join Us" section
3. Fill out the form with test data
4. Submit
5. Check email at: `swani7001@gmail.com`
6. Should receive formatted HTML email

---

## 🎨 Customization Quick Guide

### Update Logo (2 minutes)

1. **Prepare your logo:**
   - Format: PNG with transparent background
   - Size: 512x512px or similar square
   - Max file size: 5MB

2. **Replace the file:**
   ```bash
   # Replace this file with your logo
   public/images/logo.png
   ```

3. **Restart server:**
   ```bash
   npm start
   ```

### Update Favicon (3 minutes)

1. **Create ICO file:**
   - Go to: https://favicon.io/
   - Upload your logo PNG
   - Download generated ICO file

2. **Replace the file:**
   ```bash
   # Replace this file with your favicon
   public/favicon.ico
   ```

3. **Clear browser cache and reload**

### Update Content (via Admin Panel)

1. **Login to admin panel:** http://localhost:3000/9374205

2. **Navigate to the section you want to edit:**
   - Home: Main title, subtitle, description, background
   - Mission: Mission statement and image
   - Projects: Add/edit projects with images
   - Impact: Update statistics
   - Stories: Add/edit success stories
   - About: About us content and image

3. **Click "Update" after making changes**

4. **Refresh main website to see changes**

---

## 🔧 Configuration Quick Reference

### Environment Variables (.env)

```env
# Server
PORT=3000

# Email (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=swani7001@gmail.com
SMTP_PASS=dipgkiyhkifqromr
RECIPIENT_EMAIL=swani7001@gmail.com

# Cloudinary
CLOUDINARY_CLOUD_NAME=dtkj5hc2i
CLOUDINARY_API_KEY=224613938421922
CLOUDINARY_API_SECRET=nozIs9KRHsg-KEq-LOyCrWyZ4dY
```

### Admin Credentials

- **Email:** admin@chinarfoundation.org
- **Password:** Admin@123

**To change password:**
1. Open `routes/main.js`
2. Find line: `password: crypto.createHash('sha256').update('Admin@123').digest('hex')`
3. Replace `'Admin@123'` with your new password
4. Save and restart server

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `.env` | All credentials and configuration |
| `config/content.json` | Website content (managed via admin) |
| `public/images/logo.png` | Organization logo |
| `public/favicon.ico` | Browser tab icon |
| `server.js` | Main server configuration |
| `routes/main.js` | API routes and Cloudinary logic |

---

## 🐛 Common Issues & Solutions

### Issue: Port 3000 already in use

```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9

# Then start again
npm start
```

### Issue: Images not uploading to Cloudinary

1. Check `.env` file for correct Cloudinary credentials
2. Check server console for error messages
3. Verify Cloudinary account is active
4. Check internet connection

### Issue: Email not sending

1. Verify Gmail credentials in `.env`
2. Make sure you're using App Password, not regular password
3. Check server console for SMTP errors
4. Test email credentials at: https://www.smtper.net/

### Issue: Admin panel not loading

1. Make sure you're using the correct URL: http://localhost:3000/9374205
2. Clear browser cache
3. Check server is running
4. Try incognito/private browsing mode

---

## 📚 Next Steps

1. **Customize Logo & Favicon** (see sections above)
2. **Update Website Content** via admin panel
3. **Add Your Projects** with images
4. **Add Success Stories** 
5. **Test Contact Form** thoroughly
6. **Deploy to Production** (see deployment guide)

---

## 🎯 Key Features Summary

✅ **Cloudinary Integration** - All images stored in cloud  
✅ **Auto Image Cleanup** - Deletes unused images automatically  
✅ **Form Validation** - Robust email, phone, age validation  
✅ **Email Notifications** - Styled HTML emails  
✅ **Admin Panel** - Easy content management  
✅ **Responsive Design** - Works on all devices  
✅ **Session Security** - 2-hour secure sessions  
✅ **Zero Vulnerabilities** - All packages up to date  

---

## 💡 Tips

- **Backup content.json** regularly (contains all your website content)
- **Keep .env secure** - Never commit to public repositories
- **Test in development** before making changes to production
- **Use high-quality images** for best results
- **Compress images** before uploading to reduce file size

---

## 📞 Support

If you need help:
1. Check `README_V4.md` for detailed documentation
2. Review `CHANGELOG_V4.md` for recent changes
3. Run `./verify-setup.sh` to diagnose issues
4. Check server console logs for errors

---

**Ready to go! 🎉**

Your Chinar NGO website is now configured and ready to use with Cloudinary integration, enhanced form validation, and streamlined admin management.
