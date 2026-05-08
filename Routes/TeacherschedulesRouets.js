const express= require('express')
const TeacherScheduleControllers=require('../Controllers/TeacherSchduleControllers')
const router = express.Router()


router.get('/teacherschedules/:id/:schoolId',TeacherScheduleControllers.getTeacherScedule)
// les autres fonctionnalités delete, update, s'effectue sur le planning classer et l'admin doit regénèer le planning prof




module.exports=router;