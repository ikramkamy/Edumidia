// const Evaluation = require("../Models/EvaluationModel");
const NotificationModel = require('../Models/NotificationModel');
// const Parent = require('../Models/ParentModel');
// const Student = require('../Models/StudentsModel');
const HistoriqueModel = require('../Models/HistoriqueModel');
const mongoose = require("mongoose");


const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const StudentModel = require("../Models/StudentsModel");
const EvaluationModel = require("../Models/EvaluationModel")
const ParentModel = require("../Models/ParentModel");



const calculerMedianePonderee = (allMarks) => {
  const sorted = [...allMarks].sort((a, b) => a.value - b.value);
  const totalCoefficient = sorted.reduce((sum, item) => sum + item.coefficient, 0);
  const medianPosition = totalCoefficient / 2;

  let cumulative = 0;
  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    const previous = sorted[i - 1];

    cumulative += current.coefficient;

    if (cumulative === medianPosition && totalCoefficient % 2 === 0 && previous) {
      // La médiane est exactement entre deux valeurs
      return (previous.value + current.value) / 2;
    }

    if (cumulative > medianPosition) {
      return current.value;
    }
  }

  return null;
};

const calculerMoyennePonderee = (allMarks) => {
  const totalCoefficient = allMarks.reduce((sum, item) => sum + item.coefficient, 0);
  const totalNotes = allMarks.reduce((sum, item) => sum + item.value * item.coefficient, 0);
  return (totalNotes / totalCoefficient).toFixed(2);
}
// Créer une nouvelle évaluation
const createTranscript = async (req, res) => {
  try {
    const { schoolId } = req.body;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = new Evaluation(req.body);
    evaluation.code_eleve = req.params.id;
    await evaluation.save();
    res.status(201).json(evaluation);
  } catch (error) {
    res.status(400).json({
      message: "Erreur lors de la création de l'évaluation",
      err: error.message
    });
  }
};
// Lire toutes les évaluations
const getAllEvaluations = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluations = await Evaluation.find({ isDeleted: false }).exec();
    res.json(evaluations);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération des évaluations", error: error.message });
  }
};
//pour les prof afficher la liste des évaluation de leur classes 
const getEvaluationByClasse = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluations = await Evaluation.find({
      code_classe: req.body.class_id,
      isDeleted: false
    });
    if (!evaluations) {
      return res.status(404).json({ message: "Évaluation non trouvée" });
    }
    //const modules = evaluations.modules.filter((e) => e.teacher_name === req.body.teacher_name)

    res.json(evaluations);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération de l'évaluation", error: error.message });
  }
};
// Lire une évaluation par ID
const getEvaluationById = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.findOne({ _id: req.params.id, isDeleted: false });
    if (!evaluation) {
      return res.status(404).json({ message: "Évaluation non trouvée" });
    }
    res.json(evaluation);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération de l'évaluation", error: error.message });
  }
};
const getBulletinByEleveID = async (req, res) => {

  try {
    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.findOne({ code_eleve: req.params.id, isDeleted: false });
    if (!evaluation) {
      return res.status(404).json({ message: "Évaluation non trouvée" });
    }
    res.status(200).json({ evaluation });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération de l'évaluation", error: error.message });
  }


};
//pour un parent on affiches les evaluation de leurs enfant par date 
const getNotesEnfant = async (req, res) => {
  //ajouter le les statistiques par module
  try {

    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.findOne({ code_eleve: req.params.id });
    if (!evaluation) {
      return res.status(404).json({ message: "Évaluation non trouvée" });
    }
    const list_modules = evaluation.modules;
    var list = [];

    const notes_list = list_modules.map((e) => {

      const notes_module = Object.values(e.evaluations).map(evalu => ({
        value: evalu.value,
        coefficient: evalu.coefficient
      }));



      var median = calculerMedianePonderee(notes_module)
      var marks = notes_module.map((e) => e.value)
      const bestMark = Math.max(...marks);
      const worstMark = Math.min(...marks);

      list.push(
        {
          //notes_module: notes_module,
          mediane_module: median,
          meilleure_note: bestMark,
          pire_note: worstMark,
          details: e,
        }

      )
    })

    const evaluationsList = [];

    list_modules.forEach(module => {
      Object.entries(module.evaluations).forEach(([evalName, evalData]) => {
        evaluationsList.push({
          evaluation_name: evalName,
          value: evalData.value,
          coefficient: evalData.coefficient,
          createdAt: evalData.createdAt,
          updatedAt: evalData.updatedAt,
          module_name: module.module_name,
          module_code: module.module_code,
          module_coefficient: module.coefficient,
          teacher_name: module.teacher_name,
          module_id: module._id
        });
      });
    });
    evaluationsList.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 3);

    res.status(200).json({

      //evaluationsList, 

      list
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération de l'évaluation", error: error.message });
  }
}
const getRecentNotesEnfant = async (req, res) => {

  try {

    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);

    const evaluation = await Evaluation.findOne({ code_eleve: req.params.id });
    if (!evaluation) {
      return res.status(404).json({ message: "Évaluation non trouvée" });
    }
    const list_modules = evaluation.modules;
    var list = [];
    const evaluationsList = [];

    list_modules.forEach(module => {
      Object.entries(module.evaluations).forEach(([evalName, evalData]) => {
        evaluationsList.push({
          evaluation_name: evalName,
          value: evalData.value,
          coefficient: evalData.coefficient,
          createdAt: evalData.createdAt,
          updatedAt: evalData.updatedAt,
          module_name: module.module_name,
          module_code: module.module_code,
          module_coefficient: module.coefficient,
          teacher_name: module.teacher_name,
          module_id: module._id
        });
      });
    });
    evaluationsList.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 3);
    res.status(200).json({
      evaluationsList
    });
  } catch (error) {
    res.status(500).json({
      err: error.message
    })
  }
}
// Mettre à jour une évaluation
const updateEvaluation = async (req, res) => {
  try {

    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.findOneAndUpdate(
      { code_eleve: req.params.id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!evaluation) {
      return res.status(404).json({ message: "Évaluation non trouvée" });
    }
    res.json(evaluation);
  } catch (error) {
    res.status(400).json({ message: "Erreur lors de la mise à jour de l'évaluation", error: error.message });
  }
};

// Supprimer une évaluation (soft delete)
const deleteEvaluation = async (req, res) => {
  try {

    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.deleteOne(
      { code_eleve: req.params.id },
      { new: true }
    );
    if (!evaluation) {
      return res.status(404).json({ message: "Bulletin non trouvée" });
    }
    res.json({ message: "Bulletin supprimée avec succès" });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la suppression de l'évaluation", error: error.message });
  }
};
const deleteEvaluationByID = async (req, res) => {
  try {

    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.deleteOne(
      { _id: req.params.id },
      { new: true }
    );
    if (!evaluation) {
      return res.status(404).json({ message: "Bulletin non trouvée" });
    }
    res.json({ message: "Bulletin supprimée avec succès" });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la suppression de l'évaluation", error: error.message });
  }
};
// Restaurer une évaluation supprimée
const restoreEvaluation = async (req, res) => {
  try {
    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation = await Evaluation.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false },
      { new: true }
    );
    if (!evaluation) {
      return res.status(404).json({ message: "Bulletin non trouvée" });
    }
    res.json({ message: "Bulletin restaurée avec succès", evaluation });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la restauration de l'évaluation", error: error.message });
  }
};
// Trouver toutes les évaluations supprimées
const getDeletedEvaluations = async (req, res) => {
  try {
    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluations = await Evaluation.find({ isDeleted: true }).exec();
    res.json(evaluations);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération des évaluations supprimées", error: error.message });
  }
};
//calcul la moyenne génèral de chaque élève 
const calculateAverage = async (req, res) => {
  try {

    const { schoolId } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const student_evaluation = await Evaluation.findOne({
      code_eleve: req.params.id,
      isDeleted: false,
    });

    if (!student_evaluation) {
      return res.status(404).json({ message: "Bulletin non trouvé" });
    }

    let totalWeightedSum = 0;
    let totalCoefficient = 0;

    // Calculate moyenne_module for each module
    // student_evaluation.modules = student_evaluation.modules.map((elem) => {
    //   console.log("le module", elem)
    //   const { "devoir maison": devoirMaison, "control continue": controlContinue, examen, devoir } = module.evaluations;
    //   // if (
    //   //   evaluation_continue === undefined ||
    //   //   devoir === undefined ||
    //   //   examen === undefined
    //   // ) {
    //   //   throw new Error("Données d'évaluation incomplètes pour un module");
    //   // }

    //   const moyenne_module =
    //     (evaluation_continue * 1 + devoir * 2 + examen * 3) / 5;

    //   // Calcul pondéré pour la moyenne générale
    //   const weightedScore = moyenne_module * elem.coefficient;
    //   totalWeightedSum += weightedScore;
    //   totalCoefficient += elem.coefficient;

    //   // Retourner le module mis à jour
    //   return {
    //     ...elem.toObject(),
    //     moyenne_module: parseFloat(moyenne_module.toFixed(2)),
    //   };
    // });

    student_evaluation.modules = student_evaluation.modules.map((elem) => {
      const evaluations = elem.evaluations; // objet { nomEval: valeur }

      // transformer en tableau [{name: "devoir", value: 12, coefficient: 2}, ...]
      const notes_module = Object.entries(evaluations).map(([name, evalu]) => ({
        name,
        value: evalu.value,
        coefficient: evalu.coefficient,
      }));

      // calcul de la moyenne pondérée du module
      const total = notes_module.reduce(
        (acc, n) => acc + n.value * n.coefficient,
        0
      );
      const totalCoeff = notes_module.reduce((acc, n) => acc + n.coefficient, 0);

      const moyenne_module = totalCoeff > 0 ? total / totalCoeff : 0;

      // Calcul pondéré pour la moyenne générale
      const weightedScore = moyenne_module * elem.coefficient;
      totalWeightedSum += weightedScore;
      totalCoefficient += elem.coefficient;

      return {
        ...elem.toObject(),
        moyenne_module: parseFloat(moyenne_module.toFixed(2)),
      };
    });


    // Vérifier qu'il y a des coefficients avant de diviser
    if (totalCoefficient === 0) {
      throw new Error("Aucun coefficient valide pour le calcul de la moyenne générale");
    }
    // Calcul de la moyenne générale
    const moyenne_generale = parseFloat(
      (totalWeightedSum / totalCoefficient).toFixed(2)
    );

    // Mettre à jour et sauvegarder le document
    student_evaluation.moyenne_generale = moyenne_generale;
    await student_evaluation.save();

    // Réponse succès
    res.status(200).json({
      message: "Calcul effectué avec succès",
      updatedEvaluation: student_evaluation,
    });
  } catch (error) {
    console.error(error);

    let errorMessage = "Une erreur est survenue lors du calcul.";

    if (error.message === "Données d'évaluation incomplètes pour un module") {
      errorMessage = "Certaines données d’évaluation sont manquantes.";
    } else if (
      error.message ===
      "Aucun coefficient valide pour le calcul de la moyenne générale"
    ) {
      errorMessage = "Impossible de calculer la moyenne générale : aucun coefficient valide.";
    }

    res.status(500).json({
      message: errorMessage,
      error: error.message,

    });
  }
};

