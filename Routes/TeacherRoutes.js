const express = require("express");
const router = express.Router();
const CoursControllers =require("../Controllers/CoursControllers")
const TeacherControllers = require("../Controllers/TeacherControllers");
const RoleAuthentication = require ('../Middlewares/RoleAuthentication')

const multer = require('multer')
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/users_images/teachers/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });
router.post('/teachers', RoleAuthentication.isAdmin ,TeacherControllers.createTeacher )
router.get('/teachers/:schoolId', RoleAuthentication.isAdmin ,TeacherControllers.getAllTeachers )
router.get("/teachersByemail/:email/:schoolId", TeacherControllers.getTeacherByEmail)
router.get('/teachers/:schoolId/:code_module', RoleAuthentication.isAdmin ,TeacherControllers.getTeacherOfModule )
router.delete('/teachers/:id/:schoolId',TeacherControllers.deleteTeacher)
//cette fonctionnalité est pour un  pour un prof
router.put('/teachers/:id/:schoolId',upload.single("file"),TeacherControllers.updateTeacher)

router.put('/teachers/admin/:id/:schoolId',TeacherControllers.updateTeacherAsAdmin)

router.get('/teacherkpis/:teacherId/:schoolId',RoleAuthentication.isTeacher,TeacherControllers.getTeacherKpis)

router.get('/teachers/profile/:id/:schoolId',TeacherControllers.getTeacherById )
router.get('/teachers/cours/:schoolId/:teacher',CoursControllers.AfficherLesCoursPlanifierProf)

router.post('/teachers/curentcours/:schoolId',CoursControllers.getCurrentCoursProf)

router.post('/teachers/startnewdiscussionprod/:schoolId',TeacherControllers.startDiscussionTeacher)

module.exports= router;