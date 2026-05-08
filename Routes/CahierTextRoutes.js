const express = require("express");
const router = express.Router();
const {
  createCahierText,
  getAllCahierTexts,
  getCahierTextById,
  updateCahierText,
  deleteCahierText,
  getCahierTextProf,
  getCahierTextPrent
} = require("../Controllers/CahierTextControllers");


router.post("/cahier-text/:schoolId", createCahierText);

router.post("/cahier-text/profs/:schoolId", getCahierTextProf);
router.post("/cahier-text/parent/:schoolId", getCahierTextPrent);




router.get("/cahier-text/:schoolId", getAllCahierTexts);


router.get("/cahier-text/:id/:schoolId", getCahierTextById);


router.put("/cahier-text/:id/:schoolId", updateCahierText);


router.delete("/cahier-text/:id/:schoolId", deleteCahierText);

module.exports = router;
