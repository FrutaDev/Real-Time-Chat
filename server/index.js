const express = require("express");
const { Server } = require("socket.io");
const { createServer } = require("node:http");

const app = express();
const server = createServer(app);
const io = new Server(server, {
    connectionStateRecovery: {}
});

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

const rooms = {};


io.on("connection", (socket) => {
    console.log("a user connected");

    socket.on("disconnect", () => {
        console.log("user disconnected");
    });

    socket.on("new-user", (roomName, name) => {
        socket.join(roomName);
        rooms[roomName].users[socket.id] = name;
        socket.to(roomName).emit("user-connected", name);
    });

    socket.on("chat message", ({ msg, name, roomName }) => {
        rooms[roomName].users[socket.id] = { ...rooms[roomName].users[socket.id], msg, name };
        io.to(roomName).emit("chat message", { msg, name, roomName });
    });
    socket.on("create room", (roomName) => {
        console.log("creando habitacion", roomName);
        rooms[roomName] = { users: {} };
        io.emit("create room", roomName);
    });
});

app.get("/", (req, res) => {
    res.render("index", { rooms: rooms });
});

app.get("/:room", (req, res) => {
    const roomName = req.params.room;

    res.render("room", { roomName: roomName });
});

app.post("/create-room", (req, res) => {
    const roomName = req.body.room;
    if (!rooms[roomName]) {
        rooms[roomName] = { users: {} };
    }
    res.redirect(`/${roomName}`);
});

server.listen(3000, () => {
    console.log("listening on http://127.0.0.1:3000/");
});