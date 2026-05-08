const express=require('express')
const router = express.Router();
const DevoirContrellers = require('../Controllers/DevoirsControllers');
const RoleAuthentication = require('../Middlewares/RoleAuthentication');
const multer = require('multer')
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/devoirs/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

router.post('/devoirs', RoleAuthentication.isTeacher,upload.single("file"),DevoirContrellers.addHomeWork) ;
router.post('/devoirs-get' ,RoleAuthentication.isTeacher, DevoirContrellers.getHomeWork)

router.get('/devoirs/get-all/:schoolId' ,RoleAuthentication.isTeacher, DevoirContrellers.getAllhomeWork)


router.get('/devoirs/:id/:schoolId' ,RoleAuthentication.isTeacher, DevoirContrellers.getHomeWorkByID)
router.get('/devoirs/teacher/:id/:schoolId', RoleAuthentication.isTeacher, DevoirContrellers.getHomeWorkByTeacherID)

// les élèves d'une classe peuvent ausssi utiliser cette fonction
router.get('/devoirs/classe/:id/:schoolId',DevoirContrellers.getHomeWorkByClasseID)

router.put('/devoirs/:id/:schoolId',RoleAuthentication.isTeacher,DevoirContrellers.updateDevoir )
router.delete('/devoirs/:id/:schoolId', DevoirContrellers.deleteDevoir)

router.get('/devoirs/todo/:classe_id/:schoolId',DevoirContrellers.getToDoHomeWork)



module.exports = router;