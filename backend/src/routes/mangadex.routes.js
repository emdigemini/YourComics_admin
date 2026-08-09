import express from "express";
import { fetchByTags, fetchById } from "../controllers/mangadex.controller.js";
import saveSourceUrl from "../services/saveSourceUrl.js";

const router = express.Router();

router.get("/tags", fetchByTags);
router.post("/manual-add", fetchById);
router.post("/save-url", async (req, res) => {
  const { sourceUrl } = req.body;
  saveSourceUrl(sourceUrl)
    .then(() => {
      console.log("Scraping finished!");
    })
    .catch((error) => {
      console.error("Scraping failed:", error);
    });

  res.json({
    message: "Scraping source URLs started",
  });
});

export default router