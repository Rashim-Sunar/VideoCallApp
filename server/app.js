const express = require('express');
const bodyParser = require('body-parser');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(bodyParser.json());

// Create a single HTTP server
const server = http.createServer(app);

// Attach socket.io to the same server
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],// change this to your frontend URL in production
    methods: ["GET", "POST"]
  }
});

app.get("/", (req, res) => {
    res.send("Hello world");
})

const emailToSocketMapping = new Map();
const socketToEmailMapping = new Map();

io.on("connection", (socket) => {
  console.log("New connection: ", socket.id);

  socket.on('join-room', (data) => {
    const { roomId, emailId } = data;
    console.log("User", emailId, "Joined", roomId);

    emailToSocketMapping.set(emailId, socket.id);
    socketToEmailMapping.set(socket.id, emailId);
    socket.join(roomId);

    socket.emit("joined-room", { roomId });
    socket.broadcast.to(roomId).emit('user-joined', { emailId });
  });

  socket.on('call-user', (data) => {
    const { emailId, offer } = data;
    const fromEmail = socketToEmailMapping.get(socket.id);
    const socketId = emailToSocketMapping.get(emailId);

    socket.to(socketId).emit('incoming-call', { from: fromEmail, offer });
  });

  socket.on('call-accepted', (data) => {
    const { emailId, ans } = data;
    const socketId = emailToSocketMapping.get(emailId);
    socket.to(socketId).emit('call-accepted', { ans });
  });
});

server.listen(8000, () => {
  console.log("Server running at http://localhost:8000");
});
