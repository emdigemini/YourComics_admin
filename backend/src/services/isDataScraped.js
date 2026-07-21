import ScrapedData from "../model/ScrapedData.js";
import ChapterList from "../model/ChapterList.js";
import ChapterImage from "../model/ChapterImage.js";

async function isDataScraped(data) {
  const result = await Promise.all(
    data.map(async (manga, index) => {
      const hasChapters = await ChapterList.exists({ comicsId: manga.comicsId });
      const hasImages = await ChapterImage.exists({ comicsId: manga.comicsId });

      let isScraped = false;
      let chapters = 0;
      if (hasChapters) {
        isScraped = true;
        chapters = await ChapterList.countDocuments({ comicsId: manga.comicsId });
      }

      let readable = 0;
      if (hasImages) {
        readable = await ChapterImage.countDocuments({ comicsId: manga.comicsId });
      }

      return {
        comicsId: manga.comicsId,
        chapters,
        readable,
        isScraped
      };
    })
  );

  const operations = result.map((comic) => ({
    updateOne: {
      filter: { comicsId: comic.comicsId },
      update: {
        $set: comic,
      },
      upsert: true,
    },
  }));

  const bulkResult = await ScrapedData.bulkWrite(operations);
};

export default isDataScraped