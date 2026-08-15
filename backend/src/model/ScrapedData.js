import mongoose from "mongoose";

const scrapedSchema = new mongoose.Schema({
  comicsId: {
    type: String,
    unique: true,
    required: true
  },
  title: String,
  altTitles: [String],
  status: String,
  description: String,
  coverUrl: {
    type: String,
    default: '',
  },
  genres: [String],
  themes: [String],
  contentWarnings: [String],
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
  isRecommended: {
    type: Boolean,
    default: false,
  },
  chapterNumSrc: {
    type: String,
    default: '',
    match: /^https:\/\//
  },
  chapterPageSrc: {
    type: String,
    default: '' ,
    match: /^https:\/\//
  },
  rank: Number
}, { timestamps: true });



const ScrapedData = mongoose.model('ScrapedData', scrapedSchema);

export default ScrapedData