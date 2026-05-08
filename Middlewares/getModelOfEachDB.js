// utils/getTenantModel.js
const { getTenantDb } = require("../config/db");

const getTenantModel = async (schoolId, modelName, schema) => {
  const tenantDb = await getTenantDb(schoolId);

  // Avoid re-registering the same model on this connection
  if (tenantDb.models[modelName]) {
    return tenantDb.models[modelName];
  }

  return tenantDb.model(modelName, schema);
};

module.exports = { getTenantModel };
