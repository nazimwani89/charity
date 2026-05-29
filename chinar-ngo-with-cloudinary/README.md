# Chinar Charity Foundation Website with Cloudinary Integration

A modern, responsive NGO website with a powerful admin panel for managing all content and images through Cloudinary.

## Features

- **Complete Content Management**: Edit all text, images, and content through admin panel
- **Cloudinary Integration**: All images stored and managed through Cloudinary CDN
- **Responsive Design**: Site automatically adjusts when content is removed
- **Secure Admin Panel**: Protected admin area with session management
- **Email Integration**: Contact form with SMTP email support
- **Modern UI**: Clean, professional design with smooth animations

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` file with your credentials:

#### Cloudinary Setup (Required for image uploads)
1. Sign up for free at [Cloudinary](https://cloudinary.com)
2. Go to your [Cloudinary Dashboard](https://cloudinary.com/console)
3. Copy your credentials:
   - Cloud Name
   - API Key
   - API Secret
4. Add them to `.env` file:
   ```
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

#### Email Setup (Optional - for contact form)
For Gmail:
1. Enable 2-Factor Authentication
2. Generate App Password: [Google App Passwords](https://support.google.com/accounts/answer/185833)
3. Add to `.env`:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   RECIPIENT_EMAIL=where-to-receive-emails@example.com
   ```

### 3. Run the Application

Development mode (with auto-restart):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The website will be available at: `http://localhost:3000`

## Admin Panel Access

1. Navigate to: `http://localhost:3000/9374205`
2. Login credentials:
   - Email: `admin@chinarfoundation.org`
   - Password: `Admin@123`

**IMPORTANT**: Change these credentials in `routes/main.js` for production!

## Admin Panel Features

### Content Management
- **Home Section**: Edit title, subtitle, description, and background image
- **Mission Section**: Edit all text, values, and image (with position control)
- **About Section**: Edit all text and image (with position control)
- **Projects**: Add, edit, delete projects with images
- **Impact Stats**: Edit statistics and numbers
- **Success Stories**: Add, edit, delete stories with images
- **Logo & Favicon**: Upload and update branding

### Image Management
- Upload images directly through Cloudinary widget
- All images stored in Cloudinary CDN (fast, reliable)
- Old images automatically deleted when replaced
- Images can be removed (site adjusts layout automatically)
- Support for multiple image formats

### How Images Work
1. Click "Upload/Change Image" button
2. Cloudinary widget opens
3. Upload from computer, URL, or use previously uploaded images
4. Image automatically saved to Cloudinary
5. Old image deleted from Cloudinary (if exists)
6. Site immediately reflects changes

## Responsive Behavior

The site automatically adjusts when content is removed:

- **Mission/About images removed**: Text expands to full width
- **Projects deleted**: Grid adjusts automatically
- **Stories deleted**: Gallery reorganizes
- **Values/Stats removed**: Layout adapts

## File Structure

```
chinar-ngo-updated-v3/
├── config/
│   └── content.json          # Site content (editable via admin)
├── public/
│   ├── css/
│   │   └── style.css         # Main stylesheet
│   ├── js/
│   │   ├── main.js           # Frontend JavaScript
│   │   └── admin.js          # Admin panel JavaScript
│   └── images/               # Local images (logo, etc.)
├── routes/
│   └── main.js               # Server routes & Cloudinary logic
├── views/
│   ├── partials/             # Page sections
│   ├── index.ejs             # Main page
│   ├── admin-login.ejs       # Admin login page
│   └── admin-dashboard.ejs   # Admin panel
├── temp-uploads/             # Temporary upload folder
├── .env                      # Environment variables (create from .env.example)
├── .env.example              # Example environment file
├── package.json              # Dependencies
├── server.js                 # Express server
└── README.md                 # This file
```

## Security Notes

1. **Change Admin Password**: Edit the password in `routes/main.js` before deploying
2. **Keep .env Secret**: Never commit `.env` to version control
3. **Use HTTPS**: Deploy with SSL certificate in production
4. **Secret Admin URL**: The admin URL `/9374205` can be changed in routes

## Cloudinary Benefits

- **Fast CDN**: Images delivered from nearest server
- **Auto Optimization**: Images automatically optimized for web
- **Transformations**: Can add filters, resize, crop on-the-fly
- **Free Tier**: 25GB storage, 25GB bandwidth/month
- **Reliable**: 99.99% uptime guarantee
- **Easy Management**: Web dashboard to view all images

## Support

For issues or questions:
1. Check Cloudinary documentation: https://cloudinary.com/documentation
2. Check Express.js documentation: https://expressjs.com
3. Check Node.js documentation: https://nodejs.org

## License

MIT License - Feel free to use for your NGO projects!

## Credits

Built with:
- Node.js & Express
- EJS templating
- Cloudinary for image management
- Font Awesome for icons
- Modern CSS with animations