//non utilisé
const calculateAverage_formulas_primary = async (req, res) => {
  try {
    const student_evaluation = await Evaluation.findOne({
      code_eleve: req.params.id,
      isDeleted: false,
    });

    if (!student_evaluation) {
      return res.status(404).json({ message: "Bulletin non trouvé" });
    }

    let totalWeightedSum = 0;
    let totalCoefficient = 0;



  } catch (error) { }

}
//Ajouter une Evaluation (devoir , contol , examen) elle s'ajoute pour toute la classes
const addModuleEvaluationForClass = async (req, res) => {

  try {
    const {
      code_classe,
      module_name,
      module_code,

      evaluations_type,
      coefficient,
      teacher_name,
      schoolId

    } = req.body;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);

    // la moyenne de chaque module se calcul à part pour créer le champs on l'initialise par 0 après cette valeur sera calculé
    const moyenne_module = 0;
    const evaluations_list = {
      [evaluations_type]: 0, // la note initialisé par 0 et à changer après
    };



    const response = await Evaluation.find({ code_classe });

    if (!response) {
      return res.status(404).json({
        message: 'aucun bulletin trouvé pour cette classe !',
        comment: `Une note créée comme devoir/examen sera ajoutée directement 
aux bulletins des élèves avec une valeur par défaut de 0.  
Vous voyez ce message car les bulletins de cette classe n’ont pas encore été créés.
PO`
      });
    }

    let moduleExists = false;
    //  if(res)

    for (let j = 0; j < response.length; j++) {
      for (let i = 0; i < response[j].modules.length; i++) {
        console.log('mapping modules list')
        const module = response[j].modules[i];
        if (module && module.module_code === module_code) {
          console.log("module trouvé")
          moduleExists = true;
          if (module.evaluations && !module.evaluations.hasOwnProperty(evaluations_type)) {
            module.evaluations[evaluations_type] = {
              value: 0,
              coefficient: coefficient,
              done: false,
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            response[j].markModified('modules');
          } else {
            console.log('évaluation exist déjà')
          }
        }

      }

      if (!moduleExists) {
        response[j].modules.push({
          module_name,
          module_code,
          evaluations: {
            [evaluations_type]: {
              value: 0,
              coefficient: coefficient,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            "control continue": {
              value: 0,
              coefficient: coefficient,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            "devoir": {
              value: 0,
              coefficient: coefficient,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
          coefficient,
          teacher_name,
          moyenne_module,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
      response[j].markModified('modules');
      await response[j].save();

    }

    res.status(201).json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
const EnleverUneEvalautionClasse = async (req, res) => {
  const { code_classe, schoolId, module_code, evaluation_name } = req.body;
  try {
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);

    const bulletin_list = await Evaluation.find({
      code_classe,
      schoolId,
    })
    if (!bulletin_list) {
      res.status(404).json("aucun bulletin n'a étè généré pour cette classe")
    }
    var modules_list = []
    let modified = false;
    var modifiedModules = [];
    for (const bulletin of bulletin_list) {

      const module = bulletin.modules.find((m) => m.module_code === module_code);

      //inhere I suppose to delete the evaluation from evaluation_list of the module and save the mongoo document
      if (module.evaluations && module.evaluations[evaluation_name]) {
        // Remove the evaluation from evaluation_list
        const updateResult = await Evaluation.findOneAndUpdate(
          {
            _id: bulletin._id,
            "modules.module_code": module_code,
            code_classe,
            schoolId,
          },
          { $unset: { [`modules.$.evaluations.${evaluation_name}`]: "" } },
          { new: true }
        );
        modified = true;
        console.log("Updated bulletin:", updateResult.modules[0].evaluations);

        // Find the updated module
        const updatedModule = updateResult.modules.find((m) => m.module_code === module_code);
        modifiedModules.push(updatedModule);
      } else {
        console.log("Evaluation not found:", evaluation_name, "in module:", module_code);
      }

      if (!modified) {
        console.log("No changes made for bulletin:", bulletin._id);
      }

      if (!modifiedModules.length) {
        return res.status(404).json({
          message: `L'évaluation "${evaluation_name}" ou le module "${module_code}" n'existe pas`,
        });
      }

      return res.status(200).json({
        message: `L'évaluation "${evaluation_name}" a été supprimée`,
        modules: modifiedModules,
      });
    }




  } catch (error) {
    console.error("Erreur lors de la suppression de l'évaluation:", error.message);
    return res.status(500).json({
      err: "Une erreur s'est produite",
      message: error.message,
    });
  }


}
// Afficher la liste de notes des élèves oar classe et par module et type d'évaluation 

const getNotesListePerClass = async (req, res) => {
  try {
    const { code_classe, module_code, schoolId } = req.body;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluation_list = await Evaluation.find({
      code_classe
    })

    const notes_list = evaluation_list.map(evaluation => {
      const plainEvaluation = evaluation.toObject();
      return {
        // ...plainEvaluation,
        eleve_id: evaluation.code_eleve,
        modules: evaluation.modules.filter(module => (module.module_code === module_code &&
          module.evaluations
          // &&
          //  Object.hasOwn(module.evaluations, evaluations_type)

        )
        )
      };
    });
    return res.status(200).json(notes_list)

  } catch (error) {
    res.status(500).json(error);
  }

}

const AfficherEvaluatioModuleParEleve = async (req, res) => {
  try {
    const { module_code, schoolId } = req.body;
    const { code_eleve } = req.params;

    // Rechercher l'évaluation de l'élève par son code
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluations = await Evaluation.findOne({ code_eleve });

    if (!evaluations || evaluations.length === 0) {
      return res.status(404).json("Aucune évaluation trouvée pour cet élève.");
    }

    // Boucler sur chaque bulletin (puisque find() retourne un tableau)

    const bulletin = evaluations;
    // Chercher le module correspondant au module_code
    const moduleIndex = bulletin.modules.findIndex(
      (mod) => mod.module_code === module_code
    );

    if (moduleIndex !== -1) {
      const module = bulletin.modules[moduleIndex];
      res.status(200).json(module);

    } else {
      return res.status(404).json("Module non trouvé");
    }


    // Répondre avec succès et les données mises à jour


  } catch (error) {
    console.error(error);
    res.status(500).json("Une erreur s'est produite");
  }
}
//dans la sasie de notes il est mieux d'afficher le module avec ses types d'évaluation et le prof change ce qu'il veut mieux que préciser à chaque fois l'évaluation qu'il souhaite changer 
//cette fonction génère une notification type N004

const ModifierStudentNote = async (req, res) => {
  try {

    const { evaluations_type, module_code, note, schoolId, code_classe, id_prof, done,

      raison,
      note_avant,
      teache_name,
      champs_modifie,
      student_name,


    } = req.body;
    const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
    const Historique = await getTenantModel(schoolId, "HistoriqueModel", HistoriqueModel);
    const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);

    const { code_eleve } = req.params;
    // Rechercher l'évaluation de l'élève par son code
    const evaluations_ = await Evaluation.findOne({
      code_eleve: code_eleve,
    });
    const eleve_info = await Student.findOne({ _id: code_eleve });
    if (!eleve_info) {
      res.status(404).json('aucun élève touvé')
    }
    if (!evaluations_) {
      // const evaluation = new Evaluation(req.body);
      // evaluation.code_eleve = code_eleve;
      // await evaluation.save();
      //créer le buletin élève si il n'existe pas

      return res.status(404).json("Aucune évaluation trouvée pour cet élève.");
    }

    // Boucler sur chaque bulletin (puisque find() retourne un tableau)
    const evaluations = await Evaluation.findOne({ code_eleve: code_eleve });
    if (!evaluations) {
      res.status(404).json('aucun bulletin touvé')
    }
    const bulletin = evaluations;
    // Chercher le module correspondant au module_code
    const moduleIndex = bulletin.modules.findIndex(
      (mod) => mod.module_code == module_code
    );

    if (moduleIndex !== -1) {
      const module = bulletin.modules[moduleIndex];

      // Vérifier que le champ "evaluations" existe dans le module
      if (!module.evaluations) {
        module.evaluations = {};
      }

      // Mettre à jour la note du type d'évaluation donné
      var note_added = {
        value: note,
        done: done,
        coefficient: module.evaluations[evaluations_type].coefficient,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      module.evaluations[evaluations_type] = note_added;

      // Indiquer à Mongoose que ce champ a été modifié (si besoin)
      bulletin.markModified('modules');

      // Sauvegarder le bulletin mis à jour

      await bulletin.save();



      // Query Parent where enfants_ids contains code_eleve
      const recipient = await Parent.findOne({ _id: eleve_info.parent_id });


      if (!recipient) {
        res.status(404).json({
          message: 'le parent de n existe pas',
          eleve: code_eleve

        })
      }
      const sendNotification = await Notification.create({
        ID: "N004",
        schoolId,
        code_classe,
        event: "notes publiées",
        recipient: recipient?._id,
        content: {
          student_id: code_eleve,
          student_name: eleve_info.firstName + eleve_info.lastName,
          Date: "",
          module: module.module_name,
          note: note,
        }
      })

      const create_historique = await Historique.create({
        schoolId,
        eleve_code: code_eleve,
        subject: `une note pour le module ${module_code} de l'élève ${eleve_info.firstName} ${eleve_info.lastName} a étè modifié à ${note} `,
        status: false,
        admin_info: "",
        user_info: id_prof,
        details: {
          raison,
          note_avant,
          notre_apres: note,
          teache_name,
          champs_modifie,
          student_name,
        }
      });
      if (!sendNotification) {
        return res.status(500).json("une erreur s'est produite");
      }
      create_historique.save()
      if (!create_historique) {
        return res.status(500).json("une erreur s'est produite");
      }

      res.status(201).json({
        ID: "N004",
        schoolId,
        code_classe,
        event: "notes publiées",
        recipient: recipient._id,
        content: {
          student_id: code_eleve,
          student_name: eleve_info.firstName + eleve_info.lastName,
          Date: module.evaluations[evaluations_type],
          module: module.module_name,
          note: note,
        },
        create_historique: create_historique
      })
      res.status(200).json({ message: "Note mise à jour avec succès", evaluations, create_historique });
      return res.status(404).json({
        err: "err",
        evaluations_

      });
    } else {

      return res.status(404).json({
        err: "Module non trouvé",
        evaluations

      });



      // Répondre avec succès et les données mises à jour

    }




  } catch (error) {
    console.error(error);
    res.status(500).json({
      err: "Une erreur s'est produite",
      message: error.message
    });
  }
};
//KPI Eleve
// Controller to get best mark, worst mark, moyenne, and mediane for a student

const getStudentMarksStats = async (req, res) => {
  try {
    const { code_eleve, schoolId } = req.body;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);

    // Validate input
    if (!code_eleve) {
      return res.status(400).json({ error: 'Erreur : code_eleve est requis.' });
    }
    console.log("code_eleve", code_eleve)

    // Find evaluations for the student
    const evaluations = await Evaluation.findOne({ code_eleve: code_eleve });

    if (!evaluations) {
      return res.status(404).json({ error: 'Erreur : aucune évaluation trouvée pour cet élève.' });
    }

    // Extract all marks from evaluations object across all modules
    const allMarks = [];
    evaluations.modules.forEach(module => {
      if (module.evaluations && typeof module.evaluations === 'object') {
        // const marks = Object.values(module.evaluations).filter(mark => typeof mark === 'number');
        // allMarks.push(...marks);
        allMarks.push({
          value: module.moyenne_module,
          coefficient: module.coefficient
        });

      }
    });

    if (allMarks.length === 0) {
      return res.status(400).json({ error: 'Erreur : aucune note numérique trouvée pour cet élève.' });
    }

    // Calculate best and worst marks
    const bestMark = Math.max(...allMarks.map((e) => e.value));
    const worstMark = Math.min(...allMarks.map((e) => e.value));

    // Calculate moyenne (average)
    //const moyenne = allMarks.reduce((sum, mark) => sum + mark, 0) / allMarks.length;

    // Calculate mediane (median)

    //const sortedMarks = [...allMarks].sort((a, b) => a - b);
    //on doit prendre en considération les coefficient lors du calcul de la médiane 


    // Return results
    return res.status(200).json({

      allMarks,
      code_eleve,
      meilleure_note: bestMark,
      pire_note: worstMark,
      moyenne: calculerMoyennePonderee(allMarks),
      mediane: calculerMedianePonderee(allMarks),
    });

  } catch (error) {

    return res.status(500).json({
      error: error.message
      //'Erreur serveur : impossible de récupérer les statistiques des notes.' 
    });
  }
};

const calculateClassGeneralAverage = async (req, res) => {
  const schoolId = req.params.schoolId;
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

    // Format the result
    const classAverages = result.map((item) => ({
      classCode: item.classCode,
      generalAverage: item.generalAverage
        ? Number(item.generalAverage.toFixed(2))
        : 0,
    }));

    res.status(200).json({ classAverages })
  } catch (error) {
    res.status(500).json({
      data: "use erreur s'est produite",
      message: error.message,
    }
    )
  }
}
const calculateModuleAverage = async (req, res) => {
  const {schoolId,trimestre} = req.params;
  try {
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
   const result = await Evaluation.aggregate([
  {
    $match: {
      schoolId: schoolId,
      trimestre:Number(trimestre),
      isDeleted: false,
    },
  },

  { $unwind: "$modules" },

  {
    $group: {
      _id: "$modules.module_name",
      moduleCode: { $first: "$modules.module_code" },
      coefficient: { $first: "$modules.coefficient" },
      average: {
        $avg: {
          $cond: [
            {
              $and: [
                { $ne: ["$modules.moyenne_module", null] },
                { $gte: ["$modules.moyenne_module", 0] },
              ],
            },
            "$modules.moyenne_module",
            null,
          ],
        },
      },
      studentsCount: {
        $sum: {
          $cond: [
            {
              $and: [
                { $ne: ["$modules.moyenne_module", null] },
                { $gte: ["$modules.moyenne_module", 0] },
              ],
            },
            1,
            0,
          ],
        },
      },
    },
  },

  {
    $match: {
      average: { $ne: null },
    },
  },

  {
    $project: {
      _id: 0,
      moduleName: "$_id",
      moduleCode: 1,
      coefficient: 1,
      average: { $round: ["$average", 2] },
      studentsCount: 1,
    },
  },

  { $sort: { moduleName: 1 } },
]);


    res.status(201).json({ result });
  } catch (error) {
    console.error("Error calculating module averages:", error);
    throw new Error("Failed to calculate module averages");
  }
}
const calculateNiveauGeneralAverage = async (req, res) => {
  const schoolId = req.params.schoolId;
  const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
  try {
    const result = await Evaluation.aggregate([
      {
        $match: {
          schoolId: schoolId,
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: "$niveau_scolaire",

          students: {
            $push: {
              code_eleve: "$code_eleve",
              modules: "$modules",
            },

          },
          numberOfStudents: { $sum: 1 }
        },
      },
      {
        $project: {
          classCode: "$_id",
          numberOfStudents: 1,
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

    // Format the result
    const levelAverages = result.map((item) => ({
      niveau: item.classCode,
      numberOfStudents: item.numberOfStudents,
      generalAverage: item.generalAverage
        ? Number(item.generalAverage.toFixed(2))
        : 0,
    }));

    res.status(200).json({
      levelAverages,
      // result
    })
  } catch (error) {
    res.status(500).json({
      data: "use erreur s'est produite",
      message: error.message,
    }
    )
  }
}

const calculateSchoolGeneralAverage = async (schoolId, trimestre) => {
  const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
  try {


    const result = await Evaluation.aggregate([
      {
        $match: {
          moyenne_generale: { $exists: true },
          trimestre: Number(trimestre),
        },
      },
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          totalAverageSum: {
            $sum: { $toDouble: "$moyenne_generale" }
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalStudents: 1,
          generalAverage: {
            $cond: {
              if: { $gt: ["$totalStudents", 0] },
              then: {
                $round: [
                  { $divide: ["$totalAverageSum", "$totalStudents"] },
                  2
                ]
              },
              else: 0,
            },
          },
        },
      },
    ]);

    console.log("result", result[0].generalAverage)

    return result[0].generalAverage


  } catch (error) {


    console.log("une erreur s'est produite lors du calcul de la moyenne", error.message, trimestre)

  }
}
const countStudentUnderlevel = async (req, res) => {
  try {
    const schoolId = req.params.schoolId;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const evaluations = await Evaluation.find({
      isDeleted: false,
      moyenne_generale: { $lt: 10 }
    }).exec();

    res.json(evaluations.length);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des évaluations",
      error: error.message
    });
  }
};
const Top10Student = async (req, res) => {
  try {

    const schoolId = req.params.schoolId;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);



    const evaluations = await Evaluation.aggregate([
      {
        $match: { isDeleted: false }
      },
      {
        $lookup: {
          from: "students",
          let: { studentId: "$code_eleve" }, // Evaluation.code_eleve
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", { $toObjectId: "$$studentId" }] // convert string to ObjectId if needed
                }
              }
            },
            {
              $project: { _id: 0, firstName: 1, lastName: 1 }
            }
          ],
          as: "student"
        }
      },
      {
        $unwind: "$student" // remove array wrapper
      },
      {
        $project: {
          code_eleve: 1,
          moyenne_generale: 1,
          niveau_scolaire: 1,
          classe: 1,
          firstName: "$student.firstName",
          lastName: "$student.lastName"
        }
      },
      { $sort: { moyenne_generale: -1 } },
      { $limit: 10 }
    ]);



    res.json(evaluations);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des évaluations",
      error: error.message
    });
  }
};

