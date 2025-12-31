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
