import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User, Event, Item, Grievance } from '../models/Models.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
const safeUser = u => ({ id: u._id, name: u.name, email: u.email, branch: u.branch, year: u.year, role: u.role });
const tokenFor = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, branch, year } = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: 'Enter name, email and a password of at least 6 characters.' });
    if (await User.findOne({ email })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), branch, year });
    res.status(201).json({ token: tokenFor(user._id), user: safeUser(user) });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.post('/auth/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !await bcrypt.compare(req.body.password || '', user.password)) return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json({ token: tokenFor(user._id), user: safeUser(user) });
});
router.get('/auth/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));

router.get('/dashboard', protect, async (req, res) => {
  const [events, items, grievances, myEvents, myGrievances] = await Promise.all([
    Event.countDocuments(), Item.countDocuments({ status: 'Open' }), Grievance.countDocuments({ status: { $ne: 'Resolved' } }),
    Event.countDocuments({ registrations: req.user._id }), Grievance.countDocuments({ submittedBy: req.user._id })
  ]);
  const recentEvents = await Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(4);
  const recentGrievances = await Grievance.find(req.user.role === 'admin' ? {} : { submittedBy: req.user._id }).sort({ createdAt: -1 }).limit(4).populate('submittedBy', 'name');
  res.json({ stats: [{ label: 'Campus events', value: events }, { label: 'Open lost & found', value: items }, { label: 'Active grievances', value: grievances }, { label: 'My registrations', value: myEvents }], recentEvents, recentGrievances });
});

router.get('/events', protect, async (req, res) => {
  const q = req.query.q ? { $or: [{ title: new RegExp(req.query.q, 'i') }, { category: new RegExp(req.query.q, 'i') }] } : {};
  res.json(await Event.find(q).sort({ date: 1 }).populate('registrations', 'name'));
});
router.post('/events', protect, adminOnly, async (req, res) => res.status(201).json(await Event.create({ ...req.body, createdBy: req.user._id })));
router.post('/events/:id/register', protect, async (req, res) => {
  const event = await Event.findById(req.params.id); if (!event) return res.status(404).json({ message: 'Event not found.' });
  if (event.registrations.some(id => id.equals(req.user._id))) return res.status(409).json({ message: 'You are already registered.' });
  if (event.registrations.length >= event.capacity) return res.status(400).json({ message: 'This event is full.' });
  event.registrations.push(req.user._id); await event.save(); res.json({ message: 'Registration confirmed.' });
});
router.delete('/events/:id', protect, adminOnly, async (req, res) => { const x = await Event.findByIdAndDelete(req.params.id); if (!x) return res.status(404).json({ message: 'Event not found.' }); res.json({ message: 'Event deleted.' }); });

router.get('/items', protect, async (req, res) => res.json(await Item.find(req.query.type ? { type: req.query.type } : {}).sort({ createdAt: -1 }).populate('reportedBy', 'name')));
router.post('/items', protect, async (req, res) => res.status(201).json(await Item.create({ ...req.body, reportedBy: req.user._id })));
router.patch('/items/:id/claim', protect, async (req, res) => { const item = await Item.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Item not found.' }); item.status = 'Claimed'; await item.save(); res.json(item); });
router.delete('/items/:id', protect, async (req, res) => { const item = await Item.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Item not found.' }); if (req.user.role !== 'admin' && !item.reportedBy.equals(req.user._id)) return res.status(403).json({ message: 'You can only delete your own report.' }); await item.deleteOne(); res.json({ message: 'Report deleted.' }); });

router.get('/grievances', protect, async (req, res) => res.json(await Grievance.find(req.user.role === 'admin' ? {} : { submittedBy: req.user._id }).sort({ createdAt: -1 }).populate('submittedBy', 'name')));
router.post('/grievances', protect, async (req, res) => res.status(201).json(await Grievance.create({ ...req.body, submittedBy: req.user._id })));
router.patch('/grievances/:id', protect, adminOnly, async (req, res) => { const g = await Grievance.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true }); if (!g) return res.status(404).json({ message: 'Grievance not found.' }); res.json(g); });
router.get('/profile', protect, (req, res) => res.json({ user: safeUser(req.user) }));
router.patch('/profile', protect, async (req, res) => { const { name, branch, year } = req.body; const user = await User.findByIdAndUpdate(req.user._id, { name, branch, year }, { new: true, runValidators: true }); res.json({ user: safeUser(user) }); });

export default router;
