import scrapeChapterList from "../services/scrapeChapterList.js";
import scrapeChapterImage from "../services/scrapeChapterImage.js";
import ScrapedData from "../model/ScrapedData.js";

export const scrapeChapter = async (req, res) => {
  try {
    const { url, comicsId } = req.body;
    console.log(req.params)
    const message = await scrapeChapterList(url, comicsId);

    res.json(message);
  } catch (err) {
    console.log("Error in scrapeChapter controller", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const scrapeImage = async (req, res) => {
  try {
    const { url, comicsId } = req.body;
    const { page } = req.params
    const message = await scrapeChapterImage(url, comicsId, page);

    res.json(message);
  } catch (err) {
    console.log("Error in scrapeImage controller", err);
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
      const data = await ScrapedData.find(filter)
        .sort({ rank: 1 })
        .select("-_id -genres -themes -contentWarnings")
        .skip(offset)
        .limit(limit)
        .lean();

      if (data.length === 0) {
        return res.status(404).json({ message: "No comics found." });
      }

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

    const data = await ScrapedData.find({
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
    }).select("-_id -genres");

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

    const data = await ScrapedData.find({ manuallyAdded: true });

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