const express = require('express');
const router = express.Router();
const {
  getActiveAcademicYear,
  createAcademicYear,
  updateAcademicYear,
  ADDHoliday,
  clearAcademicYears
} = require('../Controllers/AcademicYearControllers');


router.get('/academicyear/active/:schoolId', getActiveAcademicYear);
router.post('/academicyear/:schoolId', createAcademicYear);
router.put('/academicyear/:schoolId', updateAcademicYear);
router.post('/academicyear-addholidy/:schoolId',ADDHoliday );
router.delete('/clearacademicyear/:schoolId',clearAcademicYears )

module.exports = router;