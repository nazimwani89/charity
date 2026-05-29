# 🚀 Complete Setup Guide - Chinar NGO Website with Cloudinary

This guide will walk you through setting up your NGO website with full admin control and Cloudinary image management.

## 📋 Prerequisites

- Node.js (version 14 or higher)
- A Cloudinary account (free tier available)
- (Optional) Gmail account for email notifications

## 🎯 Quick Start (5 Minutes)

### Step 1: Install Dependencies

```bash
cd chinar-ngo-updated-v3
npm install
```

### Step 2: Set Up Cloudinary (Required for Image Uploads)

1. **Create Cloudinary Account**
   - Go to [https://cloudinary.com/users/register/free](https://cloudinary.com/users/register/free)
   - Sign up for a free account (no credit card required)
   - You get: 25GB storage + 25GB bandwidth/month for FREE

2. **Get Your Credentials**
   - After signup, you'll see your Dashboard
   - Copy these three values:
     * **Cloud Name** (e.g., `dxxxxxxxx`)
     * **API Key** (e.g., `123456789012345`)
     * **API Secret** (e.g., `abcdefghijklmnopqrstuvwxyz123`)

3. **Enable Unsigned Uploads**
   - Go to Settings → Upload
   - Scroll to "Upload presets"
   - Find "ml_default" preset
   - Set "Signing Mode" to **"Unsigned"**
   - Save changes

### Step 3: Configure Environment Variables

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file and add your Cloudinary credentials:**
   ```bash
   # Required - Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloud_name_here
   CLOUDINARY_API_KEY=your_api_key_here
   CLOUDINARY_API_SECRET=your_api_secret_here
   ```

   Example:
   ```bash
   CLOUDINARY_CLOUD_NAME=dxxxxxxxx
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123
   ```

3. **Email Setup (Optional - Skip if you don't need email notifications)**
   ```bash
   # Optional - Email Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   RECIPIENT_EMAIL=where-to-receive@example.com
   ```

   For Gmail App Password:
   - Go to [Google Account Settings](https://myaccount.google.com/)
   - Security → 2-Step Verification → App passwords
   - Generate new app password for "Mail"

### Step 4: Start the Website

**Development Mode (with auto-restart):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

The website will open at: **http://localhost:3000**

---

## 🔐 Admin Panel Access

1. **Navigate to Admin Login:**
   ```
   http://localhost:3000/9374205
   ```

2. **Default Credentials:**
   - **Email:** `admin@chinarfoundation.org`
   - **Password:** `Admin@123`

3. **⚠️ IMPORTANT:** Change these credentials before deploying!
   - Edit `routes/main.js`
   - Find the `ADMIN_CREDENTIALS` section
   - Update email and password

---

## 🎨 Using the Admin Panel

### Managing Images

All images are stored in Cloudinary for:
- ✅ Fast loading (global CDN)
- ✅ Automatic optimization
- ✅ Reliable storage
- ✅ Easy management

**To Upload/Change an Image:**
1. Click "Upload/Change Image" button
2. Cloudinary widget opens
3. Choose from:
   - Upload from computer
   - Paste image URL
   - Take photo (mobile)
4. Image automatically uploads
5. Old image deleted from Cloudinary
6. Site updates immediately

**To Remove an Image:**
1. Click "Remove Image" button
2. Confirm deletion
3. Site layout adjusts automatically

### Content Sections

#### 1. **Home Section**
- Edit hero title, subtitle, description
- Change background image
- Remove background (solid color shows)

#### 2. **Mission Section**
- Edit all text content
- Manage mission values (add, edit, delete)
- Upload/change/remove mission image
- Control image position (left, right, top, bottom)

#### 3. **Projects**
- Add new projects (image required)
- Edit existing projects
- Delete projects
- Projects auto-arrange in grid

#### 4. **Impact Stats**
- Edit numbers and labels
- Update section title
- Icons automatically assigned

#### 5. **Success Stories**
- Add new stories with images
- Edit story content
- Delete stories
- Stories auto-display in gallery

#### 6. **About Section**
- Edit all text content (3 paragraphs)
- Upload/change/remove about image
- Control image position

#### 7. **Branding**
- Upload logo (PNG recommended)
- Upload favicon (ICO or PNG)
- Changes reflect immediately

---

## 🔧 Common Tasks

### Changing Admin Password

1. Open `routes/main.js`
2. Find line ~65:
   ```javascript
   const ADMIN_CREDENTIALS = {
     email: 'admin@chinarfoundation.org',
     password: crypto.createHash('sha256').update('Admin@123').digest('hex')
   };
   ```
3. Change email and/or password
4. For password, replace `'Admin@123'` with your new password
5. Restart server

### Viewing Cloudinary Images

1. Go to [Cloudinary Console](https://cloudinary.com/console)
2. Click "Media Library"
3. All images in `chinar-ngo` folder
4. Can manage, delete, or download images

### Backing Up Content

Your content is stored in `config/content.json`

**To backup:**
```bash
cp config/content.json config/content.backup.json
```

**To restore:**
```bash
cp config/content.backup.json config/content.json
```

---

## 📱 Responsive Design

The website automatically adjusts for:
- Desktop computers
- Tablets
- Mobile phones

**When content is removed:**
- Text expands to fill space
- Grids reorganize
- Layout stays clean

---

## 🐛 Troubleshooting

### Issue: "Cloudinary not configured" error

**Solution:**
1. Check `.env` file exists
2. Verify all three Cloudinary values are filled
3. Ensure no extra spaces
4. Restart server

### Issue: Images not uploading

**Solution:**
1. Check Cloudinary unsigned upload is enabled:
   - Cloudinary Console → Settings → Upload
   - "ml_default" preset → Signing Mode = "Unsigned"
2. Check browser console for errors
3. Try refreshing admin page

### Issue: Can't login to admin panel

**Solution:**
1. Clear browser cache/cookies
2. Try incognito/private window
3. Check credentials in `routes/main.js`
4. Check browser console for errors

### Issue: Email notifications not working

**Solution:**
- Email is OPTIONAL - site works without it
- Form submissions are logged to server console
- To enable: follow Gmail App Password setup in Step 3

### Issue: Port 3000 already in use

**Solution:**
```bash
# Change port in .env file
PORT=3001

# Or kill process using port 3000:
# Windows:
netstat -ano | findstr :3000
taskkill /PID <process_id> /F

# Mac/Linux:
lsof -i :3000
kill -9 <process_id>
```

---

## 🌐 Deploying to Production

### Free Hosting Options

1. **Render.com** (Recommended)
   - Free tier available
   - Easy deployment
   - [Guide](https://render.com/docs/deploy-node-express-app)

2. **Heroku**
   - Free tier (limited)
   - [Guide](https://devcenter.heroku.com/articles/deploying-nodejs)

3. **Railway.app**
   - $5 free credit/month
   - Very easy setup

### Deployment Checklist

- [ ] Change admin credentials
- [ ] Set environment variables on hosting platform
- [ ] Ensure Cloudinary credentials are set
- [ ] Test image uploads after deployment
- [ ] Enable HTTPS (usually automatic)
- [ ] Update admin URL if needed

---

## 📊 Cloudinary Free Tier Limits

| Feature | Free Tier |
|---------|-----------|
| Storage | 25 GB |
| Bandwidth | 25 GB/month |
| Transformations | 25 credits/month |
| Images | Unlimited |
| Videos | Up to 2 GB |

**This is typically enough for:**
- 5,000+ images
- 100,000+ monthly visitors
- Small to medium NGO websites

---

## 🆘 Getting Help

1. **Check this guide first**
2. **Check README.md**
3. **Browser console** (F12) for errors
4. **Server logs** for backend errors
5. **Cloudinary documentation:** https://cloudinary.com/documentation

---

## ✅ Next Steps

After setup:

1. ✅ Login to admin panel
2. ✅ Upload your logo and favicon
3. ✅ Update home page content
4. ✅ Add your projects
5. ✅ Add success stories
6. ✅ Update about section
7. ✅ Test all features
8. ✅ Share your website!

---

## 💡 Tips for Best Results

**Images:**
- Use high-quality images (minimum 1200px wide)
- PNG for logo (transparent background)
- JPG for photos (smaller file size)
- ICO or PNG for favicon

**Text:**
- Keep titles short and impactful
- Use clear, simple language
- Break long text into paragraphs
- Proofread before saving

**Projects & Stories:**
- Use compelling images
- Write concise descriptions
- Update regularly
- Show real impact

---

## 🎉 You're All Set!

Your NGO website is now ready with:
- ✅ Professional design
- ✅ Full content control
- ✅ Cloud image management
- ✅ Mobile responsive
- ✅ Fast and reliable

**Admin Panel:** http://localhost:3000/9374205  
**Website:** http://localhost:3000

---

Need help? Check the troubleshooting section or contact your developer.
