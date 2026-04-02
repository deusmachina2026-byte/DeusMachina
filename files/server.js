const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// ── TEAM INVITE CODE (change this to your secret) ──
const TEAM_INVITE_CODE = process.env.INVITE_CODE || 'DEUS-2025';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('data/uploads'));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'data/uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => { cb(null, `${uuidv4()}${path.extname(file.originalname)}`); }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const dataPath = (file) => path.join(__dirname, 'data', file);
const readData = (file) => {
  try { return JSON.parse(fs.readFileSync(dataPath(file), 'utf8')); }
  catch { return []; }
};
const writeData = (file, data) => fs.writeFileSync(dataPath(file), JSON.stringify(data, null, 2));

function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = ((hash << 5) - hash) + password.charCodeAt(i);
    hash |= 0;
  }
  return 'h_' + Math.abs(hash).toString(36) + '_' + password.length;
}
function verifyPassword(plain, stored) {
  if (!stored.startsWith('h_')) return plain === stored;
  return hashPassword(plain) === stored;
}

// ── AUTH ROUTES ───────────────────────────────────────────────────
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ success: false, error: 'USERNAME AND PASSWORD REQUIRED' });
  const users = readData('users.json');
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (!user) return res.json({ success: false, error: 'USER NOT FOUND' });
  if (!verifyPassword(password, user.passwordHash)) return res.json({ success: false, error: 'INVALID PASSWORD' });
  const { passwordHash, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

app.post('/api/register', (req, res) => {
  const { username, fullname, role, bio, password, inviteCode } = req.body;
  if (!username || !fullname || !password || !inviteCode)
    return res.json({ success: false, error: 'ALL FIELDS ARE REQUIRED' });
  if (inviteCode.trim().toUpperCase() !== TEAM_INVITE_CODE.toUpperCase())
    return res.json({ success: false, error: 'INVALID TEAM INVITE CODE' });
  if (password.length < 6)
    return res.json({ success: false, error: 'PASSWORD MUST BE AT LEAST 6 CHARACTERS' });
  const users = readData('users.json');
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase()))
    return res.json({ success: false, error: 'USERNAME ALREADY TAKEN' });
  const newUser = {
    id: uuidv4(),
    username: username.trim(),
    fullname: fullname.trim(),
    role: role ? role.trim() : 'Team Member',
    bio: bio ? bio.trim() : '',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString().split('T')[0]
  };
  users.push(newUser);
  writeData('users.json', users);
  const { passwordHash, ...safeUser } = newUser;
  res.json({ success: true, user: safeUser });
});

// ── PAGES ─────────────────────────────────────────────────────────
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));

// ── MEMBERS ───────────────────────────────────────────────────────
app.get('/api/members', (req, res) => res.json(readData('members.json')));

app.post('/api/members', upload.single('avatar'), (req, res) => {
  const members = readData('members.json');
  const newMember = {
    id: uuidv4(),
    name: req.body.name || 'New Member',
    role: req.body.role || 'Engineer',
    domain: req.body.domain || '',
    bio: req.body.bio || '',
    avatar: req.file ? `/uploads/${req.file.filename}` : '',
    portfolio: req.body.portfolio || '',
    linkedin: req.body.linkedin || '',
    skills: req.body.skills ? req.body.skills.split(',').map(s => s.trim()) : [],
    icon: req.body.icon || '🤖'
  };
  members.push(newMember);
  writeData('members.json', members);
  res.json({ success: true, member: newMember });
});

app.put('/api/members/:id', upload.single('avatar'), (req, res) => {
  const members = readData('members.json');
  const idx = members.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Member not found' });
  members[idx] = {
    ...members[idx], ...req.body,
    skills: req.body.skills ? req.body.skills.split(',').map(s => s.trim()) : members[idx].skills,
    avatar: req.file ? `/uploads/${req.file.filename}` : members[idx].avatar
  };
  writeData('members.json', members);
  res.json({ success: true, member: members[idx] });
});

// ── PROJECTS ──────────────────────────────────────────────────────
app.get('/api/projects', (req, res) => {
  let projects = readData('projects.json');
  const { category, type, status } = req.query;
  if (category) projects = projects.filter(p => p.category === category);
  if (type) projects = projects.filter(p => p.type === type);
  if (status) projects = projects.filter(p => p.status === status);
  res.json(projects);
});

app.post('/api/projects', upload.single('image'), (req, res) => {
  const projects = readData('projects.json');
  const newProject = {
    id: uuidv4(),
    title: req.body.title || 'Untitled Project',
    category: req.body.category || 'team',
    type: req.body.type || 'General',
    description: req.body.description || '',
    tech: req.body.tech ? req.body.tech.split(',').map(s => s.trim()) : [],
    members: req.body.members ? req.body.members.split(',').map(s => s.trim()) : [],
    status: req.body.status || 'In Progress',
    image: req.file ? `/uploads/${req.file.filename}` : '',
    github: req.body.github || '',
    competition: req.body.competition || '',
    award: req.body.award || '',
    date: req.body.date || new Date().toISOString().split('T')[0]
  };
  projects.unshift(newProject);
  writeData('projects.json', projects);
  res.json({ success: true, project: newProject });
});

app.put('/api/projects/:id', upload.single('image'), (req, res) => {
  const projects = readData('projects.json');
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  projects[idx] = {
    ...projects[idx], ...req.body,
    tech: req.body.tech ? req.body.tech.split(',').map(s => s.trim()) : projects[idx].tech,
    members: req.body.members ? req.body.members.split(',').map(s => s.trim()) : projects[idx].members,
    image: req.file ? `/uploads/${req.file.filename}` : projects[idx].image
  };
  writeData('projects.json', projects);
  res.json({ success: true, project: projects[idx] });
});

app.delete('/api/projects/:id', (req, res) => {
  let projects = readData('projects.json');
  projects = projects.filter(p => p.id !== req.params.id);
  writeData('projects.json', projects);
  res.json({ success: true });
});

// ── STATS ─────────────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const projects = readData('projects.json');
  const members = readData('members.json');
  res.json({
    totalProjects: projects.length,
    teamProjects: projects.filter(p => p.category === 'team').length,
    individualProjects: projects.filter(p => p.category === 'individual').length,
    completedProjects: projects.filter(p => p.status === 'Completed').length,
    totalMembers: members.length,
    competitions: projects.filter(p => p.competition).length,
    awards: projects.filter(p => p.award).length
  });
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║    ⬡  DEUS MACHINA  —  ONLINE  ⬡        ║
║    http://localhost:${PORT}                 ║
║    Invite Code: ${TEAM_INVITE_CODE}              ║
╚══════════════════════════════════════════╝
  `);
});
