import mongoose from "mongoose"

const chapterListSchema = new mongoose.Schema({
  chapterId: {
    type: String,
    required: true
  },
  comicsId: {
    type: String,
    unique: true,
    required: true
  },
  chapter: {
    type: Number,
    required: true
  },
  title: String,
  publishAt: String
}, { timestamps: true });

const ChapterList = mongoose.model("ChapterList", chapterListSchema);

export default ChapterList

