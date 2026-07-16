import express from "express";
import { scrapeChapter, scrapeImage, syncComics } from "../controllers/scrape.controller.js";

const router = express.Router();

router.post("/scrape-chapter", scrapeChapter);
router.post("/scrape-image", scrapeImage);
router.get("/sync", syncComics);

export default router