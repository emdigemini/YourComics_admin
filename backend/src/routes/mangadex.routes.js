import express from "express";
import { fetchByTags, fetchById } from "../controllers/mangadex.controller.js";

const router = express.Router();

router.get("/tags", fetchByTags);
router.get("/:id", fetchById);

export default router