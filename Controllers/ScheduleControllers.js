const ScheduleModel = require("../Models/SchedualModel");
const TeacherScheduleModel = require('../Models/TeacherScheduleModel')
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");



const createSchedule = async (req, res) => {
    try {

        const { schoolId } = req.params;

        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);

        const schedule = new Schedule(req.body);
        await schedule.save();
        res.status(201).json(schedule);
    } catch (err) {
        res.status(400).json({
            message: "Erreur lors de la création de l'emploi du temps.",
            erreur: err.message
        });
    }
};

const getAllSchedules = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const schedules = await Schedule.find();
        res.status(200).json(schedules);
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la récupération des emplois du temps.", erreur: err.message });
    }
};

const getScheduleById = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const schedule = await Schedule.findById(req.params.id);
        if (!schedule) {
            return res.status(404).json({ message: "Emploi du temps non trouvé." });
        }
        res.status(200).json(schedule);
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la récupération de l'emploi du temps.", erreur: err.message });
    }
};
const getScheduleByClassID = async (req, res) => {
    try {
        const { schoolId, code_classe } = req.params;
        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const schedule = await Schedule.findOne({
            code_classe: code_classe
        });
        if (!schedule) {
            return res.status(404).json({ message: "Emploi du temps non trouvé pour cette classe." });
        }
        res.status(200).json(schedule);
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la récupération de l'emploi du temps.", erreur: err.message });
    }
};

const updateSchedule = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const updated = await Schedule.findByIdAndUpdate(req.params.id, req.body);
        if (!updated) {
            return res.status(404).json({ message: "Emploi du temps non trouvé." });
        }
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "Erreur lors de la mise à jour de l'emploi du temps.", erreur: err.message });
    }
};

const deleteSchedule = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const deleted = await Schedule.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: "Emploi du temps non trouvé." });
        }
        res.status(200).json({ message: "Emploi du temps supprimé avec succès." });
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la suppression de l'emploi du temps.", erreur: err.message });
    }
};

// afficher le programme de chaque prof revien à parcourir toutes emplois du temps des classes concerné , et avoir que le module du prof X

