const express= require('express')
const router = express.Router();
const StudentControllers=require('../Controllers/StudentControllers')
const RoleAuthentication = require ('../Middlewares/RoleAuthentication')
const CoursControllers =require ("../Controllers/CoursControllers")
const multer = require('multer')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/users_images");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

//cette fonctionnalité peut concerner tout personnel administratif
//affichage de la liste des élèves par classes
router.post('/students-classe/:schoolId' , StudentControllers.getStudentsByClasseCode)

router.get('/students/:schoolId' , StudentControllers.getAllStudents)

router.get('/studentsbyId/:schoolId/:id' , StudentControllers.getstudentByIDForAdmin)


router.get('/students/notifications/:schoolId/:code_eleve/:classe_id' , StudentControllers.afficherMesNotificationStudent)
router.get('/students/:schoolId/:code_classe/:id', StudentControllers.getStudentById)
router.get('/students-moyenne/:id/:schoolId', StudentControllers.afficherMoyenneGeneral)


router.post('/students/:schoolId/:code_classe/:id',upload.single("file"), StudentControllers.updateStudent)


//cette focntionnalité est uniquement pour l'admin

router.post('/students-addnew',StudentControllers.AddNewStudentParent)
router.delete('/students/:id' , StudentControllers.DeleteStudentById)

router.get('/eleves/cours/:schoolId/:codeClasse',CoursControllers.AfficherLesCoursPlanifierStudent)



router.get('/eleves/rang/:id/:schoolId/:code_classe',StudentControllers.getStudentRankInClasse)



router.post('/students/startnewconversation/:schoolId',StudentControllers.startDiscussion)

module.exports=router;
