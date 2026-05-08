const express=require('express');
const router=express.Router();
const InstitutionControllers = require("../Controllers/InstitutionControllers");

// router.get("/institutions/:schoolId", InstitutionControllers.getAllInstitutions)
router.get("/institutions/:id/:schoolId", InstitutionControllers.getInstitutionById)
router.get("/institutions/:schoolId", InstitutionControllers.getInstitutionBySChoolId)
router.post("/institutions/:schoolId", InstitutionControllers.createInstitution)
router.delete("/institutions/:id/:schoolId", InstitutionControllers.deleteInstitution)
router.put("/institutions/:id/:schoolId", InstitutionControllers.updateInstitution)


module.exports = router;