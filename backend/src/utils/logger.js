/**
 * Tiny timestamped logger. Kept dependency-free on purpose; swap with winston
 * or pino in production if structured logging is required.
 */
const ts = () => new Date().toISOString();

export const logger = {
  info: (...args) => console.log(`[${ts()}] [info]`, ...args),
  warn: (...args) => console.warn(`[${ts()}] [warn]`, ...args),
  error: (...args) => console.error(`[${ts()}] [error]`, ...args),
};

export default logger;
