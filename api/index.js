// Vercel serverless entry point for the Express API (free Hobby tier).
// The same app also runs locally via backend/server.js. connectDb() is
// fire-and-forget: without MONGODB_URI it logs "Running in seed mode" and
// every route still works from the bundled seed data.
const { connectDb } = require('../backend/store');
connectDb().catch(() => {});

module.exports = require('../backend/app');
