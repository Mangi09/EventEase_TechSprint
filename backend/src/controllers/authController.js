import { db } from '../config/firebase.js';

export const getMe = async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    res.json({ user: userDoc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
