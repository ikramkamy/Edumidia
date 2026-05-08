//le control des classes sont tous des fonctionnalités admin 
//l'ajout des classes / affectation des profs au classes / affectation des élèves au classes
// le prof aura comme tache d'afficher la listes classes/modules enseignées 
const ClasseModel = require("../Models/ClasseModel")
const StudentModel = require("../Models/StudentsModel")
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const AppelModel = require("../Models/AbsenceModel");
const EvaluationModel = require("../Models/EvaluationModel")
const CoursModel = require("../Models/CoursPlanning");
const ScheduleModel = require('../Models/SchedualModel');
const DevoirModel = require('../Models/DevoirModel');


const getClassByTeacherId = async (req, res) => {
    try {
        const { code_teacher, schoolId } = req.params;

        // Recherche de toutes les classes
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);

        const classes = await Classe.find();

        if (!classes || classes.length === 0) {
            return res.status(404).json({ erreur: "Aucune classe trouvée" });
        }

        // Pour chaque classe, filtrer les modules du professeur
        const getdata = (classes, code_teacher) => {
            return classes
                .map(classe => {

                    const hasTeacherModule = classe.modules.some(module =>
                        module.teacher === code_teacher
                    );


                    if (hasTeacherModule) {
                        return {
                            code_classe: classe.code,
                            niveau: classe.niveau,
                            salle: classe.salle,
                            modules: classe.modules
                        };
                    }

                    return null;
                })
                .filter(Boolean);
        };

        const result = getdata(classes, code_teacher);

        res.json({
            message: `classes trouvés pour le professeur ${code_teacher}`,
            data: result
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            erreur: "Erreur lors de la récupération des classes",
            err: error.message
        });
    }
};
const StudentPerClasse = async (req, res) => {
    const { code_classe, schoolId } = req.params;

    try {


        // Recherche de toutes les classes
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const students = await Student.find({ code_classe });

        const count = students.length;
        if (count === 0) {
            return res.status(404).json({ message: "Aucun étudiant trouvé pour cette classe" });
        }

        const updatedClasse = await Classe.findOneAndUpdate(
            { code: code_classe },
            { nombre_eleves: count },
            { new: true, runValidators: true }
        );

        if (!updatedClasse) {
            return res.status(404).json({ message: "Classe non trouvée" });
        }

        res.status(200).json({
            message: "Nombre d'élèves mis à jour avec succès",
            data: updatedClasse
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur serveur lors de la mise à jour du nombre d'élèves",
            error: error.message
        });
    }
};
// Create a new class
const createClasse = async (req, res) => {
    try {

        const { schoolId } = req.params;
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classe = new Classe(req.body);
        const savedClasse = await classe.save();
        res.status(201).json(savedClasse);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
// Get all classes
const getAllClasses = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classes = await Classe.find();
        res.status(200).json(classes);
    } catch (error) {
        res.status(500).json({
            message: error.message,
            err: error.message
        });
    }
};


//Update a class
const updateClasse = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classe = await Classe.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!classe) {
            return res.status(404).json({ message: 'Class not found' });
        }
        res.status(200).json(classe);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
