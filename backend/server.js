import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';

const app = express();
const server = createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

const ROOM = "group"

app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});

io.on('connection', (socket) => {

  socket.on("joinRoom", async (userName) => {
    socket.data.userName = userName

    await socket.join(ROOM)

    socket.to(ROOM).emit("roomNotice", userName)
  })

  socket.on("chatMessage", (msg) => {
    socket.to(ROOM).emit("chatMessage", msg)
  })

  socket.on("typing", (userName) => {
    socket.to(ROOM).emit("typing", userName)
  })

  socket.on("stopTyping", (userName) => {
    socket.to(ROOM).emit("stopTyping", userName)
  })

  socket.on("disconnect", () => {
    const userName = socket.data.userName

    if (userName) {
      socket.to(ROOM).emit("userLeft", userName)
    }
  })
});

server.listen(3000, () => {
  console.log('server running at http://localhost:3000');
});