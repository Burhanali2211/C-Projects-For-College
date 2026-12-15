# KashAgri - Complete VPS & Web Deployment Guide

This guide provides step-by-step instructions to deploy **KashAgri** on your VPS (Ubuntu/Debian, CentOS/AlmaLinux), cPanel, GitHub Pages, or any web server.

Because KashAgri is built with standard semantic HTML5, CSS3, Bootstrap 5, and vanilla JavaScript (zero heavy node_modules build dependencies), it is **100% portable, blazing fast, and requires zero database setup** to run!

---

## Option 1: Deploy on a Linux VPS (Ubuntu / Debian with Nginx) [Recommended]

### Step 1: Connect to your VPS via SSH
```bash
ssh username@your_vps_ip
```

### Step 2: Update System & Install Nginx
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install nginx -y
```

### Step 3: Create Web Directory & Upload Project Files
```bash
# Create directory
sudo mkdir -p /var/www/kashagri

# If using git:
# git clone <your-repository-url> /var/www/kashagri

# Or transfer via SCP from your local machine:
# scp -r "Capstone_Kashmir_Agro_Guide/*" username@your_vps_ip:/var/www/kashagri/
```

### Step 4: Set Proper Permissions
```bash
sudo chown -R www-data:www-data /var/www/kashagri
sudo chmod -R 755 /var/www/kashagri
```

### Step 5: Configure Nginx Server Block
Create a new Nginx configuration file:
```bash
sudo nano /etc/nginx/sites-available/kashagri
```

Paste the following configuration:
```nginx
server {
    listen 80;
    listen [::]:80;
    
    server_name your_domain_or_vps_ip; # e.g. kashagri.example.com or 192.168.1.100

    root /var/www/kashagri;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable gzip compression for fast mobile loading in Kashmir orchards
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    gzip_min_length 1000;

    # Cache static assets
    location ~* \.(css|js|jpg|jpeg|png|gif|ico|svg)$ {
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

### Step 6: Enable Configuration & Restart Nginx
```bash
sudo ln -s /etc/nginx/sites-available/kashagri /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 7: (Optional) Install Free SSL with Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your_domain.com
```

Now open `http://your_vps_ip` in any browser to showcase to your teachers!

---

## Option 2: Deploy on Linux VPS with Apache

```bash
# Install Apache
sudo apt install apache2 -y

# Copy files to default document root
sudo cp -r Capstone_Kashmir_Agro_Guide/* /var/www/html/

# Set permissions
sudo chown -R www-data:www-data /var/www/html
sudo chmod -R 755 /var/www/html

# Restart Apache
sudo systemctl restart apache2
```

---

## Option 3: Quick Local & Classroom Demo (Zero VPS Required)

If your examiner asks to run it locally on the classroom projector or lab computer without internet:

### Method A: Direct Double-Click
Simply double click on `index.html`. It opens directly in Google Chrome, Microsoft Edge, or Firefox!

### Method B: Using Python's Built-in HTTP Server
Open PowerShell / Terminal in the project folder and run:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080` in your browser.

---

## Option 4: Free Cloud Hosting on GitHub Pages (Takes 2 Minutes)

1. Create a new GitHub repository named `kashagri`.
2. Push all files inside `Capstone_Kashmir_Agro_Guide` to the repository.
3. Go to **Repository Settings** &rarr; **Pages**.
4. Under **Source**, choose `Deploy from a branch` &rarr; select `main` (or `master`) branch &rarr; `/root` &rarr; Click **Save**.
5. Your project will be live at `https://<your-username>.github.io/kashagri/` for free with SSL!

---

## Verification Checklist for Presentation:
- [ ] Responsive navigation works on mobile view (toggle menu).
- [ ] Land Matcher outputs recommended vs unsuitable crops with real reasons.
- [ ] Crop Doctor displays SKUAST chemical dosages and organic methods.
- [ ] Official SKUAST Apple Spray Calendar loads all 7 growth stages.
- [ ] Fertilizer Calculator converts Kanals/Marlas to exact Urea, DAP, and MOP bags.
