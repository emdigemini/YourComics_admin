import mongoose from "mongoose"

const chapterImageSchema = new mongoose.Schema({
  comicsId: {
    type: String,
    required: true
  },
  chapterId: {
    type: String,
    required: true
  },
  chapter: Number,
  cImages: {
    type: [String],
    required: true
  }
}, { timestamps: true });

const ChapterImage = mongoose.model("ChapterImage", chapterImageSchema);

export default ChapterImage