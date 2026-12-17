import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import authRouter from './src/routes/auth.js';
import slotsRouter from './src/routes/slots.js';
import adminRouter from './src/routes/admin.js';
import { seedAdminIfMissing } from './src/services/authService.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'parking-dashboard-backend' });
});

app.use('/api/auth', authRouter);
app.use('/api/slots', slotsRouter);
app.use('/api/admin', adminRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

async function start() {
  try {
    let mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      console.log('Started built-in MongoDB instance');
    }
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
    await seedAdminIfMissing();
    console.log('Admin user ensured');
    app.listen(PORT, () => {
      console.log(`Backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
