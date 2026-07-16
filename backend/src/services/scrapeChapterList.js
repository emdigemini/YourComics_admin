import axios from "axios";
import ChapterList from "../model/ChapterList.js";
import * as cheerio from "cheerio";

// const id = "304ceac3-8cdb-4fe7-acf7-2b6ff7a60613";
// const urlToScrape = "https://mangakatana.com/manga/attack-on-titan.842";
async function scrapeChapterList(urlToScrape, id) {
  if (!id) 
    return console.log("COMICS ID IS UNDEFINED!");
  if (!urlToScrape) 
    return console.log("URL IS UNDEFINED!");

  const { data } = await axios.get(urlToScrape);

  const $ = cheerio.load(data);
  const chapterNums = [];
  const chapterTitles = [];
  const publishDates = [];
  const limit = 150;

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

  const chapterExists = await ChapterList.findOne({ comicsId: id });
  if (chapterExists) {
    await ChapterList.deleteMany({ comicsId: id });
    await ChapterList.insertMany(scrapeData);

    if (await storeChapterList(scrapeData)) {
      return "CHAPTER LISTS SUCCESSFULLY UPDATED!";
    } else {
      return "FAILED TO UPDATE CHAPTER LISTS!";
    }

    return;
  }

  if (await storeChapterList(scrapeData)) {
    return "CHAPTER LISTS STORED SUCCESSFULLY!";
  } else {
    return "FAILED TO STORE CHAPTER LISTS!";
  }
}

async function storeChapterList(data) {
  try {
    if (data.length === 0)
      return console.log("NO DATA TO STORE!");
    await ChapterList.create(data);
    return true;
  } catch (err) {
    console.log("Failed to store chapter lists", err);
    return false;
  }
}

export default scrapeChapterList