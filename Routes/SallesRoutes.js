const express = require("express");
const router = express.Router();
const {
  getAllSalles,
  getSalleById,
  createSalle,
  updateSalle,
  deleteSalle
} = require("../Controllers/SalleControllers");

router.get("/:schoolId/salles", getAllSalles);
router.get("/:schoolId/salles/:id", getSalleById);
router.post("/salles/:schoolId/", createSalle);
router.put("/:schoolId/salles/:id", updateSalle);
router.delete("/:schoolId/salles/:id", deleteSalle);

module.exports = router;
