const mongoose = require('mongoose');
async function testMongoConnection() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/test', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');
    await mongoose.connection.close();
  } catch (error) {
    console.error('MongoDB Connection Error:', error.message);
  }
}
testMongoConnection();