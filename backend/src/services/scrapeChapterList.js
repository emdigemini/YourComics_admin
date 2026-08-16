import axios from "axios";
import ChapterList from "../model/ChapterList.js";
import * as cheerio from "cheerio";
import ScrapedData from "../model/ScrapedData.js";

async function scrapeChapterList(urlToScrape, id, limit) {
  if (!id) 
    return console.log("COMICS ID IS UNDEFINED!");
  if (!urlToScrape) 
    return console.log("URL IS UNDEFINED!");

  const { data } = await axios.get(urlToScrape);

  const $ = cheerio.load(data);
  const chapterNums = [];
  const chapterTitles = [];
  const publishDates = [];

  $(".chapters .chapter a").each((index, el) => {
    if(index >= limit) return;

    const text = $(el).text().trim();
    const match = text.match(/^Chapter\s+([\d.]+)(?::\s*(.+))?$/);

    if (match) {
      const chapterNumber = Number(match[1]);
      const chapterTitle = match[2] || "";

      chapterNums.push(chapterNumber);
      chapterTitles.push(chapterTitle);
    }
  });

  $(".update_time").each((index, el) => {
    if(index >= limit) return;
    publishDates.push($(el).text().trim());
  });
  
  const scrapeData = chapterNums.map((chapter, index) => ({
    comicsId: id,
    chapterId: crypto.randomUUID(),
    chapter, 
    title: chapterTitles[index] || "",
    publishAt: publishDates[index],
  }));

  const existingChapters = await ChapterList.find({
    comicsId: id,
    chapter: { $in: scrapeData.map(data => data.chapter) }
  }).select("chapter -_id");

  const existingSet = new Set(
    existingChapters.map(data => data.chapter)
  );

  const newChapters = scrapeData.filter(
    data => !existingSet.has(data.chapter)
  );

  if (newChapters.length === 0) {
    return { text: "No new chapters to scrape." };
  }

  // console.log("chapters:", chapterNums.length)
  // console.log("title:", chapterTitles.length)
  // console.log("publishAt:", publishDates.length)

  await ScrapedData.findOneAndUpdate(
    { comicsId: id },
    { 
      isScraped: true, 
      scrapeState: 'active', 
    },
    { returnDocument: 'after' }
  );

  const operations = newChapters.map((chapter) => ({
    updateOne: {
      filter: {
        comicsId: chapter.comicsId,
        chapter: chapter.chapter,
      },
      update: {
        $set: {
          title: chapter.title,
          publishAt: chapter.publishAt,
        },
        $setOnInsert: {
          comicsId: chapter.comicsId,
          chapter: chapter.chapter,
          chapterId: crypto.randomUUID(),
        }
      },
      upsert: true,
    },
  }));

  const result = await ChapterList.bulkWrite(operations);
  return {
    text: "CHAPTER/s STORED SUCCESSFULLY!",
    new: result.upsertedCount
  };
}

export default scrapeChapterList