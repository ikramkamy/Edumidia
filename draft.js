const express = require("express");
const bodyParser = require("body-parser");
const cors = require('cors');
const connectDB = require('./config/db');
const http = require('http');
const app = express();
const path = require('path'); // Added for serving static files

const server = http.createServer(app);
const io = require('socket.io')(server, {
  cors: {
    origin: '*', // adjust this in production
    methods: ['GET', 'POST']
  }
});
const env = require('dotenv');
const AdminRoutes = require('./Routes/AdminRoutes');
const ScheduleRoutes = require('./Routes/ScheduleRoutes');
const EvaluationRoutes = require('./Routes/EvaluationRoutes');
const Institutions = require('./Routes/InstitutionsRoutes');
const ParentsRoutes = require('./Routes/ParentsRoutes');
const TeacherRoutes = require("./Routes/TeacherRoutes");
const DevoirRoutes = require("./Routes/DevoirsRoutes");
const ClasseRoutes = require('./Routes/ClasseRoutes');
const StudentRoutes = require('./Routes/StudentRoutes');
const AppelsRoutes = require('./Routes/AbsenceRoutes');
const IncidentRoutes = require('./Routes/IncidentRoutes');
const MessagesRoutes = require('./Routes/MessagesRoutes');
const TeacherSchduleRoutes = require('./Routes/TeacherschedulesRouets');
const AlertRoutes = require('./Routes/AlertRouets');
const HistoriqueRoutes =require('./Routes/HistoriquesRoutes');
const CahierText=require('./Routes/CahierTextRoutes');
const RoleRoutes = require('./Routes/RoleRoutes')
env.config();
connectDB();

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

app.use(cors({ origin: "*" }));
app.use(bodyParser.json());
app.use(cors());

// Route for the root path ("/")
app.get('/', (req, res) => {
  res.send(`
 
  `);
});

// Application routes
app.use(AdminRoutes);
app.use(ScheduleRoutes);
app.use(EvaluationRoutes);
app.use(Institutions);
app.use(ParentsRoutes);
app.use(TeacherRoutes);
app.use(DevoirRoutes);
app.use(ClasseRoutes);
app.use(StudentRoutes);
app.use(AppelsRoutes);
app.use(IncidentRoutes);
app.use(MessagesRoutes);
app.use(TeacherSchduleRoutes);
app.use(AlertRoutes);
app.use(HistoriqueRoutes);
app.use(CahierText);
app.use(RoleRoutes);

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Use server.listen instead of app.listen to support socket.io
server.listen(process.env.PORT, () => {
  console.log(`Server edumidia is running on port ${process.env.PORT}`);
});
