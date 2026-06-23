import { google } from 'googleapis';
import { createOAuthClient } from '../config/google.js';
import { signToken } from '../middleware/auth.js';
import { encrypt } from '../utils/crypto.js';
import User from '../models/User.js';

/**
 * Serialises a user for client responses (never leaks the refresh token).
 */
const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  gmailConnected: user.gmailConnected,
  scanTime: user.scanTime,
  lastScanAt: user.lastScanAt,
});

/**
 * POST /api/auth/google
 * Body: { code }  -> the one-time authorization code from the Google
 * auth-code (PKCE) flow on the frontend.
 *
 * Exchanges the code for tokens, reads the Google profile, upserts the user,
 * stores the (encrypted) Gmail refresh token, and returns an app JWT.
 */
export const googleAuth = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Authorization code is required.' });
    }

    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Fetch the user's Google profile.
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data: profile } = await oauth2.userinfo.get();

    if (!profile.email) {
      return res.status(400).json({ message: 'Could not read Google profile.' });
    }

    // Build the update. A refresh token is only returned on the first consent
    // (or when prompt=consent / access_type=offline forces it), so we only
    // overwrite it when present to avoid wiping an existing one.
    const update = {
      name: profile.name || profile.email,
      email: profile.email.toLowerCase(),
      googleId: profile.id,
    };
    if (tokens.refresh_token) {
      update.refreshToken = encrypt(tokens.refresh_token);
      update.gmailConnected = true;
    }

    const user = await User.findOneAndUpdate(
      { googleId: profile.id },
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const token = signToken(user._id);
    res.json({ token, user: toPublicUser(user) });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me  (protected)
 * Returns the currently authenticated user.
 */
export const getMe = async (req, res) => {
  res.json({ user: toPublicUser(req.user) });
};

/**
 * PATCH /api/auth/me  (protected)
 * Body: { scanTime }  -> update the user's daily scan time ("HH:mm").
 */
export const updateMe = async (req, res, next) => {
  try {
    const { scanTime } = req.body;
    if (scanTime !== undefined) {
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(scanTime)) {
        return res
          .status(400)
          .json({ message: 'scanTime must be in HH:mm (24h) format.' });
      }
      req.user.scanTime = scanTime;
    }
    await req.user.save();
    res.json({ user: toPublicUser(req.user) });
  } catch (error) {
    next(error);
  }
};