// Delete a class
const deleteClasse = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classe = await Classe.findByIdAndDelete(req.params.id);
        if (!classe) {
            return res.status(404).json({ message: 'Class not found' });
        }
        res.status(200).json({ message: 'Class deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const getClasseById = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classe = await Classe.findById(req.params.id);
        if (!classe) {
            return res.status(404).json({ message: 'Class not found' });
        }
        res.status(200).json(classe);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const getClasseByCodeClasse = async (req, res) => {
    try {
        const { schoolId, code_classe } = req.params;
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classe = await Classe.findOne({ code: code_classe });
        if (!classe) {
            return res.status(404).json({ message: 'Class not found' });
        }
        res.status(200).json(classe);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
//regrouper les fonction dans un seul endpoint.
const PresenceRateClasse = async (schoolId, code_classe) => {
    try {
        const Appel = await getTenantModel(schoolId, "AppelModel", AppelModel)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const endOfToday = new Date(today);
        endOfToday.setHours(23, 59, 59, 999);


        const appel_list = await Appel.find({
            schoolId: schoolId,
            code_classe: code_classe,
            //éliminer la condition de la date dans la phase des tests 
            // createdAt: {
            //     $gte: today,
            //     $lte: endOfToday,
            // },
        });

        var presences = 0;
        var les_absences = []
        const absence_list = appel_list.map((elem) => {
            elem.eleve_list.map((abs) => {
                if (
                    abs.etat == "présent"
                ) {
                    presences++
                } else if (abs.etat == "absence non justifié") {
                    les_absences.push(abs)
                }
            })
        })
        var taux_presence = ((presences / appel_list.length) * 100).toFixed(2)
        if (appel_list) {
            return (!isNaN(taux_presence) ? taux_presence : 0)

        }
    } catch (error) {

        return 0

    }
}
const calculateClassGeneralAverage = async (schoolId, code_classe) => {
    try {
        const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
        // MongoDB aggregation pipeline
        const result = await Evaluation.aggregate([
            {
                $match: {
                    schoolId: schoolId,
                    isDeleted: false,
                },
            },
            {
                $group: {
                    _id: "$code_classe",
                    students: {
                        $push: {
                            code_eleve: "$code_eleve",
                            modules: "$modules",
                        },
                    },
                },
            },
            {
                $project: {
                    classCode: "$_id",
                    generalAverage: {
                        $avg: {
                            $map: {
                                input: "$students",
                                as: "student",
                                in: {
                                    $let: {
                                        vars: {
                                            weightedSum: {
                                                $sum: {
                                                    $map: {
                                                        input: "$$student.modules",
                                                        as: "module",
                                                        in: {
                                                            $multiply: [
                                                                "$$module.moyenne_module",
                                                                "$$module.coefficient",
                                                            ],
                                                        },
                                                    },
                                                },
                                            },
                                            totalCoefficient: {
                                                $sum: "$$student.modules.coefficient",
                                            },
                                        },
                                        in: {
                                            $cond: {
                                                if: { $gt: ["$$totalCoefficient", 0] },
                                                then: {
                                                    $divide: ["$$weightedSum", "$$totalCoefficient"],
                                                },
                                                else: 0,
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            // Sort by class code for consistent output
            {
                $sort: {
                    classCode: 1,
                },
            },
        ]);
        const classAverages = result.map((item) => {
            const avg = item.generalAverage;
            const safeAvg = (avg != null && !isNaN(avg)) ? Number(Number(avg).toFixed(2)) : 0;
            // console.log("item", item)
            if (item._id == code_classe) {
                return {
                    classCode: item.code_classe,
                    generalAverage: safeAvg
                    //result
                };
            }


        });

        // Puis tu récupères seulement celle qui t'intéresse
        const currentClassAverage = result.find(c => c.classCode == code_classe)?.generalAverage ?? 0;
        return {
            // result,
            // classAverages,
            currentClassAverage

        };


    } catch (error) {
        return 0
    }
}
const CalculerLenombreDevoirsRenduParClasse = async (schoolId, code_classe) => {
    try {
        const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
        const Devoir = await getTenantModel(schoolId, "DevoirModel", DevoirModel);

        const devoir_erndu = await Devoir.countDocuments({
            status: true,
            classe_id: code_classe
        });
        const devoir = await Devoir.countDocuments({
            classe_id: code_classe
        });


        // const bulletins = await Evaluation.find({ code_classe: code_classe });
        // if (!bulletins) {
        //     res.status(400).json("Aucun bulletin de note n'as étè créé pour cette classe")
        // }
        // const devoirs = bulletins.flatMap(bulletin =>
        //     bulletin.modules
        //         .filter(module => module.evaluations && (module.evaluations.devoir || module.evaluations.devoir2))
        //         .map(module => {
        //             const result = [];

        //             if (module.evaluations.devoir) {
        //                 result.push({
        //                     type: "devoir",
        //                     module: module.module_name,
        //                     module_code: module.module_code,
        //                     code_eleve: bulletin.code_eleve,
        //                     code_classe: bulletin.code_classe,
        //                     valeur: module.evaluations.devoir.value,
        //                     coefficient: module.evaluations.devoir.coefficient,
        //                     done: module.evaluations.devoir.done,
        //                     date_creation: module.evaluations.devoir.createdAt,
        //                     prof: module.teacher_name
        //                 });
        //             }

        //             if (module.evaluations.devoir2) {
        //                 result.push({
        //                     type: "devoir2",
        //                     module: module.module_name,
        //                     module_code: module.module_code,
        //                     code_eleve: bulletin.code_eleve,
        //                     code_classe: bulletin.code_classe,
        //                     valeur: module.evaluations.devoir2.value,
        //                     coefficient: module.evaluations.devoir2.coefficient,
        //                     done: module.evaluations.devoir2.done,
        //                     date_creation: module.evaluations.devoir2.createdAt,
        //                     prof: module.teacher_name
        //                 });
        //             }

        //             return result;
        //         })
        //         .flat()
        // );
        // rate = 1;
        // var devoirs_rendu = devoirs.filter((e) => e.done == true) || []
        // var total_devoir = devoirs.length || 1;

        // if (total_devoir !== 0) {
        //     rate = ((devoirs_rendu.length / total_devoir) * 100).toFixed(2)
        // }

        // console.log(JSON.stringify(devoirs, null, 2));
        rate = (devoir_erndu / (devoir || 1) * 100).toFixed(2)
        return {
            // devoirs, 
            // devoirs_rendu, 
            rate
        }

    } catch (error) {
        return 0
    }
}
function calculateDuration(hourString) {
    const [start, end] = hourString.split('-');
    const [startHours, startMinutes] = start.split(':').map(Number);
    const [endHours, endMinutes] = end.split(':').map(Number);

    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;

    return (endTotalMinutes - startTotalMinutes) / 60;
}
const AfficherLesCoursPlanifierClasseSemaine = async (schoolId, code_classe) => {

    try {

        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)

        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1)); // Lundi
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);


        const response = await Cours.find({
            code_classe: code_classe,
            date: {
                $gte: startOfWeek,
                $lte: endOfWeek
            }
        });
        const totalHours = response.reduce((sum, course) => {
            return sum + calculateDuration(course.Hour);
        }, 0);

        // Réponse avec les cours trouvés
        return {
            nombre_total_seances_per_week: response.length || 0,
            totalHours: totalHours.toFixed(0) || 0
        }
    } catch (error) {
        console.error(error);
        return {
            nombre_total_seances_per_week: 0,
            totalHours: 0
        }

    }

}
const AfficherLesCoursPlanifierModuleSemaine = async (schoolId, code_classe, code_module) => {

    try {
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)
        const today = new Date();

        const localToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

        const dayOfWeek = localToday.getDay();

        const startOfWeek = new Date(localToday);
        startOfWeek.setDate(localToday.getDate() - dayOfWeek);
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 4);
        endOfWeek.setHours(23, 59, 59, 999);

        console.log('startOfWeek', startOfWeek, "endOfWeek", endOfWeek)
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
        return (

            totalHours.toFixed(0)
            // }
        );
    } catch (error) {
        console.error(error);
        return ({
            // message: 'Erreur lors de la récupération des heurs des cours',
            message: error
        });
    }

}
const getClasseByCode = async (schoolId, code_classe) => {
    try {
        const Classe = await getTenantModel(schoolId, "ClasseModel", ClasseModel);
        const classe = await Classe.findOne({
            code: code_classe
        });
        if (!classe) {
            console.log(`aucune classe pour ${code_classe} trouvé`)
        }

        const modules_with_hours = await Promise.all(
            classe.modules.map(async (module) => {
                const hours_perweek = await AfficherLesCoursPlanifierModuleSemaine(
                    schoolId,
                    code_classe,
                    module.code_module,
                );
                return {
                    ...module,
                    hours_perweek
                };
            })
        );


        const updatedClasse = {
            _id: classe._id,
            schoolId: schoolId,
            niveau: classe.niveau,
            salle: classe.salle,
            code: classe.code,
            prof_respondable: classe.prof_respondable,
            nombre_eleves: classe.nombre_eleves,
            modules: modules_with_hours,
        };





        return updatedClasse;
    } catch (error) {
        console.log(error)
        return {
            data: "aucune classe n'existe avec ce code",
            _id: "",
            schoolId: schoolId,
            niveau: "",
            salle: "",
            code: "",
            prof_respondable: "",
            nombre_eleves: "",
            modules: "",
        }
    }
};

// MAIN DASHBOARD CONTROLLER
const getClassDashboard = async (req, res) => {
    try {
        const { schoolId, code_classe } = req.params;
        // Run ALL in parallel!
        const [
            classe,
            presence,
            average,
            homework,
            weeklyCourses,

        ] = await Promise.all([
            getClasseByCode(schoolId, code_classe),
            PresenceRateClasse(schoolId, code_classe),
            calculateClassGeneralAverage(schoolId, code_classe),
            CalculerLenombreDevoirsRenduParClasse(schoolId, code_classe),
            AfficherLesCoursPlanifierClasseSemaine(schoolId, code_classe),

        ]);
        res.status(200).json({
            success: true,
            data: {
                classe,
                presence_rate: presence,
                general_average: average,
                homework_submission_rate: homework,
                weekly_courses: weeklyCourses,

                // You can add more here easily
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};
//ajouter à postman 
module.exports = {
    getClassByTeacherId,
    StudentPerClasse,
    createClasse,
    getAllClasses,
    getClasseById,
    updateClasse,
    deleteClasse,
    getClassDashboard,
    getClasseByCodeClasse
}