import express from "express";
import { scrapeChapter, scrapeImage, fetchScrapeDetails, syncComics, searchComics, syncManuallyAdded, deleteComics, fetchDetails, toggleRecommendation, syncRecommendations, changeScrapeUrl } from "../controllers/scrape.controller.js";

const router = express.Router();

router.post("/scrape-chapter", scrapeChapter);
router.post("/scrape-image", scrapeImage);
router.post("/scrape-details", fetchScrapeDetails);
router.get("/sync", syncComics);
router.get("/title", searchComics);
router.get("/manually-added", syncManuallyAdded);
router.get("/details/:comicsId", fetchDetails);
router.get("/recommendations", syncRecommendations);
router.patch("/update-url/:id", changeScrapeUrl);
router.patch("/recommendations/:id/toggle", toggleRecommendation);
router.delete("/delete/:id", deleteComics);

export default router