import express from "express";
import { scrapeChapter, scrapeImage, syncComics, searchComics, syncManuallyAdded, deleteComics, fetchDetails } from "../controllers/scrape.controller.js";

const router = express.Router();

router.post("/scrape-chapter", scrapeChapter);
router.post("/scrape-image", scrapeImage);
router.get("/sync", syncComics);
router.get("/title", searchComics);
router.get("/manually-added", syncManuallyAdded);
router.delete("/delete/:id", deleteComics);
router.get("/details/:comicsId", fetchDetails);

export default router