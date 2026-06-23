import mongoose from 'mongoose';

/**
 * A registered user. Identity comes from Google OAuth.
 * `refreshToken` is the (encrypted) Gmail refresh token used by the scanner.
 * `scanTime` is stored as "HH:mm" (24h) representing the user's chosen daily
 * scan time. `lastScanAt` lets the scanner only fetch new mail.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    googleId: { type: String, required: true, unique: true, index: true },

    // Encrypted Gmail refresh token. Never returned to the client.
    refreshToken: { type: String, default: null, select: false },

    // True once a Gmail refresh token has been stored.
    gmailConnected: { type: Boolean, default: false },

    // Daily scan time in "HH:mm" 24-hour format (server local time).
    scanTime: {
      type: String,
      default: '20:00',
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'scanTime must be in HH:mm format'],
    },

    // Timestamp of the last successful scan; used to fetch only newer email.
    lastScanAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
