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
  console.log('a user connected', socket.id);

  socket.on("joinRoom", async (userName) => {
    console.log(`${userName} has joined the group`)

    await socket.join(ROOM)

    socket.to(ROOM).emit("roomNotice", userName)
  })

  socket.on("chatMessage", (msg) => {
    socket.to(ROOM).emit("chatMessage", msg)
  })
});

server.listen(3000, () => {
  console.log('server running at http://localhost:3000');
});