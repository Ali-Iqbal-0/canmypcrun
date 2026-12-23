require('dotenv').config();
const app = require('./app');
const { connectDb, getDbMode } = require('./store');

const PORT = process.env.PORT || 5000;

connectDb().then(() => {
  app.listen(PORT, () => {
    console.log(`CanMyPCRun backend listening on port ${PORT} (${getDbMode()} mode)`);
  });
});
