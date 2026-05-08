const express = require("express");
const router = express.Router();
const AlertControllers = require('../Controllers/AlertsControllers')
const RoleAuthentication = require('../Middlewares/RoleAuthentication')


//ça représente aussi le KPI de nombre de Alerts pour chaque prof
// router.post('/alerts', AlertControllers.createAlert)
router.post('/alertsbyid/:schoolId/:id', AlertControllers.getAlertById)
// router.post('/alertsgettall' , AlertControllers.getAlerts)
router.get('/alertsstudent/:schoolId/:code_eleve' , AlertControllers.getAlertByStudent)
router.post('/alertsupdate/:id/:schoolId' , AlertControllers.updateAlert)
router.delete('/alerts/:id/:schoolId' , AlertControllers.updateAlert)
module.exports=router;