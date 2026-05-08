const express = require("express");
const router = express.Router();
const evaluationControllers = require("../Controllers/EvaluationControllers");
const RoleAuthentication = require ('../Middlewares/RoleAuthentication')

router.post("/evaluations/:id", evaluationControllers.createTranscript);
router.get("/evaluationsgetall/:schoolId", evaluationControllers.getAllEvaluations);
router.post("/evaluationsbyClasse/:schoolId", evaluationControllers.getEvaluationByClasse);
//l'accès au buletin concerne tout les roles
router.get("/evaluations/:id/:schoolId",RoleAuthentication.isValidUser, evaluationControllers.getEvaluationById);

// en génèral c'est le prof qui s'en charge des notes cela varie d'un établissement à un autre
router.put("/evaluations/:id/:schoolId",RoleAuthentication.isValidUser, evaluationControllers.updateEvaluation);

router.delete("/evaluations/:id/:schoolId", evaluationControllers.deleteEvaluation);
router.delete("/evaluations/deletbyid/:id/:schoolId", evaluationControllers.deleteEvaluationByID);
router.get("/evaluations/calculate/:id/:schoolId", evaluationControllers.calculateAverage);

//dans le design cette fonctionnalité est Ajouter des notes
router.post('/evaluations_create', evaluationControllers.addModuleEvaluationForClass)
router.post('/devoirs-rendu-classe/:schoolId/:code_classe', evaluationControllers.CalculerLenombreDevoirsRenduParClasse)
//Afficher la liste de notes de toute la classe par module
router.post('/liste_notes', evaluationControllers.getNotesListePerClass)


//Aficher les notes d'evaluation d'un élève par module 
router.post('/eleves_notes/:code_eleve',RoleAuthentication.isTeacher, evaluationControllers.AfficherEvaluatioModuleParEleve)

router.post('/modifier_notes/:code_eleve', evaluationControllers.ModifierStudentNote)
router.delete('/delete_module_evaluation', evaluationControllers.EnleverUneEvalautionClasse)





//cette fonction sera utilisé par le parent et l'éleve et l'admin pour visualiser le bulletin
router.get('/bulletin_eleve/:id/:schoolId' , evaluationControllers.getBulletinByEleveID)

router.post('/stats_notes',evaluationControllers.getStudentMarksStats)

router.get('/notes_enfant/:id/:schoolId',evaluationControllers.getNotesEnfant)
router.get('/notes_recentes/:id/:schoolId',evaluationControllers.getRecentNotesEnfant)

//des fonctionnalitées Admin 

router.get('/moyenne_classse/:schoolId',evaluationControllers.calculateClassGeneralAverage)
router.get('/moyenne_module/:schoolId/:trimestre',evaluationControllers.calculateModuleAverage)
router.get('/moyenne_niveau/:schoolId',evaluationControllers.calculateNiveauGeneralAverage)

router.get('/moyenne_endessous/:schoolId',evaluationControllers.countStudentUnderlevel)
router.get('/succes_rate/:schoolId/:trimestre',evaluationControllers.CountSuccesRate)
router.get('/succes_rate_classe/:schoolId/:code_classe', evaluationControllers.CountSuccesRateClasse)
router.get('/top_meilleur_eleves/:schoolId',evaluationControllers.Top10Student)
router.get('/derniers_eleves/:schoolId',evaluationControllers.WorstStudent)
module.exports = router;

// {
//   "modules": [
//     {
//       "module_name": "Algèbre",
//       "module_code": "ALTH01",
//       "evaluations": {
//         "Devoir Surveillé": 0
//       },
//       "coefficient": 2,
//       "teacher_name": "Sami zer",
//       "moyenne_module": 0
//     }
//   ],
//   "code_classe": "CL101",
//   "_id": "ObjectId(1234567890)"
// }