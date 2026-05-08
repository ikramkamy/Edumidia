// const mongoose = require("mongoose");
// const env = require("dotenv");
// env.config();
// const connectDB = async () => {
//     console.log("Attempting to connect to MongoDB...");   
//     try {
//         await  mongoose.connect("mongodb://127.0.0.1:27017/edumidia");
//         console.log("✅ MongoDB Connected Successfully");
//     } catch (err) {
//         console.error("❌ MongoDB Connection Error:", err.message);
//         process.exit(1);
//     }
// };

// module.exports = connectDB;

const mongoose = require("mongoose");
const env = require("dotenv");
env.config();

const configDbName = "edumidia"; // Central config database
const baseUri = "mongodb://127.0.0.1:27017"; // Local MongoDB URI

// Cache for Mongoose connections to avoid reconnecting
const dbConnections = {};

// Connect to the config database (edumidia)
async function connectToConfigDb() {
  if (!mongoose.connection.db || mongoose.connection.db.databaseName !== configDbName) {
    await mongoose.connect("mongodb://127.0.0.1:27017/edumidia", {
      //useNewUrlParser: true,
      //useUnifiedTopology: true,
    });
    console.log("✅ Connected to config database (edumidia)");
  }
  return mongoose.connection.db;
}

// Function to get tenant-specific database
async function getTenantDb(schoolId) {
  // Check cache first
  if (dbConnections[schoolId]) {
    console.log(`✅ Using cached connection for ${schoolId}`);
    return dbConnections[schoolId];
  }

  // Connect to config DB to get tenant info
  const configDb = await connectToConfigDb();
  const tenant = await configDb.collection("tenants").findOne({ schoolId });

  if (!tenant) {
    throw new Error(`Tenant not found for schoolId: ${schoolId}`);
  }

  // Create new connection for tenant database
  const tenantDb = await mongoose.createConnection(`${baseUri}/${tenant.dbName}`, {
    // useNewUrlParser: true,
    // useUnifiedTopology: true,
  });

  // Cache the connection
  dbConnections[schoolId] = tenantDb;
  console.log(`✅ Connected to tenant database: ${tenant.dbName}`);
  return tenantDb;
}

// Export both config DB connection and tenant DB getter
module.exports = { connectToConfigDb, getTenantDb };