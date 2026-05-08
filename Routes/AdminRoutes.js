const express=require('express');
const router=express.Router();
const AdminControllers = require("../Controllers/AdminControllers");
const authentication = require ('../Middlewares/UserAuthentication');
const RoleAuthentication = require('../Middlewares/RoleAuthentication');
const CoursControllers=require('../Controllers/CoursControllers');

const ModulesControllers = require("../Controllers/ModulesControllers")


router.get("/admins/:schoolId", AdminControllers.getAllAdmins)
router.get("/admins/actif_accounts/:schoolId", AdminControllers.getActifAccounts)



router.post("/login", authentication.loginUser)
router.post("/logout", authentication.logoutUser)
router.post("/reset", authentication.Resetpassword)
router.post("/requirenewpasswor", authentication.DemanderNouveauPassWordAdmin)
router.post("/requirenewpassworall", authentication.DemanderNouveauPassWordAll)



//gestion des demandes d'inscriptions
router.post("/demandesinscription/:schoolId",RoleAuthentication.isAdmin,AdminControllers.getdemandesInscriptions)
router.put("/confirmeinscription/:id",RoleAuthentication.isAdmin,AdminControllers.validateInscription)
router.put("/confirmeparentaccount/:id",RoleAuthentication.isAdmin,AdminControllers.validateParentAccount)


router.get('/admins/kpi/presence-rate/:schoolId' , AdminControllers.PresenceRate)
router.get('/admins/kpi/presence-rate/:id/:code_eleve' , AdminControllers.PresenceRateStudent)
router.get('/admins/kpi/presence-rate-classe/:schoolId/:code_classe' , AdminControllers.PresenceRateClasse)
router.get('/admins/kpi/absence-non-justifie/:schoolId' , AdminControllers.GetToatalAbscenceKPI)
router.get('/admins/kpi/retard/:schoolId' , AdminControllers.GetToatalRetardKPI)
router.get('/admins/kpi/incidents/:id' , AdminControllers.getAllIncidents)


//dashboard graphs 
router.get('/admins/graphs/presence-rate/:id' , AdminControllers.TauxPresenceParClasse)
router.get('/admins/graphs/doughnut/:id', AdminControllers.doughnutGraph)


//page fiche élève
 router.post('/admins/modifierabsence/:cours_id/:code_eleve/:schoolId' , AdminControllers.ModifierUneAbsenceParCoursIdEleve)
 router.get('/admins/kpi/presence-rate/:id/:code_eleve' , AdminControllers.PresenceRate)
router.delete('/admins/students/:id/:schoolId' , AdminControllers.deleteStudentByID)
router.post('/admins-editestudent/:schoolId/:code_classe/:id',AdminControllers.updateStudent)
 




 // les fonctionnalité super admin : 
router.post("/admins/add", AdminControllers.addAdmin)
router.post("/admins/delete", AdminControllers.deleteAdmin)
router.put("/admins",RoleAuthentication.isSuperAdmin,  AdminControllers.updateAdmin)


//fonctions admin pour les parents
router.get("/admins/parents/permission/:schoolId",RoleAuthentication.isAdmin,  AdminControllers.getPermissionParent)
router.get("/admins/students/permission/:schoolId",RoleAuthentication.isAdmin,  AdminControllers.getPermissionStudents)
router.get("/admins/profs/permission/:schoolId",RoleAuthentication.isAdmin,  AdminControllers.getPermissionProf)
router.post("/admins/profs/permission",RoleAuthentication.isAdmin,  AdminControllers.EditPermissionProf)

router.get("/admins/admin/permission/:schoolId",RoleAuthentication.isAdmin,  AdminControllers.getPermissionAdmin)
router.post("/admins/admin/permission",RoleAuthentication.isAdmin,  AdminControllers.EditPermissionAdmin)

router.post("/admins/admin/cours/:schoolId",RoleAuthentication.isAdmin,  CoursControllers.createCourses)


router.get("/admins/kpiusers/:schoolId",RoleAuthentication.isAdmin,  AdminControllers.getKPITotalUSers)

router.post("/admins/modules/:schoolId",RoleAuthentication.isAdmin,  ModulesControllers.createModule)
router.get("/admins/modules/:schoolId",RoleAuthentication.isAdmin,  ModulesControllers.getAllModules)
router.put("/admins/modules/:schoolId/:id",RoleAuthentication.isAdmin,  ModulesControllers.updateModule)
router.get("/admins/modules/:schoolId/:id",RoleAuthentication.isAdmin,  ModulesControllers.getModuleById)
router.delete("/admins/modules/:schoolId/:id",RoleAuthentication.isAdmin,  ModulesControllers.deleteModule)


//fonction liée à la création des modules 
router.post("/alerts", AdminControllers.createAlerts)
router.get("/alerts", AdminControllers.getallalerts)





//modification des permission 
router.post("/ajouter-permission", AdminControllers.AjouterPermissions)
router.post("/modifie-permission/:id", AdminControllers.updatePermission)


router.delete("/permission/supprimer", AdminControllers.deletePermissionsByRole)
//Email testing 
router.post("/sendemail", AdminControllers.SendEmail)


//Dashboard ADmin 
router.get("/dashboard/kpi/:schoolId", AdminControllers.getKPIDashboard)


module.exports = router;