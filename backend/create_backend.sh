#!/bin/bash

# Firebase config
mkdir -p src/config
cat > src/config/firebase.js << 'EOF'
import admin from 'firebase-admin';

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export const db = admin.firestore();
export const auth = admin.auth();
export default admin;
EOF

# Gemini config
cat > src/config/gemini.js << 'EOF'
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
EOF

# Auth middleware
mkdir -p src/middleware
cat > src/middleware/auth.js << 'EOF'
import { auth } from '../config/firebase.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};
EOF

# Controllers
mkdir -p src/controllers
cat > src/controllers/authController.js << 'EOF'
import { db } from '../config/firebase.js';

export const getMe = async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    res.json({ user: userDoc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
EOF

cat > src/controllers/eventsController.js << 'EOF'
import { db } from '../config/firebase.js';
import { model } from '../config/gemini.js';

export const getAllEvents = async (req, res) => {
  try {
    const eventsRef = db.collection('events');
    const snapshot = await eventsRef.orderBy('startDate', 'desc').limit(50).get();
    const events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ events });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getEventById = async (req, res) => {
  try {
    const doc = await db.collection('events').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Event not found' });
    res.json({ event: { id: doc.id, ...doc.data() } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const eventData = { ...req.body, createdAt: new Date(), organizerId: req.user.uid };
    const docRef = await db.collection('events').add(eventData);
    res.status(201).json({ id: docRef.id, message: 'Event created' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const suggestTimeSlots = async (req, res) => {
  try {
    const { venue, duration, preferredDates } = req.body;
    const eventsSnapshot = await db.collection('events').where('venue', '==', venue).get();
    const existingEvents = eventsSnapshot.docs.map(doc => doc.data());
    
    const prompt = `Suggest 3-5 optimal time slots for an event. Venue: ${venue}, Duration: ${duration}hrs, Preferred dates: ${preferredDates}. Existing events: ${JSON.stringify(existingEvents)}. Provide suggestions that avoid conflicts.`;
    
    const result = await model.generateContent(prompt);
    const suggestions = result.response.text();
    
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
EOF

cat > src/controllers/registrationsController.js << 'EOF'
import { db } from '../config/firebase.js';

export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.body;
    const registration = {
      eventId,
      userId: req.user.uid,
      registeredAt: new Date(),
      status: 'confirmed'
    };
    const docRef = await db.collection('registrations').add(registration);
    res.status(201).json({ id: docRef.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
EOF

# Routes
mkdir -p src/routes
cat > src/routes/authRoutes.js << 'EOF'
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getMe } from '../controllers/authController.js';

const router = express.Router();
router.get('/me', authenticate, getMe);
export default router;
EOF

cat > src/routes/eventRoutes.js << 'EOF'
import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getAllEvents, getEventById, createEvent, suggestTimeSlots } from '../controllers/eventsController.js';

const router = express.Router();
router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.post('/', authenticate, requireRole(['coordinator']), createEvent);
router.post('/suggest-slots', authenticate, requireRole(['coordinator']), suggestTimeSlots);
export default router;
EOF

cat > src/routes/registrationRoutes.js << 'EOF'
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { registerForEvent } from '../controllers/registrationsController.js';

const router = express.Router();
router.post('/', authenticate, registerForEvent);
export default router;
EOF

# Main server
cat > src/server.js << 'EOF'
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);

app.get('/health', (req, res) => res.json({ status: 'OK' }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
EOF

echo "Backend created successfully!"
