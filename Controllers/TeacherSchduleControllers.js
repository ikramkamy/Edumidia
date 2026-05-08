const TeachersschedulesModel = require('../Models/TeacherScheduleModel')
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");


const getTeacherScedule = async(req,res)=>{
try {

     const {schoolId} =req.params;
    const TeacherSchedule = await getTenantModel(schoolId, "TeachersschedulesModel", TeachersschedulesModel);
    const planning_prof= await TeacherSchedule.findOne({teacher:req.params.id})
    console.log('planning_prof',planning_prof)
    if (!planning_prof) res.status(400).json("Aucun planning trouvé")

        res.status(200).json({planning_prof})
} catch (error) {
     res.status(400).json(error)
}
}
//the creation of the teacher's schedule is in generateTeacherscheduele function , it uses the student's scheduels to get it done.


module.exports={
getTeacherScedule,
}