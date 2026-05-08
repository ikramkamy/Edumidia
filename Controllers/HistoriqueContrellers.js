const HistoriqueModel = require('../Models/HistoriqueModel');
const LogsModel = require("../Models/Logs");
const activityModel = require('../Models/ActivitiesModel');
const AlertModel = require("../Models/Alerts");
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");

const getAlleHistorique = async (req, res) => {
    const { schoolId } = req.params;
    const Historique = await getTenantModel(schoolId, "HistoriqueModel", HistoriqueModel);

    try {
        const response = await Historique.find({ schoolId: schoolId }).sort({ createdAt: -1 });
        res.status(200).json({ response });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des historiques." });
    }
};
const getAlleHistoriqueLogs = async (req, res) => {
    const { schoolId } = req.params;
    const Log = await getTenantModel(schoolId, "LogsModel", LogsModel);

    try {
        const response = await Log.find().sort({ createdAt: -1 });
        res.status(200).json({ response });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des historiques." });
    }
};
const getAllActivities = async (req, res) => {
    const { schoolId } = req.params;
    const Activity = await getTenantModel(schoolId, "activityModel", activityModel);
    try {
        const response = await Activity.find().sort({ createdAt: -1 });
        res.status(200).json({ response });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des activités." });
    }
};
const getKPIHistoriques = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const Historique = await getTenantModel(schoolId, "HistoriqueModel", HistoriqueModel);
        const Log = await getTenantModel(schoolId, "LogsModel", LogsModel);
        const Activity = await getTenantModel(schoolId, "activityModel", activityModel);
        const Alert = await getTenantModel(schoolId, "AlertModel", AlertModel);
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        const [
            totalHistorique,
            totalLogs,
            totalActivities,
            echecs,
            actifs,
            alerts,
        ] = await Promise.all([
            Historique.countDocuments?.() ?? Historique.count(),
            Log.countDocuments?.() ?? Log.count(),
            Activity.countDocuments?.() ?? Activity.count(),
            Log.countDocuments?.({ Epic: "echec" }) ?? Log.count(),
            Log.countDocuments?.({ Epic: "login" }) ?? Log.count(),
            Alert.countDocuments?.() ?? Alert.count(),
        ]);
        const [
            todayHistorique,
            todayLogs,
            todayActivities
        ] = await Promise.all([
            Historique.countDocuments
                ? Historique.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } })
                : Historique.count({ where: { createdAt: { between: [startOfDay, endOfDay] } } }),

            Log.countDocuments
                ? Log.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } })
                : Log.count({ where: { createdAt: { between: [startOfDay, endOfDay] } } }),

            Activity.countDocuments
                ? Activity.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } })
                : Activity.count({ where: { createdAt: { between: [startOfDay, endOfDay] } } })
        ]);
        res.status(200).json({
            total: totalHistorique + totalLogs + totalActivities,
            echecs: echecs,
            actifs: actifs,
            alerts:alerts,
            todayTotal: todayHistorique + todayLogs + todayActivities,
            details: {
                global: {
                    historique: totalHistorique,
                    logs: totalLogs,
                    activities: totalActivities
                },
                today: {
                    historique: todayHistorique,
                    logs: todayLogs,
                    activities: todayActivities
                }
            }
        });
    } catch (error) {
        console.error("KPI error:", error);
        res.status(500).json({ message: error.message });
    }
};
module.exports = {
    getAlleHistorique,
    getAlleHistoriqueLogs,
    getKPIHistoriques,
    getAllActivities
}