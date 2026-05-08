const AbsenceModel = require('../Models/AbsenceModel');
const NotificationModel = require('../Models/NotificationModel');
const activityModel = require('../Models/ActivitiesModel');
const ParentModel = require('../Models/ParentModel');
const CoursModel = require('../Models/CoursPlanning');
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");

//inara2025Edumidia
//Inara2025
//alertes : (Absence)
// 3 / jours  semaines 2 absence 
// 2 absences = appeler les parents
//

const today = new Date();
today.setHours(0, 0, 0, 0);
const yesterday = new Date(today);
yesterday.setDate(today.getDate() - 1);
yesterday.setHours(0, 0, 0, 0);

async function createAppel(req, res) {
    try {
        const schoolId = req.body.schoolId
        const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
        const Cours = await getTenantModel(schoolId, "CoursModel", CoursModel)
        const absence = new Absence(req.body);
        const seance = await Cours.findById(req.body.cours_id);
        if (!seance) {
            res.status(404).json("la séance n'existe pas!")
        }

        seance.status = 2;
        await seance.save();



        await absence.save();
        res.status(201).json({
            absence,
            seance
        });
    } catch (error) {
        res.status(400).json({ erreur: error.message });
    }
}
//l'administration aussi elle peut crée une notification absence
async function createAbsenceNotification(req, res) {
    const { ID, schoolId, code_classe, event, recipient, content, ip_address,teacher } = req.body;
    try {
        const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);
        const Activity = await getTenantModel(schoolId, "activityModel", activityModel);

        const notification = await Notification.create({ ID, schoolId, code_classe, event, recipient, content });

        const new_activity = await Activity.create({
            name: teacher.name,
            role: "teacher",
            ip_address: ip_address,
            details: {
                student_name: content.student_name,
                student_id: content.student_id,
                Date: content.Date,
                heure: content.heure,
                module: content.module,
                raison:"--",
                event: event
            }
        });
      
        if (!notification || !new_activity)  {
            return res.status(500).json({ message: "La création de la notification ou l'activité a échoué" });
        }
        return res.status(201).json({ message: 'Notification/activité créée avec succès', notification });
    } catch (error) {
        return res.status(400).json({ erreur: error.message });
    }
}
//Notification N003
async function createNotifNonRegularizedAbsence(req, res) {
    // const { code_eleve } = req.params;
    const { code_classe, schoolId, ID, event, } = req.body;
    var absence_list = [];
    const notification_N003 = [];
    try {
        const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel)
        //on dois limité ça par les plus récent (semaine par exemple)
        const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);
        const appels_list = await Absence.find({ code_classe, schoolId }).sort({ createdAt: -1 }).limit(40);

        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour  cette classe." });
        }

        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {
                const absenceDate = new Date(appels_list[i].Date);
                absenceDate.setHours(0, 0, 0, 0);
                // console.log('dates',absenceDate.getTime()== yesterday.getTime())
                return (e.etat == "absence non justifié" && absenceDate.getTime() == yesterday.getTime())
            });


            //create a notification for each absence  non justified
            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absence_list.push(absence)

                    //getting parent ID 
                    const recipient = await Parent.findOne({ enfants_ids: { $in: [absence[j].code_eleve] } });

                    if (recipient) {

                        const response_notif = await Notification.create({
                            ID,
                            schoolId,
                            code_classe,
                            event,
                            content: {
                                student_id: absence[j].code_eleve,
                                student_name: absence[j].student_name,
                                Date: appels_list[i].Date,
                                module: appels_list[i].module,
                                heure: appels_list[i].heur,


                            },
                            recipient: recipient._id,


                        })
                        if (!response_notif) {
                            res.status(500).json("erreur s'est produite lors de la crétion de la notification");
                        }
                        notification_N003.push({
                            ID,
                            schoolId,
                            code_classe,
                            event,
                            content: {
                                student_id: absence[j].code_eleve,
                                module: appels_list[i].module,
                                student_name: absence[j].student_name,
                                Date: appels_list[i].Date,
                                heure: appels_list[i].heur,
                            },
                            recipient: recipient._id,

                        })
                    }

                }
                // break;              
            }
            //console.log('absence',absence_list)
        }
        res.status(201).json(notification_N003);
        //res.status(200).json(absence_list)
        if (!true) {
            res.status(404).json("aucune absence trouvé");
        }
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération de l'absence", message: error.message });
    }
}

