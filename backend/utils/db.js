const mongoose = require('mongoose');

async function connectDB() {
  let uri = process.env.MONGO_URI;

  // Use in-memory MongoDB for local dev when no Atlas URI is set
  if (!uri || uri.startsWith('mongodb://127.0.0.1')) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
    console.log('Using in-memory MongoDB (dev mode)');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;
