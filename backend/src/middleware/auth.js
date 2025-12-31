import { auth, db } from "../config/firebase.js";

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split("Bearer ")[1];
    if (!token) return res.status(401).json({ error: "No token provided" });

    // Step 1: Verify Firebase token
    const decodedToken = await auth.verifyIdToken(token);

    // Step 2: ✅ Fetch user document from Firestore
    const userDoc = await db.collection("users").doc(decodedToken.uid).get();

    if (!userDoc.exists) {
      return res.status(403).json({ error: "User not found" });
    }

    const userData = userDoc.data();

    // Step 3: ✅ Add complete user info including role
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      role: userData.role, // ✅ NOW WE HAVE THE ROLE!
      name: userData.name,
      teamName: userData.teamName,
    };

    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ error: "Invalid token" });
  }
};

export const requireRole = (roles) => (req, res, next) => {
  // ✅ Better validation
  if (!req.user || !req.user.role) {
    return res.status(403).json({ error: "No role found" });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      error: "Forbidden",
      message: `Required role: ${roles.join(" or ")}, your role: ${
        req.user.role
      }`,
    });
  }

  next();
};
