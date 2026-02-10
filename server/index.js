import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { postLoad, getLoadsList, getLoadById } from './routes/loads.js';
import { getDriverLoad, postDriverEvent } from './routes/driver.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.post('/api/loads', postLoad);
app.get('/api/loads', getLoadsList);
app.get('/api/loads/:id', getLoadById);
app.get('/api/driver/load', getDriverLoad);
app.post('/api/driver/event', postDriverEvent);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    console.warn('Set JWT_SECRET in .env (min 32 chars) for production.');
  }
});
