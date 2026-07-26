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

  // return console.log(scrapeData)

  // console.log("chapters:", chapterNums.length)
  // console.log("title:", chapterTitles.length)
  // console.log("publishAt:", publishDates.length)

  await ScrapedData.findOneAndUpdate(
    { comicsId: id },
    { 
      isScraped: true, 
      scrapeState: 'active', 
      chapters: chapterNums.length
    },
    { returnDocument: 'after' }
  );

  const operations = scrapeData.map((chapter) => ({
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

  await ChapterList.bulkWrite(operations);
  return "CHAPTER LISTS STORED SUCCESSFULLY!";
}

export default scrapeChapterList