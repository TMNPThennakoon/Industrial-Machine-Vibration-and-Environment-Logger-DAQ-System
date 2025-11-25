# Deployment Guide for Mobile Access

## Overview
This guide explains how to deploy your dashboard so it can be accessed from mobile devices and other computers.

## ⚠️ Important Limitations

### GitHub Pages Limitation
**GitHub Pages CANNOT host this application** because:
- GitHub Pages only serves static HTML/CSS/JS files
- This app uses **Next.js API routes** (server-side code) for:
  - Serial port communication (`/api/serial/*`)
  - WiFi data streaming (`/api/wifi/*`)
  - Server-Sent Events (SSE)

### Recommended Solutions

## Option 1: Vercel (Recommended - FREE & EASY) ⭐

Vercel is the best platform for Next.js apps and offers free hosting.

### Steps:

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Vercel auto-detects Next.js settings
   - Click "Deploy"
   - **You'll get a public URL like: `https://your-app.vercel.app`**

3. **Access from Mobile:**
   - Open the Vercel URL on your mobile browser
   - The dashboard will load
   - **Note:** ESP32 must be on the same WiFi network as your mobile device

### Advantages:
- ✅ Free forever
- ✅ Automatic HTTPS
- ✅ Auto-deploy on git push
- ✅ Fast global CDN
- ✅ Works with Next.js API routes

---

## Option 2: Netlify (Alternative - FREE)

Similar to Vercel but with different features.

### Steps:

1. **Push to GitHub** (same as above)

2. **Deploy to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Sign up with GitHub
   - Click "Add new site" → "Import an existing project"
   - Select your repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `.next`
   - Click "Deploy"
   - **You'll get a URL like: `https://your-app.netlify.app`**

### Advantages:
- ✅ Free tier available
- ✅ Automatic HTTPS
- ✅ Good for static + serverless functions

---

## Option 3: Self-Hosted Server (Advanced)

If you have a VPS or always-on computer:

### Steps:

1. **Install Node.js** on your server
2. **Clone repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   cd YOUR_REPO_NAME
   npm install
   ```
3. **Build and run:**
   ```bash
   npm run build
   npm start
   ```
4. **Set up reverse proxy** (nginx/Apache) for HTTPS
5. **Configure firewall** to allow port 3000 (or your chosen port)

---

## Mobile Access Setup

### For Local Network Access:

1. **Find your computer's IP address:**
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` or `ip addr`
   - Example: `192.168.1.100`

2. **Ensure ESP32 and mobile are on same WiFi network**

3. **Access from mobile:**
   - If running locally: `http://192.168.1.100:3000`
   - If deployed to Vercel: `https://your-app.vercel.app`

### For Remote Access (Outside Local Network):

**Option A: Port Forwarding (Not Recommended for Security)**
- Configure router to forward port 3000 to your computer
- Access via: `http://YOUR_PUBLIC_IP:3000`
- ⚠️ Security risk - use HTTPS and authentication

**Option B: Use Vercel/Netlify (Recommended)**
- Deploy to Vercel/Netlify (free, secure, HTTPS)
- Access from anywhere: `https://your-app.vercel.app`

---

## ESP32 Connection from Mobile

### Important Notes:

1. **ESP32 must be on the same WiFi network** as your mobile device
2. **ESP32 IP address** must be accessible from mobile device
3. **Firewall settings** may block connections

### Testing Connection:

1. **From mobile browser**, try accessing ESP32 directly:
   - `http://172.20.10.3/api/status`
   - Should return: `{"wifi_connected":true,"ip":"172.20.10.3","rssi":-38}`

2. **If ESP32 is not accessible:**
   - Check ESP32 and mobile are on same WiFi
   - Check router firewall settings
   - Try pinging ESP32 from mobile (use network tools app)

---

## Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Deployed to Vercel/Netlify
- [ ] Tested dashboard loads on mobile
- [ ] ESP32 connected to WiFi
- [ ] ESP32 IP address confirmed
- [ ] Mobile device on same WiFi network
- [ ] Tested ESP32 connection from mobile browser
- [ ] Dashboard can connect to ESP32

---

## Troubleshooting

### "Cannot connect to ESP32" from Mobile:
1. Verify ESP32 and mobile are on same WiFi
2. Test ESP32 IP directly: `http://ESP32_IP/api/status`
3. Check router settings (AP isolation, client isolation)
4. Try different WiFi network

### "Dashboard loads but no data":
1. Check browser console for errors (F12)
2. Verify ESP32 `/api/data` endpoint works
3. Check server logs (Vercel/Netlify dashboard)
4. Ensure ESP32 server is running (check Serial Monitor)

### "API routes not working":
- GitHub Pages won't work - use Vercel/Netlify instead
- Ensure Next.js API routes are properly deployed

---

## Quick Start (Vercel)

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push

# 2. Go to vercel.com and import repository
# 3. Deploy (automatic)
# 4. Get your URL: https://your-app.vercel.app
# 5. Open on mobile browser!
```

---

## Security Considerations

1. **Don't expose ESP32 directly to internet** (security risk)
2. **Use HTTPS** (Vercel/Netlify provide this automatically)
3. **Consider authentication** for production use
4. **Keep ESP32 on local network** only

---

## Need Help?

- Vercel Docs: https://vercel.com/docs
- Next.js Deployment: https://nextjs.org/docs/deployment
- ESP32 WiFi: Check `WIFI_SETUP.md`

