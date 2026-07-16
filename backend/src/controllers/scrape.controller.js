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
    if (tag === 'all') {
      const data = await ScrapedData.find()
        .sort({ rank: 1 })
        .select("-genres")
        .skip(offset)
        .limit(limit)
        .lean();
      if (data.length === 0) {
        return res.status(404).json({ message: "No comics found." });
      };
      return res.status(200).json({
        data,
        limit,
        offset,
        page,
        tag
      });
    };

    const data = await ScrapedData.find({ genres: tag })
      .sort({ rank: 1 })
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
