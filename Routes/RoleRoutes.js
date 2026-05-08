const express=require('express')
const router = express.Router();
const RoleAuthentication = require('../Middlewares/RoleAuthentication')
const RoleControllers = require("../Controllers/RoleControllers");



router.post("/roles/:schoolId",RoleControllers.createRoleToAll);
router.post("/roles/:schoolId/:id",RoleControllers.createdRoleForuser);
router.delete("/roles/:schoolId",RoleControllers.deleteAll);
router.get("/roles/:schoolId",RoleControllers.getRoles);
router.get("/rolesByemail/:email/:schoolId",RoleControllers.getRolesByemail);
router.get("/rolesByRole/:role/:schoolId",RoleControllers.getRolesByRole);
router.delete("/roles/:schoolId/:id",RoleControllers.DeleteRoleById);

module.exports = router;