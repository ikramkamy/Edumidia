const AcademicYearModel = require('../Models/AcademicYearSchema');
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");




exports.getActiveAcademicYear = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const AcademicYear = await getTenantModel(schoolId, "AcademicYearModel", AcademicYearModel)
        const activeYear = await AcademicYear.findOne({ isActive: true });
        if (!activeYear) {
            return res.status(404).json({ message: 'Aucune année scolaire active trouvée.' });
        }
        res.status(200).json(activeYear);
    } catch (error) {
        res.status(500).json({ message: 'Erreur interne du serveur', error: error.message });
    }
};

exports.createAcademicYear = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const AcademicYear = await getTenantModel(schoolId, "AcademicYearModel", AcademicYearModel)

        const { schoolYear, trimesters, holidays } = req.body;

        if (!trimesters || trimesters.length !== 3) {
            return res.status(400).json({ message: '3 trimestres requis.' });
        }
        if (!holidays || holidays.length !== 3) {
            return res.status(400).json({ message: '3 périodes de vacances requises.' });
        }

        if (req.body.isActive) {
            await AcademicYear.updateMany({ isActive: true }, { isActive: false });
        }

        const newYear = await AcademicYear.create({ schoolYear, trimesters, holidays, isActive: req.body.isActive });

        res.status(201).json(newYear);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
               message: 'Cette année scolaire existe déjà.',
               err:error.message

             });
        }
        res.status(500).json({ message: 'Erreur lors de la création de l’année scolaire', error: error.message });
    }
};

exports.updateAcademicYear = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const AcademicYear = await getTenantModel(schoolId, "AcademicYearModel", AcademicYearModel);

    const { schoolYear, trimesters, holidays, isActive } = req.body;

    if (!schoolYear) {
      return res.status(400).json({ message: 'Le champ schoolYear est requis.' });
    }

    if (!trimesters || trimesters.length !== 3) {
      return res.status(400).json({ message: '3 trimestres requis.' });
    }
    if (!holidays || holidays.length !== 3) {
      return res.status(400).json({ message: '3 périodes de vacances requises.' });
    }

    if (isActive) {
      await AcademicYear.updateMany({ isActive: true }, { isActive: false });
    }

    const updatedYear = await AcademicYear.findOneAndUpdate(
      { schoolYear },
      { trimesters, holidays, isActive },
      { new: true, runValidators: true }
    );

    if (!updatedYear) {
      return res.status(404).json({ message: 'Aucune année scolaire trouvée avec ce schoolYear.' });
    }

    res.status(200).json(updatedYear);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Une autre année scolaire avec ce nom existe déjà.' });
    }
    res.status(500).json({ message: 'Erreur lors de la mise à jour de l’année scolaire', error: error.message });
  }
};

exports.ADDHoliday = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const AcademicYear = await getTenantModel(schoolId, "AcademicYearModel", AcademicYearModel);

    const { schoolYear } = req.body;
    const {name, startDate, endDate } = req.body.holiday;

    if (!schoolYear) {
      return res.status(400).json({ message: 'Le champ schoolYear est requis.' });
    }
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Les dates de début et de fin de la période de vacances sont requises.' });
    }

    const yearDoc = await AcademicYear.findOne({ schoolYear });
    if (!yearDoc) {
      return res.status(404).json({ message: 'Aucune année scolaire trouvée avec ce schoolYear.' });
    }

    if (false) {
      return res.status(400).json({ message: 'Impossible d’ajouter une période de vacances : le nombre maximum (3) est déjà atteint.' });
    }

    const updatedYear = await AcademicYear.findOneAndUpdate(
      { schoolYear },
      { $push: { holidays: {name:name, startDate: new Date(startDate), endDate: new Date(endDate) } } },
      { new: true }
    );

    res.status(200).json(updatedYear);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de l’ajout de la période de vacances', error: error.message });
  }
};


exports.clearAcademicYears = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const AcademicYear = await getTenantModel(schoolId, "AcademicYearModel", AcademicYearModel);

    const result = await AcademicYear.deleteMany({});

    res.status(200).json({
      message: 'Collection des années scolaires vidée avec succès.',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la suppression de toutes les années scolaires',
      error: error.message
    });
  }
};
