import scrapeChapterList from "../services/scrapeChapterList.js";
import scrapeChapterImage from "../services/scrapeChapterImage.js";
import ScrapedData from "../model/ScrapedData.js";
import ChapterList from "../model/ChapterList.js";
import ChapterImage from "../model/ChapterImage.js";
import isDataScraped from "../services/isDataScraped.js";
import ScrapeUrl from "../model/ScrapeUrl.js";

export const scrapeChapter = async (req, res) => {
  try {
    const { limit } = req.query;
    const { url, comicsId } = req.body;
    if (!url || !comicsId || !limit)
      return res.status(400).json({ message: "All fields are required." });
    const message = await scrapeChapterList(url, comicsId, limit);
    res.status(200).json({ message });
  } catch (err) {
    console.log("Error in scrapeChapter controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const scrapeImage = async (req, res) => {
  try {
    const { url, comicsId, missing, socketId } = req.body;
    if (!url || !comicsId)
      return res.status(400).json({ message: "All fields are required." });

    if (missing === 0)
      return res.status(400).json({ message: "There's no data to scrape." })

    const message = await scrapeChapterImage(url, comicsId, missing, req.app.get("io"), socketId);

    res.json(message);
  } catch (err) {
    console.log("Error in scrapeImage controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const fetchScrapeDetails = async (req, res) => {
  try {
    const { comicsIDs } = req.body;

    const comics = await ScrapedData.find({
      comicsId: { $in: comicsIDs }
    }).select("comicsId title chapters readable");

    const comicsUrl = await ScrapeUrl.find({
      comicsId: { $in: comicsIDs }
    }).select("-_id");

    const existingIds = new Set(comicsUrl.map(c => c.comicsId));

    const notExists = comicsIDs.filter(comic => !existingIds.has(comic));

    if (comics?.length === 0)
      return res.status(404).json({ message: "No comics found." });

    if (notExists.length > 0) {
      await ScrapeUrl.bulkWrite(
        notExists.map(id => ({
          updateOne: {
            filter: { comicsId: id },
            update: { $setOnInsert: { comicsId: id } },
            upsert: true,
          },
        }))
      );
    }

    const urls = await ScrapeUrl.find({
      comicsId: { $in: comicsIDs }
    }).select("-_id");

    const result = urls?.map((comic) => {
      const comicsDetails = comics.find(c => c.comicsId === comic.comicsId);
      const { title, chapters, readable } = comicsDetails;

      return {
        comicsId: comic.comicsId,
        chapterUrl: comic.chapterUrl,
        pageUrl: comic.pageUrl,
        title, chapters, readable
      }
    });

    res.status(200).json(result);
  } catch (err) {
    console.log("Error in fetchScrapeDetails controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const syncComics = async (req, res) => {
  try {
    const tag = req.query.tag ?? 'all';
    const page = req.query.page;
    const limit = 50;
    const offset = (page - 1) * limit;

    const getScrapedData = async (filter = {}) => {
      let load = 0;
      let data;
      do {
        data = await ScrapedData.find(filter)
          .sort({ rank: 1 })
          .select("-_id -genres -themes -contentWarnings -coverUrl")
          .skip(offset)
          .limit(limit)
          .lean();

        if (data.length === 0) {
          return res.status(404).json({ message: "No comics found." });
        }

        if (load === 0) {
          await isDataScraped(data);
        }

        load++;
      } while (load < 2);

      return res.status(200).json({
        data,
        limit,
        offset,
        page,
        tag,
      });
    };

    if (tag === "all") {
      return getScrapedData();
    }

    if (tag === "pending") {
      return getScrapedData({ isScraped: false });
    }

    if (tag === "scraped") {
      return getScrapedData({ isScraped: true });
    }

    let load = 0;
    let data;
    do {
      data = await ScrapedData.find({
        $expr: {
          $in: [tag, { $slice: ["$genres", 2] }]
        }
      }).sort({ rank: 1 })
        .select("-genres")
        .skip(offset)
        .limit(limit)
        .lean();

      if (data.length === 0) {
        return res.status(404).json({ message: "No comics found for this tag." });
      };

      if (load === 0) {
        await isDataScraped(data);
      }
      
      load++;
    } while (load < 2);

    res.status(200).json({
      data,
      limit,
      offset,
      page,
      tag
    });
  } catch (err) {
    console.log("Error in syncComics controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const searchComics = async (req, res) => {
  try {
    const { search } = req.query;
    const data = await ScrapedData.find({
      title: {
        $regex: search,
        $options: "i"
      }
    })
    .select("-_id -genres -themes -contentWarnings -coverUrl");

    res.status(200).json(data);
  } catch (err) {
    console.log("Error in searchComics controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const syncManuallyAdded = async (req, res) => {
  try {
    const { page } = req.query;
    const limit = 50;
    const offset = (page - 1) * limit;

    const data = await ScrapedData.find({ manuallyAdded: true })
      .select("-_id -genres -themes -contentWarnings -coverUrl")
      .sort({ rank: 1 });

    const result = {
      data,
      limit,
      offset,
      page,
    }

    res.status(200).json(result);
  } catch (err) {
    console.log("Error in syncManuallyAdded controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const deleteComics = async (req, res) => {
  try {
    const { id } = req.params;
    
    const isExists = await ScrapedData.findOneAndDelete({comicsId: id});

    if (!isExists)
      return res.status(404).json({ message: "404 NOT FOUND! Data not exists, try again."});

    res.status(200).json({ message: `${isExists.title} deleted successfully!` })
  } catch (err) {
    console.log("Error in deleteComics controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const fetchDetails = async (req, res) => {
  try {
    const { comicsId } = req.params;
    const comics = await ScrapedData.findOne({ comicsId })
      .select("-_id -genres -themes -contentWarnings -coverUrl");
    const chapters = await ChapterList.find({ comicsId })
      .select("-_id chapterId chapter title")
      .sort({ chapter: -1 });
    const readable = await ChapterImage.find({ comicsId })
      .select("-_id chapterId")
      .sort({ chapter: -1 });
    const url = await ScrapeUrl.findOne({ comicsId })
      .select("-_id -comicsId");
    
    const result = {
      comics,
      chapters, 
      readable,
      url
    }
    res.status(200).json(result);
  } catch (err) {
    console.log("Error in fetchDetails controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const toggleRecommendation = async (req, res) => {
  try {
    const { id } = req.params;
    const isExists = await ScrapedData.findOne({ comicsId: id });
    const recommendedCount = await ScrapedData.countDocuments({
      isRecommended: true,
    });

    if (!isExists) 
      return res.status(404).json({ message: "Manga/Manhwa not found." });

    if (!isExists.isRecommended) {
      const recommendedCount = await ScrapedData.countDocuments({
        isRecommended: true,
      });

      if (recommendedCount >= 15) {
        return res.status(400).json({
          message: "Maximum of 15 recommendations is allowed.",
        });
      }
    }

    const comics = await ScrapedData.findOneAndUpdate(
      { comicsId: id },
      { isRecommended: !isExists.isRecommended },
      { new: true }
    );

    res.status(200).json({comics});
  } catch (err) {
    console.log("Error in addToRecommendations controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const syncRecommendations = async (req, res) => {
  try {
    const result = await ScrapedData.find({ isRecommended: true })
      .select("-_id -genres -themes -contentWarnings -coverUrl")
      .sort({ updatedAt: 1 });

    res.status(200).json({ result });
  } catch (err) {
    console.log("Error in syncRecommendations controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const changeScrapeUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const { chapterUrl, pageUrl } = req.body;

    const result = {
      chapterUrl,
      pageUrl
    }

    const url = await ScrapeUrl.findOneAndUpdate(
      { comicsId: id },
      { $set: result },
      {
        upsert: true,
        returnDocument: 'after'
      }
    )

    res.status(200).json({ url });
  } catch (err) {
    console.log("Error in syncRecommendations controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}