const WorstStudent = async (req, res) => {
  try {

    const schoolId = req.params.schoolId;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);



    const evaluations = await Evaluation.aggregate([
      {
        $match: {
          isDeleted: false,
          moyenne_generale: { $lte: 10 }
        }
      },
      {
        $lookup: {
          from: "students",
          let: { studentId: "$code_eleve" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", { $toObjectId: "$$studentId" }] // convert string → ObjectId if needed
                }
              }
            },
            {
              $project: { _id: 0, firstName: 1, lastName: 1 }
            }
          ],
          as: "student"
        }
      },
      {
        $unwind: "$student" // remove array wrapper
      },
      {
        $project: {
          code_eleve: 1,
          moyenne_generale: 1,
          niveau_scolaire: 1,
          classe: 1,
          firstName: "$student.firstName",
          lastName: "$student.lastName"
        }
      },
      {
        $sort: { moyenne_generale: 1 } // ascending
      },
      {
        $limit: 5
      }
    ]);


    res.json(evaluations);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des évaluations",
      error: error.message
    });
  }
};
const CountSuccesRate = async (req, res) => {
  try {

    const { schoolId, trimestre } = req.params;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const all_students = await Evaluation.find({ trimestre: trimestre })
    const general_average = await calculateSchoolGeneralAverage(schoolId, trimestre)
    const evaluations = await Evaluation.find({
      isDeleted: false,
      trimestre: trimestre,
      moyenne_generale: { $gte: 10 }
    }).exec();
    const evaluations_ = await Evaluation.find({
      isDeleted: false,
      trimestre: trimestre,
      moyenne_generale: { $lte: 10 }
    }).exec();

    if (!evaluations) {
      res.status(404).json("au élève n'est en dessous de la moyenne")
    }

    res.status(200).json({
      taux: (evaluations.length / all_students.length) * 100,
      total_eleves: all_students.length,
      total_eleve_reussi: evaluations.length,
      total_eleve_risque: evaluations_.length,
      general_average: general_average
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des évaluations",
      error: error.message
    });
  }
};
const CountSuccesRateClasse = async (req, res) => {
  try {
    const schoolId = req.params.schoolId;
    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const all_students = await Evaluation.find({ code_classe: req.params.code_classe })
    const evaluations = await Evaluation.find({
      isDeleted: false,
      code_classe: req.params.code_classe,
      moyenne_generale: { $gte: 10 }
    }).exec();
    if (!evaluations) {
      res.status(404).json("aucun élève n'est en dessous de la moyenne")
    }
    res.status(200).json({
      taux: (evaluations.length / all_students.length) * 100,
      total_eleve_classe: all_students.length,
      evaluations: evaluations,
    })

  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des évaluations",
      error: error.message
    });
  }
};

