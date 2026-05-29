#!/usr/bin/env python3
"""
Create a simple logo and favicon for Chinar Charity Foundation
This script generates placeholder images if custom logo is not provided
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_logo(output_path, size=512):
    """Create a simple charity logo with heart and hands symbol"""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Color scheme - green for charity/growth
    color = (46, 204, 113, 255)  # #2ecc71
    
    # Draw a circle background
    margin = size // 10
    draw.ellipse([margin, margin, size-margin, size-margin], 
                 fill=color, outline=None)
    
    # Draw a heart shape in white
    heart_color = (255, 255, 255, 255)
    center_x = size // 2
    center_y = size // 2
    heart_size = size // 3
    
    # Heart top circles
    draw.ellipse([center_x - heart_size//2 - heart_size//4, center_y - heart_size//3,
                  center_x - heart_size//4, center_y + heart_size//6], 
                 fill=heart_color)
    draw.ellipse([center_x + heart_size//4, center_y - heart_size//3,
                  center_x + heart_size//2 + heart_size//4, center_y + heart_size//6], 
                 fill=heart_color)
    
    # Heart bottom triangle
    points = [
        (center_x, center_y + heart_size//2 + heart_size//4),
        (center_x - heart_size//2 - heart_size//6, center_y),
        (center_x + heart_size//2 + heart_size//6, center_y)
    ]
    draw.polygon(points, fill=heart_color)
    
    # Add a small helping hands symbol below
    hand_y = center_y + heart_size
    hand_size = size // 12
    
    # Save the image
    img.save(output_path, 'PNG')
    print(f"✅ Created logo: {output_path}")
    return img

def create_favicon(logo_img, output_path):
    """Create a favicon.ico from the logo"""
    # Resize logo to standard favicon sizes
    sizes = [(16, 16), (32, 32), (48, 48), (64, 64)]
    favicon_images = []
    
    for size in sizes:
        resized = logo_img.resize(size, Image.Resampling.LANCZOS)
        favicon_images.append(resized)
    
    # Save as ICO with multiple sizes
    favicon_images[0].save(output_path, format='ICO', 
                          sizes=[(img.width, img.height) for img in favicon_images],
                          append_images=favicon_images[1:])
    print(f"✅ Created favicon: {output_path}")

def main():
    # Paths
    script_dir = os.path.dirname(os.path.abspath(__file__))
    logo_path = os.path.join(script_dir, 'public', 'images', 'logo.png')
    favicon_path = os.path.join(script_dir, 'public', 'favicon.ico')
    
    # Only create if logo doesn't exist
    if os.path.exists(logo_path):
        print(f"ℹ️  Logo already exists at {logo_path}")
        print("   Delete it if you want to regenerate the placeholder")
        response = input("   Create favicon anyway? (y/n): ")
        if response.lower() != 'y':
            return
        logo_img = Image.open(logo_path)
    else:
        print("Creating placeholder logo and favicon...")
        print("(Replace public/images/logo.png with your custom logo later)")
        print()
        # Create logo
        logo_img = create_logo(logo_path)
    
    # Create favicon
    create_favicon(logo_img, favicon_path)
    print()
    print("✅ All done! Logo and favicon are ready.")
    print()
    print("Next steps:")
    print("1. Replace public/images/logo.png with your organization's logo")
    print("2. Run this script again to regenerate the favicon from your logo")
    print("3. Or manually create favicon.ico and place it in public/")

if __name__ == '__main__':
    main()