const generateTeacherSchedule = async (req, res) => {
    const { teacher, schoolId } = req.params;
    const { classes_ids } = req.body;
    try {


        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const TeacherSchedule = await getTenantModel(schoolId, "TeacherScheduleModel", TeacherScheduleModel);
        if (!classes_ids || !Array.isArray(classes_ids)) {
            return res.status(400).json({ message: "Classes_ids doit être un tableau valide" });
        }
        const schedules = await Schedule.find({ code_classe: { $in: classes_ids } });

        if (!schedules.length) {
            return res.status(404).json({ message: "Aucun emploi du temps trouvé pour ces classes" });
        }
        const teacherSchedule = schedules.map(schedule => ({
            code_classe: schedule.code_classe,
            Sat: schedule.Sat.filter(module => module.teacher === teacher),
            Sun: schedule.Sun.filter(module => module.teacher === teacher),
            Mon: schedule.Mon.filter(module => module.teacher === teacher),
            Tue: schedule.Tue.filter(module => module.teacher === teacher),
            Wed: schedule.Wed.filter(module => module.teacher === teacher),
            Thur: schedule.Thur.filter(module => module.teacher === teacher)
        }));
        const filteredSchedule = teacherSchedule.filter(
            day =>
                day.Sat.length > 0 ||
                day.Sun.length > 0 ||
                day.Mon.length > 0 ||
                day.Tue.length > 0 ||
                day.Wed.length > 0 ||
                day.Thur.length > 0
        );


        if (!filteredSchedule.length) {
            return res.status(404).json({ message: "Aucun cours trouvé pour ce professeur" });
        }
        // ajouter les modules de chaque jour dans un seul array sat[], sun[] , .....
        const planning_prof = filteredSchedule.map((e) => {
            return ({
                teacher: teacher,
                Sat: e.Sat,
                Sun: e.Sun,
                Mon: e.Mon,
                Tue: e.Tue,
                Wed: e.Wed,
                Thur: e.Thur
            })
        })

        const sat_prof = [];
        const sun_prof = [];
        const mon_prof = [];
        const tue_prof = [];
        const wed_prof = [];
        const thur_prof = [];
        filteredSchedule.forEach((e) => {
            if (e.Sat && Array.isArray(e.Sat)) {
                e.Sat.forEach((course) => {
                    sat_prof.push({
                        module: course.module,
                        Hour: course.Hour,
                        _id: course._id,
                        code_classe: e.code_classe,
                        code_module: course.code_module,
                        salle: course.salle,
                    });
                });
            }
        });
        filteredSchedule.forEach((e) => {
            if (e.Sun && Array.isArray(e.Sun)) {
                e.Sun.forEach((course) => {
                    sun_prof.push({
                        module: course.module,
                        Hour: course.Hour,
                        _id: course._id,
                        code_classe: e.code_classe,
                        code_module: course.code_module,
                        salle: course.salle,
                    });
                });
            }
        });
        filteredSchedule.forEach((e) => {
            if (e.Mon && Array.isArray(e.Mon)) {
                e.Mon.forEach((course) => {
                    mon_prof.push({
                        module: course.module,
                        Hour: course.Hour,
                        _id: course._id,
                        code_classe: e.code_classe,
                        code_module: course.code_module,
                        salle: course.salle,
                    });
                });
            }
        });
        filteredSchedule.forEach((e) => {
            if (e.Tue && Array.isArray(e.Tue)) {
                e.Mon.forEach((course) => {
                    tue_prof.push({
                        module: course.module,
                        Hour: course.Hour,
                        _id: course._id,
                        code_classe: e.code_classe,
                        code_module: course.code_module,
                        salle: course.salle,
                    });
                });
            }
        });
        filteredSchedule.forEach((e) => {
            if (e.Wed && Array.isArray(e.Wed)) {
                e.Wed.forEach((course) => {
                    wed_prof.push({
                        module: course.module,
                        Hour: course.Hour,
                        _id: course._id,
                        code_classe: e.code_classe,
                        code_module: course.code_module,
                        salle: course.salle,
                    });
                });
            }
        });
        filteredSchedule.forEach((e) => {
            if (e.Thur && Array.isArray(e.Thur)) {
                e.Wed.forEach((course) => {
                    thur_prof.push({
                        module: course.module,
                        Hour: course.Hour,
                        _id: course._id,
                        code_classe: e.code_classe,
                        code_module: course.code_module,
                        salle: course.salle,
                    });
                });
            }
        });

        console.log('created', {
            teacher: teacher,
            Sat: sat_prof,
            Sun: sun_prof,
            Mon: mon_prof,
            Tue: tue_prof,
            Wed: wed_prof,
            Thur: thur_prof
        });
        const response_create_prof_schedule = await TeacherSchedule.create({

            schoolId: schoolId,
            teacher: teacher,
            Sat: sat_prof,
            Sun: sun_prof,
            Mon: mon_prof,
            Tue: tue_prof,
            Wed: wed_prof,
            Thur: thur_prof
        })
        if (!response_create_prof_schedule) res.status(400).json('la création du planning a échouée')
        res.status(200).json({
            message: "Emploi du temps du professeur crée avec succès",
            data: {
                teacher: teacher,
                Sat: sat_prof,
                Sun: sun_prof,
                Mon: mon_prof,
                Tue: tue_prof,
                Wed: wed_prof,
                Thur: thur_prof
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            error: error.message
        });
    }
};
function timeToMinutes(timeStr) {
    // Ensure the input is a string in HH:MM format
    if (!timeStr || !/^\d{1,2}:\d{2}$/.test(timeStr)) {
        throw new Error('Invalid time format. Use HH:MM (e.g., "8:00")');
    }

    // Split hours and minutes
    const [hours, minutes] = timeStr.split(':').map(Number);

    // Validate hours and minutes
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        throw new Error('Invalid time values. Hours must be 0-23, minutes 0-59');
    }

    // Convert to total minutes
    return hours * 60 + minutes;
}

const getNextlesson = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { code_classe, day, hour } = req.body;

        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel);
        const schedule = await Schedule.findOne({ code_classe: code_classe });

        if (schedule) {
            const planning_day = schedule[day];

            const current_lesson = planning_day.filter((e) => {
                return (timeToMinutes(e.Hour.split('-')[0]) < timeToMinutes(hour) < timeToMinutes(e.Hour.split('-')[1])
                )
            }
            )[1]
            res.status(200).json({ current_lesson })
        }
        res.status(200).json("opération échouée")
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}


module.exports = {
    createSchedule,
    getAllSchedules,
    getScheduleById,
    updateSchedule,
    deleteSchedule,
    //generate scedule is a function that create the teacher schedula from the the schedule class
    generateTeacherSchedule,
    getNextlesson,
    getScheduleByClassID
};