const CalculerLenombreDevoirsRenduParClasse = async (req, res) => {
  try {
    const schoolId = req.params.schoolId;

    const Evaluation = await getTenantModel(schoolId, "EvaluationModel", EvaluationModel);
    const bulletins = await Evaluation.find({ code_classe: req.params.code_classe });
    if (!bulletins) {
      res.status(400).json("Aucun bulletin de note n'as étè créé pour cette classe")
    }

    const devoirs = bulletins.flatMap(bulletin =>
      bulletin.modules
        .filter(module => module.evaluations && (module.evaluations.devoir || module.evaluations.devoir2))
        .map(module => {
          const result = [];

          if (module.evaluations.devoir) {
            result.push({
              type: "devoir",
              module: module.module_name,
              module_code: module.module_code,
              code_eleve: bulletin.code_eleve,
              code_classe: bulletin.code_classe,
              valeur: module.evaluations.devoir.value,
              coefficient: module.evaluations.devoir.coefficient,
              done: module.evaluations.devoir.done,
              date_creation: module.evaluations.devoir.createdAt,
              prof: module.teacher_name
            });
          }

          if (module.evaluations.devoir2) {
            result.push({
              type: "devoir2",
              module: module.module_name,
              module_code: module.module_code,
              code_eleve: bulletin.code_eleve,
              code_classe: bulletin.code_classe,
              valeur: module.evaluations.devoir2.value,
              coefficient: module.evaluations.devoir2.coefficient,
              done: module.evaluations.devoir2.done,
              date_creation: module.evaluations.devoir2.createdAt,
              prof: module.teacher_name
            });
          }

          return result;
        })
        .flat()
    );
    rate = 1;
    var devoirs_rendu = devoirs.filter((e) => e.done == true) || []
    var total_devoir = devoirs.length || 1;

    if (total_devoir !== 0) {
      rate = ((devoirs_rendu.length / total_devoir) * 100).toFixed(2)
    }

    console.log(JSON.stringify(devoirs, null, 2));


    res.status(200).json({
      devoirs,
      devoirs_rendu,
      rate
    })
  } catch (error) {
    res.status(500).json({
      error,

    })

  }
}

// Exportation des fonctions
module.exports = {
  // createEvaluation,
  getAllEvaluations,
  getEvaluationById,
  updateEvaluation,
  deleteEvaluation,
  restoreEvaluation,
  getDeletedEvaluations,
  calculateAverage,
  calculateAverage_formulas_primary,
  getEvaluationByClasse,
  addModuleEvaluationForClass,
  getNotesListePerClass,
  ModifierStudentNote,
  AfficherEvaluatioModuleParEleve,

  getNotesEnfant,
  getRecentNotesEnfant,
  getStudentMarksStats,
  getBulletinByEleveID,


  //gestion des évaluation par un prof 
  EnleverUneEvalautionClasse,


  //Admin 
  calculateClassGeneralAverage,
  calculateModuleAverage,
  calculateNiveauGeneralAverage,

  countStudentUnderlevel,
  CountSuccesRate,
  Top10Student,
  WorstStudent,
  CountSuccesRateClasse,
  createTranscript,
  CalculerLenombreDevoirsRenduParClasse,
  deleteEvaluationByID

};
