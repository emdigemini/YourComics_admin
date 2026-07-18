import express from "express";
import { fetchByTags, fetchById } from "../controllers/mangadex.controller.js";

const router = express.Router();

router.get("/tags", fetchByTags);
router.post("/manual-add", fetchById);

export default router