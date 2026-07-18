import "dotenv/config";
import express from "express";
import cors from "cors";
import scrapeRoutes from "./routes/scrape.routes.js";
import mangaDex from "./routes/mangadex.routes.js";
import { EventEmitter } from "node:events";

EventEmitter.defaultMaxListeners = 20;

const app = express();
app.use(express.json());

app.use(cors({
  origin: "http://localhost:5174",
  withCredentials: true
}));

app.use('/api/comics', scrapeRoutes);
app.use('/api/mangadex', mangaDex);

export default app