import axios from "axios";
import ChapterImage from "../model/ChapterImage.js";
import ChapterList from "../model/ChapterList.js";
import * as cheerio from "cheerio";

// const urlImage = "https://mangakatana.com/manga/attack-on-titan.842/c";
// const comicsId = "304ceac3-8cdb-4fe7-acf7-2b6ff7a60613";
async function scrapeChapterImage(urlImage, comicsId, page) {
  const limit = 50;
  const offset = (page - 1) * limit;

  const isChapterExists = await ChapterList.find({ comicsId })
    .sort({ chapter: -1 }).limit(limit).skip(offset);
  if (isChapterExists.length === 0)
    return console.log("No Chapter available.");

  const results = [];

  for (let i = 0; i < isChapterExists.length; i += 10) {
    const batch = isChapterExists.slice(i, i + 10);

    const res = await Promise.all(
      batch.map(async (ch) =>
        (await axios.get(`${urlImage}${ch.chapter}`)).data
      )
    );

    results.push(...res);
  }

  const allImages = results.map((html) => {
    const match = html.match(/var\s+thzq\s*=\s*(\[[\s\S]*?\]);/);
    if (!match) return [];
    return Function(`return ${match[1]}`)();
  });

  const isSuccess = await Promise.all(
    isChapterExists.map((ch, idx) =>
      storeChapterImage(ch.comicsId, ch._id, ch.chapter, allImages[idx])
    )
  );

  const success = isSuccess.filter(Boolean).length;
  const failed = isSuccess.length - success;

  return `Done. Success: ${success}, Failed: ${failed}`;
}

async function storeChapterImage(comicsId, chapterId, chapter, cImages) {
  try {
    await ChapterImage.findOneAndUpdate(
      { comicsId, chapterId, chapter },
      { $set: { cImages } },
      { upsert: true, returnDocument: 'after' }
    );
    return true;
  } catch (err) {
    console.log("Failed to store chapter images for", chapterId, err.message);
    return false;
  }
}

export default scrapeChapterImage