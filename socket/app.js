import { Server } from "socket.io";

const io = new Server({
  cors: {
    origin: "http://localhost:5174",
  },
});

let onlineUser = [];

const addNewUser = (userId, socketId) => {
  const userExists = onlineUser.find((user) => user.userId === userId);
  if (!userExists) {
    onlineUser.push({ userId, socketId });
  }
};

const removeUser = (socketId) => {
  onlineUser = onlineUser.filter((user) => user.socketId !== socketId);
};

const getUser = (userId) => {
  return onlineUser.find((user) => user.userId === userId);
};

io.on("connection", (socket) => {
  socket.on("newUser", (userId) => {
    addNewUser(userId, socket.id);
  });

  socket.on("sendMessage", ({ receiverId, data }) => {
    const receiver = getUser(receiverId);
    io.to(receiver.socketId).emit("getMessage", data);
  });

  socket.on("disconnect", () => {
    removeUser(socket.id);
  });
});

io.listen("4001");
// app.js
// import { createServer } from "http";
// import { Server } from "socket.io";

// const PORT = process.env.PORT || 4001;

// // Create HTTP server
// const httpServer = createServer();

// // Attach Socket.IO to the HTTP server
// const io = new Server(httpServer, {
//   cors: {
//     origin: "http://localhost:5174", // Adjust as needed
//   },
// });

// // Track online users
// let onlineUser = [];

// const addNewUser = (userId, socketId) => {
//   const userExists = onlineUser.find((user) => user.userId === userId);
//   if (!userExists) {
//     onlineUser.push({ userId, socketId });
//   }
// };

// const removeUser = (socketId) => {
//   onlineUser = onlineUser.filter((user) => user.socketId !== socketId);
// };

// const getUser = (userId) => {
//   return onlineUser.find((user) => user.userId === userId);
// };

// // Socket.IO connection handler
// io.on("connection", (socket) => {
//   console.log(`🔌 New connection: ${socket.id}`);

//   socket.on("newUser", (userId) => {
//     addNewUser(userId, socket.id);
//     console.log(`✅ User ${userId} connected`);
//   });

//   socket.on("sendMessage", ({ receiverId, data }) => {
//     const receiver = getUser(receiverId);
//     if (receiver) {
//       io.to(receiver.socketId).emit("getMessage", data);
//     }
//   });

//   socket.on("disconnect", () => {
//     removeUser(socket.id);
//     console.log(`❌ Disconnected: ${socket.id}`);
//   });
// });

// // Start the server
// httpServer.listen(PORT, () => {
//   console.log(`🚀 Socket.IO server running on port ${PORT}`);
// });
