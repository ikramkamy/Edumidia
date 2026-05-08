const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const isAdmin = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Non autorisé, token manquant" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        //tout ce qu'un admin peut faire le super admin peut le faire
        if (decoded.user.role !== "admin" && decoded.user.role !== "super admin" ) {
            return res.status(403).json({ message: "Accès refusé, vous n'êtes pas administrateur" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token invalide", error: error.message });
    }
};

const isSuperAdmin = (req,res, next) =>{
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer")) {
        return res.status(401).json({ message: "Non autorisé, token manquant" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("decoded",decoded.user)
        if (decoded.user.role !== "super admin") {
            return res.status(403).json({ message: "Accès refusé, vous n'êtes pas administrateur" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token invalide", error: error.message });
    } 
}
const isParent = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Non autorisé, token manquant" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.user.role !== "parent") {
            return res.status(403).json({ message: "Accès refusé, vous n'êtes pas administrateur" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token invalide", error: error.message });
    }
};
const isTeacher = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Non autorisé, token manquant" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded.user.role !== "teacher") {
            return res.status(403).json({ message: "Accès refusé, vous n'êtes pas un prof" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token invalide", error: error.message });
    }
};
const isStudent = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Non autorisé, token manquant" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.user.role !== "student") {
            return res.status(403).json({ message: "Accès refusé, vous n'êtes pas administrateur" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token invalide", error: error.message });
    }
};

const isValidUser = (req, res, next) =>{
  const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Non autorisé, token manquant" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.user.role !== "student" && decoded.user.role !== "parent" && decoded.user.role !== "admin" && decoded.user.role !== "teacher" && decoded.user.role !== "super admin") {
            return res.status(403).json({ message: "Accès refusé, vous n'êtes pas autorisé" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token invalide", error: error.message });
    }   
}
module.exports = { isAdmin ,isParent, isTeacher, isStudent , isValidUser,isSuperAdmin};