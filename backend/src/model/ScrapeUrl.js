import mongoose from "mongoose";

const ScrapeUrlSchema = new mongoose.Schema({
  comicsId: {
    type: String,
    unique: true,
    required: true
  },
  chapterUrl: {
    type: String,
    default: ''
  },
  pageUrl: {
    type: String,
    default: ''
  }
}, { timestamps: true });

const ScrapeUrl = mongoose.model("ScrapeUrl", ScrapeUrlSchema);

export default ScrapeUrl