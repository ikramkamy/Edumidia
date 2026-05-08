// socket.js
const { Server } = require("socket.io");

const userSockets = new Map(); // keep track of sockets per user
let io; // global reference

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*", // adjust for your frontend domain
      methods: ["GET", "POST" ,"PUT", "DELETE"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 Client connected:", socket.id);

    socket.on("register-user", (userId) => {
      if (!userSockets.has(userId)) {
        userSockets.set(userId, []);
      }
      userSockets.get(userId).push(socket.id);

      console.log(`✅ User ${userId} registered with socket ${socket.id}`);
    });

    socket.on("disconnect", () => {
      for (let [userId, sockets] of userSockets) {
        userSockets.set(
          userId,
          sockets.filter((id) => id !== socket.id)
        );
        if (userSockets.get(userId).length === 0) {
          userSockets.delete(userId);
        }
      }
      console.log("❌ Socket disconnected:", socket.id);
    });
  });

  return io;
}

// Utility to send a notification
function sendNotificationClient(userId, notification) {
  const sockets = userSockets.get(userId);
  if (sockets && io) {
    sockets.forEach((sid) => {
      io.to(sid).emit("message", notification);
    });
  }
}
function sendNotificationClientMessage(userId, notification) {
  const sockets = userSockets.get(userId);
  if (sockets && io) {
    sockets.forEach((sid) => {
      io.to(sid).emit("notifications-message", notification);
    });
  }
}
function sendNotificationAdmin(notification) {
  if (io) {
    io.to("admins").emit("notifications", notification);
    console.log("📢 Sent admin notification:", notification);
  }
}
// Utility to send a notification
function sendNotificationClientUpdate(userId, notification) {
  const sockets = userSockets.get(userId);
  if (sockets && io) {
    sockets.forEach((sid) => {
      io.to(sid).emit("notification-message", notification);
    });
  }
}


module.exports = { initSocket, sendNotificationClient 
    ,sendNotificationClientUpdate,sendNotificationAdmin,
    sendNotificationClientMessage


};
