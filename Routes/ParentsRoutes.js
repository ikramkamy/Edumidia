const express=require('express')
const router = express.Router();
const ParentControllers = require("../Controllers/ParentControllers");
const RoleAuthentication = require('../Middlewares/RoleAuthentication')
//la demande d'inscription est une fonctionnalité ouverte au grand publique.

router.post("/inscription",ParentControllers.Demande_inscription);
router.get("/parents/:schoolId",RoleAuthentication.isAdmin, ParentControllers.getParentByEmail)
router.get("/parents/profile/:id/:schoolId", ParentControllers.AfficherParentProfile)

router.post("/parentsgetbystudent/:schoolId",RoleAuthentication.isAdmin, ParentControllers.getParentByStudentID)
router.get("/parents/all/:schoolId",RoleAuthentication.isAdmin, ParentControllers.getAllParents)
router.get("/parents/notifications/:id/:enfant_id/:classe_id/:schoolId" , ParentControllers.afficherMesNotification)
router.delete("/parents/:id",RoleAuthentication.isAdmin, ParentControllers.deleteParentByID)

router.put("/parents/:id",ParentControllers.updateParentByID);
router.put("/admins/parents/:id",ParentControllers.updateParent);
router.post("/parents/startnewdiscussion/:schoolId",ParentControllers.startDiscussionParent);

module.exports = router;