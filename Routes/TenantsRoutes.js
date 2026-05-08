const express = require("express");
const router = express.Router();
const TenantsControllersjsjs = require('../Controllers/TenantsControllers')
const RoleAuthentication = require('../Middlewares/RoleAuthentication')



router.get('/tenants', TenantsControllersjsjs.getAllTanants)
router.post('/tenants', TenantsControllersjsjs.createTanant)
router.delete('/tenants/:id', TenantsControllersjsjs.deleteTanant)

module.exports=router