//cette fonction concerne le prof (afficher les absencdes d'un élève dans son module)
async function getAbsenceById(req, res) {
    const { code_eleve } = req.params;
    const { code_module, code_classe, schoolId, } = req.body;
    const absence_list = [];

    const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
    try {
        const appels_list = await Absence.find({ schoolId, code_classe, code_module });
        // const appels_list = await Absence.aggregate([
        //     {
        //         $match: { schoolId, code_classe, code_module }
        //     },
        //     {
        //         $group: {
        //             _id: "$code_eleve",
        //             totalAbsences: { $sum: 1 }
        //         }
        //     }
        // ]);
        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour ce module et cette classe." });
        }

        let absenceFound = null;

        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {

                return (e.code_eleve == code_eleve && e.etat == "absence non justifié")
            }
            );

            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absenceFound = {
                        code_eleve: code_eleve,
                        code_module: code_module,
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,
                    };
                    absence_list.push(absenceFound)
                }
            }
            console.log('absence', absence_list)
        }


        // if (!absenceFound) {
        //   return res.status(404).json({ erreur: "Absence non justifiée introuvable pour cet élève." });
        // }

        res.status(200).json(absence_list);
    } catch (error) {
        res.status(500).json({
            erreur: "Erreur lors de la récupération de l'absence",
            data: appels_list
        });
    }
}
//cette fonction concerne le prof (afficher les retard d'un élève dans son module)
async function getRetardsById(req, res) {
    const { code_eleve } = req.params;
    const { code_module, code_classe, schoolId } = req.body;
    var absence_list = [];
    const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
    try {


        const appels_list = await Absence.find({ code_classe, code_module });

        if (!appels_list) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour ce module et cette classe." });
        }

        let absenceFound = null;

        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {

                return (e.code_eleve == code_eleve && (e.etat == "retard" || e.etat == "retard non justifié"))

            }
            );

            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absenceFound = {
                        code_eleve: code_eleve,
                        code_module: code_module,
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,
                    };
                    absence_list.push(absenceFound)
                }
                // break;
            }
            console.log('absence', absence_list)
        }
        console.log(appels_list)
        res.status(200).json({
            message: "la liste des retards est prête ",
            absence_list,
            appels_list
        })
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération des retards" });
    }
}

//cette foncion sera utilsée par le parent pour voir l'ensemle des absence de son enfant
async function getAbsenceEnfant(req, res) {

    const { code_eleve } = req.params;
    const { code_classe, schoolId } = req.body;
    const absence_list = [];
    const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
    try {
        //on dois limité ça par les plus récent (semaine par exemple)
        const appels_list = await Absence.find({ code_classe, schoolId }).sort({ createdAt: -1 }).limit(40);

        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour  cette classe." });
        }

        let absenceFound = null;

        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {
                return (e.code_eleve == code_eleve && (e.etat == "absence non justifié" || e.etat == "absence"))


            });
            console.log("absence", absence)

            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absenceFound = {
                        code_eleve: code_eleve,
                        code_module: appels_list[i].code_module,
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,
                    };
                    absence_list.push(absenceFound)
                }
                // break;
            }
            //console.log('absence',absence_list)
        }
        res.status(200).json(absence_list);
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération de l'absence" });
    }
}
//cette foncion sera utilsée par le parent pour voir l'ensemle des absence de son enfant
async function getRetardEnfant(req, res) {
    const { code_eleve } = req.params;
    const { code_classe, schoolId } = req.body;
    const absence_list = [];
    const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
    try {
        //on dois limité ça par les plus récent (semaine par exemple)
        const appels_list = await Absence.find({ code_classe, schoolId }).sort({ createdAt: -1 }).limit(40);

        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour  cette classe." });
        }

        let absenceFound = null;

        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            const absence = eleveList.filter((e) => {
                return (e.code_eleve == code_eleve && (e.etat == "retard" || e.etat == "retard non justifié"))
            }
            );

            if (absence) {
                for (let j = 0; j < absence.length; j++) {
                    absenceFound = {
                        code_eleve: code_eleve,
                        code_module: appels_list[i].code_module,
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: absence[j].etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].module,
                    };
                    absence_list.push(absenceFound)
                }
            }
            console.log('retard', absence_list)
        }
        if (!absence_list || absence_list.length === 0) {
            return res.status(200).json({ message: "Aucun retard n'a été enregistré", data: [] });
        }
        res.status(200).json(absence_list);
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération des retards" });
    }
}

