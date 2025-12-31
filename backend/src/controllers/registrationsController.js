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
