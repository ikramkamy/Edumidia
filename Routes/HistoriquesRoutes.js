const express = require("express");
const router = express.Router();
const HistoriqueControllers = require("../Controllers/HistoriqueContrellers");
const RoleAuthentication = require ('../Middlewares/RoleAuthentication')


router.get('/historiques/:schoolId', RoleAuthentication.isAdmin,HistoriqueControllers.getAlleHistorique)
router.get('/logs/:schoolId',HistoriqueControllers.getAlleHistoriqueLogs)
router.get('/activities/:schoolId',HistoriqueControllers.getAllActivities)
router.get('/kpi_historique/:schoolId',HistoriqueControllers.getKPIHistoriques)




module.exports= router;