//une nouvelle fonction qui affiche l'état global d'assisuité d'un élève (un enfant)
async function getAssiduiteEnfant(req, res) {
    const { code_eleve } = req.params;
    const { code_classe, schoolId } = req.body;
    var assiduite_list = [];
    const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
    try {
        //on dois limité ça par les plus récent (semaine par exemple)
        const appels_list = await Absence.find({ code_classe, schoolId }).sort({ createdAt: -1 }).limit(40);

        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun appel trouvé pour  cette classe." });
        }

        let absenceFound = null;
        var absence_non_justifie = []
        var absence_non_justifie_count = 0;
        var absence_justifie = []
        var absence_justifie_count = 0
        var retard_justifie = []
        var retard_justifie_count = 0
        var retard_non_justifie = []
        var retard_non_justifie_count = 0

        var assiduite = [];
        for (let i = 0; i < appels_list.length; i++) {
            const eleveList = appels_list[i].eleve_list;
            var eleve = eleveList.filter((eleve) => (eleve.code_eleve == code_eleve))
            console.log(eleve)
            assiduite.push(eleve)

            absence_non_justifie = eleveList.map((e) => {
                if (e.code_eleve == code_eleve && (e.etat == "absence non justifié")) {
                    absence_non_justifie_count++;
                }

            }
            );
            absence_justifie = eleveList.map((e) => {
                if (e.code_eleve == code_eleve && (e.etat == "absence justifié")) {
                    absence_justifie_count++;
                }
            }
            );
            retard_justifie = eleveList.map((e) => {
                if (e.code_eleve == code_eleve && (e.etat == "retard justifié")) {

                    retard_justifie_count++;
                }
            }
            );
            retard_non_justifie = eleveList.filter((e) => {
                if (e.code_eleve == code_eleve && (e.etat == "retard non justifié")) {
                    retard_non_justifie_count++;
                }
            }
            );

            if (assiduite) {
                for (let j = 0; j < assiduite.length; j++) {

                    absenceFound = {
                        code_eleve: code_eleve,
                        code_module: appels_list[i].code_module,
                        Date: appels_list[i].Date,
                        heur: appels_list[i].heur,
                        etat: assiduite[i][j]?.etat,
                        module: appels_list[i].module,
                        teacher_name: appels_list[i].teacher_name,

                    };
                    assiduite_list.push(absenceFound)
                }
            }
        }
        res.status(200).json(
            {

                absence_justifie: absence_justifie_count,
                absence_non_justifie: absence_non_justifie_count,
                retard_justifie: retard_justifie_count,
                retard_non_justifie: retard_non_justifie_count,
                assiduite_list,
                //appels_list
            });
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la récupération de l'assiduité élève", msd: error.message });
    }
}
//cette fonction est principalement pour justifier les retard et les absences 
async function Justifier(req, res) {
    const { code_eleve, code_classe, schoolId, code_module, createdAt, motif, preuve, etat, parent,ip_address,enfant } = req.body;
    try {
        const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
        const Activity = await getTenantModel(schoolId, "activityModel", activityModel);

        const appels_list = await Absence.findOne({
            code_classe: code_classe,
            code_module: code_module,
            // createdAt: createdAt,
        });
        if (!appels_list || appels_list.length === 0) {
            return res.status(404).json({ erreur: "Aucun resultat trouvé." });
        }


     const new_activity = await Activity.create({
            name: parent.name,
            role: "parent",
            ip_address: ip_address,
            details: {
                student_name:enfant,
                student_id: code_eleve,
                module: code_module,
                raison: motif,
                event: "justification"
            }
        });


        const eleveList = appels_list.eleve_list;
        const absence = eleveList.filter((e) => e.code_eleve == code_eleve);
        const absenceIndex = eleveList.findIndex((e) => e.code_eleve === code_eleve);
        if (absence) {

            eleveList[absenceIndex] = {
                ...eleveList[absenceIndex],
                observation: motif,
                etat: etat,
                file: preuve,
            };

        }
        appels_list.save()
        res.status(200).json({
            appels_list,
            absence
        });

    } catch (error) {
        res.status(500).json({
            erreur: "Erreur lors de la récupération de l'absence",
            message: error.message
        });

    }
}
///en cours de développement 
async function updateAbsence(req, res) {
    const { schoolId, absenceId } = req.params;
    try {
        const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
        const absence = await Absence.findByIdAndUpdate(
            { _id: absenceId, schoolId: schoolId }, req.body,
            {
                new: true,
                runValidators: true
            }
        );
        if (!absence) return res.status(404).json({ erreur: "liste d'appel non introuvable" });
        res.json(absence);
    } catch (error) {
        res.status(400).json({ erreur: error.message });
    }
}
async function deleteAbsence(req, res) {
    const { schoolId, absenceId } = req.params;
    try {
        const Absence = await getTenantModel(schoolId, "AbsenceModel", AbsenceModel)
        const absence = await Absence.findByIdAndDelete(
            { _id: absenceId, schoolId: schoolId });
        if (!absence) return res.status(404).json({ erreur: "liste d'appel introuvable" });
        res.json({ message: "Absence supprimée avec succès" });
    } catch (error) {
        res.status(500).json({ erreur: "Erreur lors de la suppression de l'absence" });
    }
}

module.exports = {
    createAppel,

    createAbsenceNotification,
    // getAllAbsences,
    getAbsenceById,
    updateAbsence,
    deleteAbsence,
    getRetardsById,

    getAssiduiteEnfant,
    getAbsenceEnfant,
    getRetardEnfant,
    Justifier,
   
    createNotifNonRegularizedAbsence
};
