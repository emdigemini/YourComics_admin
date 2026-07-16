import mongoose from "mongoose";

const scrapedSchema = new mongoose.Schema({
  comicsId: {
    type: String,
    required: true
  },
  title: String,
  status: String,
  genres: [String],
  isScraped: {
    type: Boolean,
    default: false
  },
  scrapeState: {
    type: String,
    default: ''
  },
  chapters: {
    type: Number,
    default: 0
  },
  readable: {
    type: Number,
    default: 0
  },
  manuallyAdded: {
    type: Boolean,
    default: false
  },
  rank: Number
}, { timestamps: true });

const ScrapedData = mongoose.model('ScrapedData', scrapedSchema);

export default ScrapedData