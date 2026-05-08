const express=require('express');
const router=express.Router();
const scheduleControllers = require('../Controllers/ScheduleControllers')

router.get("/schedules/:schoolId", scheduleControllers.getAllSchedules)
router.get("/schedules/:id/:schoolId", scheduleControllers.getScheduleById)
router.get("/schedules-byclasse/:code_classe/:schoolId", scheduleControllers.getScheduleByClassID)
//une fonctionnalité admine
router.post("/schedules/teacher/:teacher/:schoolId", scheduleControllers.generateTeacherSchedule)
router.post("/schedules/:schoolId", scheduleControllers.createSchedule)
router.put("/schedules/:id/:schoolId", scheduleControllers.updateSchedule)
router.delete("/schedules/:id/:schoolId", scheduleControllers.deleteSchedule)

router.post('/next_lesson/:schoolId',scheduleControllers.getNextlesson)



module.exports = router;