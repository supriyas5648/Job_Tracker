import { google } from 'googleapis';

/**
 * Scopes requested from the user.
 * - openid / userinfo.*  -> identity (name, email) for login
 * - gmail.readonly       -> read-only access to scan the inbox
 */
export const GOOGLE_SCOPES = [
  'openid',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/gmail.readonly',
];

/**
 * Creates a fresh OAuth2 client. A new client is created per request/operation
 * so credentials (tokens) never leak between users.
 */
export const createOAuthClient = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

/**
 * Returns an OAuth2 client pre-loaded with a user's refresh token.
 * The googleapis library transparently uses the refresh token to mint
 * short-lived access tokens as needed.
 */
export const getAuthedClient = (refreshToken) => {
  const client = createOAuthClient();
  client.setCredentials({ refresh_token: refreshToken });
  return client;
};

export default createOAuthClient;
