const CoursModel = require("../Models/CoursPlanning");
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const ScheduleModel = require('../Models/SchedualModel');

const createCourses = async (req, res) => {
    try {
        const {
            schoolId,
            codeClasse,
            // schedule_id,
            date_start,
            date_end,
        } = req.body;

        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)
        const Schedule = await getTenantModel(schoolId, "ScheduleModel", ScheduleModel)

        const schedule = await Schedule.findOne({
            schoolId: schoolId,
            code_classe: codeClasse,
            // _id: schedule_id
        });
        if (!schedule) {
            res.status(404).json({ message: "schedule non trouvé" })
        }


        const startDate = new Date(date_start);
        const endDate = new Date(date_end);
        const courses = [];


        const dayMap = {
            0: "Sun",
            1: "Mon",
            2: "Tue",
            3: "Wed",
            4: "Thur",

        };


        const dayNames = {
            0: "Sunday",
            1: "Monday",
            2: "Tuesday",
            3: "Wednesday",
            4: "Thursday",

        };

        let currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const dayOfWeek = currentDate.getDay();
            const dayKey = dayMap[dayOfWeek];


            if (dayKey && schedule[dayKey]) {

                const dailyCourses = schedule[dayKey].map(slot => ({
                    schoolId: schedule.schoolId,
                    schedule_id: schedule._id,
                    code_classe: schedule.code_classe,
                    module: slot.module,
                    code_module: slot.code_module,
                    teacher: slot.teacher,
                    Hour: slot.Hour,
                    jour: dayNames[dayOfWeek],
                    date: new Date(currentDate),
                    status: 1,
                }));

                courses.push(...dailyCourses);
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        if (courses.length > 0) {

            //générer une liste vides des appels pour faire le tracking en cas ou un prof oublie l appel d une séance   
            await Cours.insertMany(courses);
            res.status(201).json({ courses })
            return { message: `cours générer avec succèss ${courses.length} pour ${codeClasse}` };

        } else {
            res.status(404).json({ message: "aucun cours génèré" })
            return { message: "aucun cours génèré" };
        }
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
};
function calculateDuration(hourString) {
    const [start, end] = hourString.split('-');
    const [startHours, startMinutes] = start.split(':').map(Number);
    const [endHours, endMinutes] = end.split(':').map(Number);

    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;

    return (endTotalMinutes - startTotalMinutes) / 60;
}
const AfficherLesCoursPlanifierClasse = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)

        const response = await Cours.find({
            // schoolId:req.params.schoolId,
            code_classe: req.params.code_classe,
            // code_module:req.params.code_module
        })





        res.status(200).json(response)
    } catch (error) {
        res.status(404).json({
            message: error.message
        })

    }
}

const AfficherLesCoursPlanifierClasseSemaine = async (req, res) => {

    try {
        const { schoolId } = req.params;
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)

        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1)); // Lundi
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);


        const response = await Cours.find({
            code_classe: req.params.code_classe,
            date: {
                $gte: startOfWeek,
                $lte: endOfWeek
            }
        });
        const totalHours = response.reduce((sum, course) => {
            return sum + calculateDuration(course.Hour);
        }, 0);

        // Réponse avec les cours trouvés
        res.status(200).json({
            nombre_total_seances_per_week: response.length,
            totalHours: totalHours.toFixed(0)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des cours',
            err: error.messages
        });
    }

}

//je ne saais pas comment ce calcul devrait être effectuer
const AfficherLesCoursPlanifierModuleSemaine = async (req, res) => {

    try {
        const { schoolId, code_classe, code_module } = req.params;
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)

        const today = new Date();

        // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
        const dayOfWeek = today.getDay();

        // Get Sunday of the current week
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - dayOfWeek);
        startOfWeek.setHours(0, 0, 0, 0);

        // Get Thursday of the same week
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 4); // Sunday + 4 days = Thursday
        endOfWeek.setHours(23, 59, 59, 999);

        const response = await Cours.find({
            code_classe: code_classe,
            code_module: code_module,
            date: {
                $gte: startOfWeek,
                $lte: endOfWeek
            }
        });
        const totalHours = response.reduce((sum, course) => {
            return sum + calculateDuration(course.Hour);
        }, 0);

        // Réponse avec les cours trouvés
        res.status(200).json({
            response: response,
            nombre_total_seances_per_week_module: response.length,
            totalHours_module: totalHours.toFixed(0)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des cours',
            err: error.messages
        });
    }

}
const AfficherLesCoursPlanifierProf = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)

        const response = await Cours.find({
            schoolId: req.params.schoolId,
            teacher: req.params.teacher,

        })
        if (response.length == 0) {
            res.status(404).json("ce prof n'appartien à aucun planning en cours!")
        }
        res.status(200).json(response)
    } catch (error) {
        res.status(404).json({
            message: error.message
        })

    }
}
const AfficherLesCoursPlanifierStudent = async (req, res) => {
    try {
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)

        const response = await Cours.find({
            schoolId: req.params.schoolId,
            code_classe: req.params.codeClasse
        })
        res.status(200).json(response)
    } catch (error) {
        res.status(404).json({
            message: error.message
        })

    }
}
const AfficherToutLesCours = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)
        const response = await Cours.find()
        res.status(200).json(response)
    } catch (error) {
        res.status(404).json({
            message: error.message
        })

    }
}
const PlaniffierUnCours = async (req, res) => {
    try {
        const cours = new Cours(req.body);
        const saved = await cours.save();
        res.status(201).json(saved);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
const getCurrentCoursProf = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const { code_classe, date, hour, teacher } = req.body;
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)
        const response = await Cours.findOne({
            code_classe,
            date,
            Hour: hour,
            teacher
        });

        if (!response) {
            res.status(404).json("aucun cours trouvé")
        }
        // const current_lesson = response.filter((e) => {
        //     return (timeToMinutes(e.Hour.split('-')[0]) < timeToMinutes(hour) < timeToMinutes(e.Hour.split('-')[1])
        //     )
        // }
        // )[1]
        res.status(200).json(
            {
                //current_lesson,
                response
            })
    } catch (error) {
        res.status(404).json({
            message: error.message
        })

    }
}
module.exports = {
    createCourses,
    AfficherLesCoursPlanifierClasse,
    AfficherLesCoursPlanifierStudent,
    PlaniffierUnCours,

    AfficherLesCoursPlanifierProf,
    AfficherToutLesCours,

    getCurrentCoursProf,

    AfficherLesCoursPlanifierClasseSemaine,
    AfficherLesCoursPlanifierModuleSemaine
}