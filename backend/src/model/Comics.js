import mongoose from "mongoose";

const comicsSchema = new mongoose.Schema({
  tag: String,
  tagId: String,
  data: {
    type: [{
      comicsId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    status: String,
    coverUrl: String,
    latestChapter: String,
    genres: [String],
    themes: [String],
    contentWarnings: [String],
    }],
    default: []
  }
}, { timestamps: true });

const Comics = mongoose.model("Comics", comicsSchema);

export default Comics;