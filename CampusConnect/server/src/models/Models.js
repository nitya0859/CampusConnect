import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  branch: { type: String, default: 'CSE' },
  year: { type: String, default: '1st Year' },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
}, { timestamps: true });

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true }, description: String,
  category: { type: String, default: 'Campus' }, venue: String,
  date: { type: Date, required: true }, capacity: { type: Number, default: 100 },
  registrations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true }, description: String,
  category: { type: String, default: 'Other' }, location: String,
  type: { type: String, enum: ['Lost', 'Found'], required: true },
  status: { type: String, enum: ['Open', 'Claimed'], default: 'Open' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const grievanceSchema = new mongoose.Schema({
  subject: { type: String, required: true }, description: { type: String, required: true },
  category: { type: String, default: 'General' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
export const Event = mongoose.model('Event', eventSchema);
export const Item = mongoose.model('Item', itemSchema);
export const Grievance = mongoose.model('Grievance', grievanceSchema);
