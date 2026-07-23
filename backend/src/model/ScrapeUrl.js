import mongoose from "mongoose";

const ScrapeUrlSchema = new mongoose.Schema({
  comicsId: {
    type: String,
    required: true
  },
  chapterUrl: {
    type: String,
    default: ''
  },
  imageUrl: {
    type: String,
    default: ''
  }
}, { timestamps: true });

const ScrapeUrl = mongoose.model("ScrapeUrl", ScrapeUrlSchema);

export default ScrapeUrl