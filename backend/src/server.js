import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import CONNECT_DB from "./config/db.js";
import socketIO from "./socket.js";

const PORT = process.env.PORT;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5174",
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.set("io", io);
io.on('connection', (socket) => socketIO(io, socket));

(async () => {
  try {
    await CONNECT_DB();
    server.listen(PORT, () => console.log(`Server started on PORT: `, PORT));
  } catch (err) {
    console.log("Server failed to start", err);
    process.exit(1);
  }
})();