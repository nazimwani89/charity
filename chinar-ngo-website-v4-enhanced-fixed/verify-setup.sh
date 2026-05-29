#!/bin/bash

# Chinar NGO Website - Verification Script
# This script checks that all components are properly configured

echo "=================================="
echo "Chinar NGO Website v4 - Verification"
echo "=================================="
echo ""

# Check Node.js
echo "✓ Checking Node.js..."
if command -v node &> /dev/null; then
    echo "  Node.js version: $(node --version)"
else
    echo "  ❌ Node.js is not installed"
    exit 1
fi

# Check npm
echo "✓ Checking npm..."
if command -v npm &> /dev/null; then
    echo "  npm version: $(npm --version)"
else
    echo "  ❌ npm is not installed"
    exit 1
fi

# Check dependencies
echo ""
echo "✓ Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "  ✓ node_modules folder exists"
else
    echo "  ❌ node_modules not found. Run: npm install"
    exit 1
fi

# Check required packages
REQUIRED_PACKAGES=("express" "ejs" "nodemailer" "cloudinary" "dotenv" "multer")
for package in "${REQUIRED_PACKAGES[@]}"; do
    if [ -d "node_modules/$package" ]; then
        echo "  ✓ $package installed"
    else
        echo "  ❌ $package not installed"
    fi
done

# Check .env file
echo ""
echo "✓ Checking .env configuration..."
if [ -f ".env" ]; then
    echo "  ✓ .env file exists"
    
    # Check for required variables
    if grep -q "CLOUDINARY_CLOUD_NAME" .env; then
        echo "  ✓ Cloudinary cloud name configured"
    else
        echo "  ⚠️  Cloudinary cloud name not found"
    fi
    
    if grep -q "CLOUDINARY_API_KEY" .env; then
        echo "  ✓ Cloudinary API key configured"
    else
        echo "  ⚠️  Cloudinary API key not found"
    fi
    
    if grep -q "CLOUDINARY_API_SECRET" .env; then
        echo "  ✓ Cloudinary API secret configured"
    else
        echo "  ⚠️  Cloudinary API secret not found"
    fi
    
    if grep -q "SMTP_USER" .env; then
        echo "  ✓ SMTP user configured"
    else
        echo "  ⚠️  SMTP user not found"
    fi
    
    if grep -q "SMTP_PASS" .env; then
        echo "  ✓ SMTP password configured"
    else
        echo "  ⚠️  SMTP password not found"
    fi
else
    echo "  ❌ .env file not found"
    echo "  Create .env file from .env.example"
    exit 1
fi

# Check project structure
echo ""
echo "✓ Checking project structure..."
REQUIRED_DIRS=("config" "public" "routes" "views")
for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        echo "  ✓ $dir/ directory exists"
    else
        echo "  ❌ $dir/ directory not found"
    fi
done

REQUIRED_FILES=("server.js" "config/content.json" "routes/main.js" "package.json")
for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✓ $file exists"
    else
        echo "  ❌ $file not found"
    fi
done

# Check logo and favicon
echo ""
echo "✓ Checking logo and favicon..."
if [ -f "public/images/logo.png" ]; then
    echo "  ✓ Logo file exists (public/images/logo.png)"
else
    echo "  ⚠️  Logo file not found. Add your logo at: public/images/logo.png"
fi

if [ -f "public/favicon.ico" ]; then
    echo "  ✓ Favicon file exists (public/favicon.ico)"
else
    echo "  ⚠️  Favicon file not found. Add your favicon at: public/favicon.ico"
fi

# Check port availability
echo ""
echo "✓ Checking port 3000..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "  ⚠️  Port 3000 is already in use"
    echo "     Kill the process with: lsof -ti:3000 | xargs kill -9"
else
    echo "  ✓ Port 3000 is available"
fi

# Test Cloudinary configuration
echo ""
echo "✓ Testing Cloudinary configuration..."
if [ -f ".env" ]; then
    source .env
    if [ ! -z "$CLOUDINARY_CLOUD_NAME" ] && [ ! -z "$CLOUDINARY_API_KEY" ] && [ ! -z "$CLOUDINARY_API_SECRET" ]; then
        echo "  ✓ Cloudinary credentials are set"
        echo "    Cloud Name: $CLOUDINARY_CLOUD_NAME"
        echo "    API Key: $CLOUDINARY_API_KEY"
    else
        echo "  ⚠️  Cloudinary credentials incomplete"
    fi
fi

echo ""
echo "=================================="
echo "Verification Complete!"
echo "=================================="
echo ""
echo "To start the server:"
echo "  npm start"
echo ""
echo "Access points:"
echo "  Website: http://localhost:3000"
echo "  Admin Panel: http://localhost:3000/9374205"
echo ""
echo "Admin credentials:"
echo "  Email: admin@chinarfoundation.org"
echo "  Password: Admin@123"
echo ""
echo "=================================="
