# ⬡ DEUS MACHINA — Robotics & Automation Team Website

> *"Deus Ex Machina — God From The Machine"*

A full-stack team portfolio website for the **Deus Machina** robotics and automation collective. Built with a dark black, white, and gold aesthetic matching the team brand.

![Deus Machina](./public/logo.jpeg)

---

## 🚀 Tech Stack

- **Backend**: Node.js + Express
- **Storage**: JSON flat-file (zero database dependency)
- **Frontend**: Vanilla HTML/CSS/JS — animated canvas, Orbitron & Rajdhani fonts
- **File Uploads**: Multer

---

## ⚙️ Features

- **Team member profiles** — roles, domains, bios, skills, portfolio & LinkedIn links
- **Project showcase** — team & individual projects with filters
- **Competitions & Awards** tracker
- **Live stats bar** — auto-counts projects, awards, competitions
- **Admin panel** — any member can add projects or update their profile via UI
- **Animated background** — circuit traces, gears, drones, node network
- **Fully responsive**

---

## 🛠 Local Development

```bash
# Install dependencies
npm install

# Start server
npm start

# Open browser
open http://localhost:3000
```

---

## 🌐 Deploy to GitHub Pages (Static)

For GitHub Pages (static, no backend), serve `public/index.html` directly.
The site will work in **static mode** — the admin panel shows a message that changes won't persist without a backend.

---

## 🖥 Deploy with Full Backend

### Option 1: Railway / Render / Fly.io
```bash
# Set start command to: node server.js
# Set PORT environment variable
```

### Option 2: VPS (Ubuntu)
```bash
npm install -g pm2
pm2 start server.js --name deus-machina
pm2 save
```

---

## 📁 Project Structure

```
deus-machina/
├── server.js              # Express backend
├── package.json
├── public/
│   ├── index.html         # Main website (frontend)
│   └── logo.jpeg          # Team logo
└── data/
    ├── members.json       # Team member data
    ├── projects.json      # All projects data
    └── uploads/           # Uploaded images (auto-created)
```

---

## ✏️ Customizing Your Team Data

Edit `data/members.json` to update team member info:

```json
{
  "id": "1",
  "name": "Your Name",
  "role": "Your Role",
  "domain": "Your Domain",
  "bio": "Your bio...",
  "portfolio": "https://your-portfolio.com",
  "linkedin": "https://linkedin.com/in/yourprofile",
  "skills": ["ROS2", "Python", "OpenCV"],
  "icon": "⚙️"
}
```

---

## 🏆 Domains Covered

| Icon | Domain |
|------|--------|
| ⚙️ | Industrial Robotics |
| 🤖 | Mobile Robotics |
| 🚁 | Drone Systems (UAV) |
| 🌊 | Underwater Robotics (ROV/AUV) |
| 📡 | IoT Devices & Embedded Systems |
| 🏭 | Industry 4.0 & Digital Twin |
| ⚡ | Mechatronics |
| 🔧 | Factory Automation |

---

## 📱 Business Card QR

Once deployed, add your website URL to your team business card.
Recommended deployment: `https://deusmachina.in` or `https://deus-machina-team.github.io`

---

*Built with precision. Powered by passion. — DEUS MACHINA*
