const express = require("express");
const router = express.Router();
const IncidentControllers = require("../Controllers/IncidentControllers");
const RoleAuthentication = require ('../Middlewares/RoleAuthentication')

router.post('/incidents/:schoolId', RoleAuthentication.isTeacher,IncidentControllers.createIncident)
router.get('/incidents/:classe_id/:schoolId', RoleAuthentication.isTeacher,IncidentControllers.getAllIncidentsByClasseId)


router.get('/incidentskpis/:id/:schoolId',IncidentControllers.AfficherKPIIncident)


//parent prévilige
router.get('/incidents/eleve_incident/:eleve_id/:schoolId',IncidentControllers.getAllIncidentsByEleveId)
router.put('/incidents/:id/:schoolId',IncidentControllers.updateIncident)
router.delete('/incidents/:id/:schoolId',IncidentControllers.deleteIncident)

router.get('/incidentstotal/:schoolId',IncidentControllers.TotalIncident)




module.exports= router;