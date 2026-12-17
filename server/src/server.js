import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const { MONGO_URI, JWT_SECRET, PORT = 4000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');

await mongoose.connect(MONGO_URI);
createApp().listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
