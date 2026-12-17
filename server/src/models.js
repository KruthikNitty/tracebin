import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });

export const User = model('User', new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
}));

export const Project = model('Project', new Schema({
  owner: ref('User'),
  name: { type: String, required: true },
  keyHash: { type: String, required: true, unique: true },
}, { timestamps: true }));

const issueSchema = new Schema({
  project: ref('Project'),
  fingerprint: { type: String, required: true },
  name: String,
  message: String,
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  count: { type: Number, default: 0 },
  lastSeen: Date,
  events: [{ _id: false, message: String, stack: String, at: Date }],
}, { timestamps: true });
// One issue per distinct error in a project, even under concurrent requests.
issueSchema.index({ project: 1, fingerprint: 1 }, { unique: true });

export const Issue = model('Issue', issueSchema);
