
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const TeacherModel = require("../Models/TeacherModel");
const StudentModel = require("../Models/StudentsModel");
const ParentModel = require('../Models/ParentModel');
const AdminModel = require('../Models/AdminModel');


const roleModel = require('../Models/RoleModel');

const createRoleToAll = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
        // add all admin to role array 
        const adminslist = await Admin.find({});
        var admin_roles = adminslist.map((e) => {
            return {
                schoolId: schoolId,
                role: e.role,
                email: e.email,
                user_name: e.user_name
            }

        })
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);



        const parent_list = await Parent.find({});
        var parent_roles = parent_list.map((e) => {
            return {
                schoolId: schoolId,
                role: e.role,
                email: e.email,
                user_name: e.user_name
            }

        })

        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);

        const student_list = await Student.find({});
        var student_roles = student_list.map((e) => {
            return {
                schoolId: schoolId,
                role: e.role,
                email: e.email,
                user_name: e.user_name
            }

        })

        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);

        const teachers_list = await Teacher.find({});
        var teachers_roles = teachers_list.map((e) => {
            return {
                schoolId: schoolId,
                role: e.role,
                email: e.email,
                user_name: e.user_name
            }

        })

        //const add_many = await Role.create(admin_roles)
        //const add_parent =await Role.create(parent_roles)
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);




        const add_teachers = await Role.create(teachers_roles)
        const add_parents = await Role.create(parent_roles)
        const add_admins = await Role.create(admin_roles)
        const add_student = await Role.create(student_roles)
        res.status(201).json({
            //add_many,
            add_admins,
            add_parents,
            add_student,
            add_teachers,

            teachers_roles

        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }



}


const deleteAll = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);

        const response = await Role.deleteMany({});

        res.status(200).json({
            message: "All roles deleted successfully",
            deletedCount: response.deletedCount
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const getRoles = async (req, res) => {
    try {
        const { schoolId } = req.params;
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);
        const response = await Role.find({})

        res.status(200).json({
            response
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
const getRolesByemail = async (req, res) => {
    try {
        const { schoolId ,email} = req.params;
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);
        const response = await Role.find({email:email})

        res.status(200).json({
            response
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
const getRolesByRole = async (req, res) => {
    try {
        const { schoolId ,role} = req.params;
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);
        const response = await Role.find({role:role})

        res.status(200).json({
            response
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
const createdRoleForuser = async (req, res) => {
    try {
        const { schoolId, id } = req.params;
        const Admin = await getTenantModel(schoolId, "AdminModel", AdminModel);
        const Student = await getTenantModel(schoolId, "StudentModel", StudentModel);
        const Parent = await getTenantModel(schoolId, "ParentModel", ParentModel);
        const Teacher = await getTenantModel(schoolId, "TeacherModel", TeacherModel);
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);

        const teachers_list = await Teacher.find({_id: id});
        const student_list = await Student.find({_id: id});
        const adminslist = await Admin.find({ _id: id });
        const parent_list = await Parent.find({ _id: id });

        if (adminslist.length !=0) {
            // add all admin to role array 
            var admin_roles = adminslist.map((e) => {
                return {
                    schoolId: schoolId,
                    role: e.role,
                    email: e.email,
                    user_name: e.user_name
                }
           })
            const add_admins = await Role.create(admin_roles)
                res.status(201).json({
                    message:"Role Aadmin ajouté avec succès",
                    add_admins:add_admins,
                    adminslist:adminslist,
                })

        } else if (parent_list.length !=0) {
            var parent_roles = parent_list.map((e) => {
                return {
                    schoolId: schoolId,
                    role: e.role,
                    email: e.email,
                    user_name: e.user_name
                }

            })
            const add_parents = await Role.create(parent_roles)
                res.status(201).json({
                    message:"Role parent ajouté avec succès",
                    add_parents : add_parents 
                })
        } else if (student_list.length !=0) {

            var student_roles = student_list.map((e) => {
                return {
                    schoolId: schoolId,
                    role: e.role,
                    email: "",
                    user_name: e.user_name
                }

            })

            const add_student = await Role.create(student_roles)
                res.status(201).json({
                    message:"Role élève ajouté avec succès",
                    add_student: add_student
                })

        } else if (teachers_list.length !=0) {

            var teachers_roles = teachers_list.map((e) => {
                return {
                    schoolId: schoolId,
                    role: e.role,
                    email: e.email,
                    user_name: e.user_name
                }

            })

            const add_teachers = await Role.create(teachers_roles)
                
                res.status(201).json({
                    message:"Role prof ajouté avec succès",
                    add_teachers : add_teachers
                })
        }

        //const add_many = await Role.create(admin_roles)
        //const add_parent =await Role.create(parent_roles)
   
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }

}

const DeleteRoleById = async (req,res) =>{
    try {
        const { schoolId ,id } = req.params;
        const Role = await getTenantModel(schoolId, "roleModel", roleModel);

       const response = await Role.deleteOne({ _id: id });

        res.status(200).json({
            message: "un roles deleted successfully",
            deletedCount: response.deletedCount
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}
module.exports = {
    createRoleToAll,
    deleteAll,
    getRoles, 
    getRolesByemail,
    createdRoleForuser,
    getRolesByRole,
    DeleteRoleById,
    getRolesByemail
}