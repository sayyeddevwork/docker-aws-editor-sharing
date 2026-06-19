import express from "express";
import http from "http";
import { Server } from "socket.io";
import { YSocketIO } from "y-socket.io/dist/server";
import { healthCheckRouter } from "./routers/index.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/health", healthCheckRouter);
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const ySocketIO = new YSocketIO(io);
await ySocketIO.initialize();

io.on("connection", (socket) => {
  console.log("A user connected: " + socket.id);
  ySocketIO.handleConnection(socket);
  socket.on("disconnect", () => {
    console.log("User disconnected: " + socket.id);
  });
});

export default server;
