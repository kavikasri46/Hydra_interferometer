import mongoose from 'mongoose';

let cachedPromise = null;

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(uri) {
  if (!uri) {
    if (!cachedPromise) {
      console.warn('MONGODB_URI not set; running in offline-capable mode.');
      cachedPromise = Promise.resolve(false);
    }
    return false;
  }

  if (isDatabaseConnected()) {
    return true;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 5000 })
      .then(() => {
        console.log('Connected to MongoDB Atlas');
        return true;
      })
      .catch((err) => {
        console.error('MongoDB connection error:', err.message);
        cachedPromise = null;
        return false;
      });
  }

  return cachedPromise;
}
