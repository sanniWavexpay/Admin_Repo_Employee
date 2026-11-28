const mongoose = require('mongoose');

let retryTimer = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worksync_hrms';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected Successfully: ${conn.connection.host}/${conn.connection.name}`);
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  } catch (error) {
    console.error(`\n❌ [MongoDB] Connection Failed: ${error.message}`);
    
    if (error.message.includes('SSL alert number 80') || error.message.includes('ServerSelectionError') || error.message.includes('tlsv1 alert')) {
      console.error(`--------------------------------------------------------------------------------`);
      console.error(`⚠️  [MongoDB Atlas Network Access Required]`);
      console.error(`MongoDB Atlas firewall has blocked the incoming connection.`);
      console.error(`Quick Fix (takes 1 minute):`);
      console.error(`1. Go to https://cloud.mongodb.com -> Select your project`);
      console.error(`2. In the left menu, click 'Network Access' (under Security)`);
      console.error(`3. Click 'Add IP Address' -> Select 'Allow Access from Anywhere' (0.0.0.0/0)`);
      console.error(`   or click 'Add Current IP Address'`);
      console.error(`4. Click 'Confirm'. Once active, the server will auto-connect!`);
      console.error(`--------------------------------------------------------------------------------\n`);
    } else {
      console.log('[MongoDB Tip] Ensure MongoDB service is running locally on port 27017 or verify Atlas credentials in backend/.env');
    }

    // Auto-retry connection every 10 seconds so server connects automatically once IP is whitelisted
    if (!retryTimer) {
      retryTimer = setTimeout(() => {
        retryTimer = null;
        console.log('[MongoDB] Retrying database connection...');
        connectDB();
      }, 10000);
    }
  }
};

module.exports = connectDB;

