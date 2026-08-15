import axios from "axios";
import { sleep } from "../utils/utils.js"
import ChapterList from "../model/ChapterList.js";
import ChapterImage from "../model/ChapterImage.js";
import ScrapedData from "../model/ScrapedData.js";

const MANGADEX_API="https://api.mangadex.org";
const MANGAKATANA_URL="https://mangakatana.com/";

export const fetchByTags = async (req, res) => {
  try {
    const limit = 100;
    const totalPages = 20;

    let totalNewAdded = 0;
    let totalUpdated = 0;

    for (let page = 1; page <= totalPages; page++) {
      const offset = (page - 1) * limit;

      console.log(`Fetching MangaDex page ${page}/${totalPages}...`);

      const params = {
        "order[followedCount]": "desc",
        "includes[]": ["cover_art"],
        limit,
        offset,
      };

      const { data } = await axios.get(`${MANGADEX_API}/manga`, {
        params
      });

      const result = await Promise.all(
        data.data.map(async (manga, index) => {
          const attrs = manga.attributes;

          const altEnTitle = attrs.altTitles.find(t => t.en)?.en;

          const title =
            attrs.title.en ||
            altEnTitle ||
            attrs.title["ja-ro"] ||
            attrs.title["ko-ro"];

          const altTitles = attrs.altTitles
            .flatMap((alt) => Object.values(alt));

          const mangaId = manga.id;
          const status = attrs.status;
          const description = attrs.description?.en || null;

          const coverArt = manga.relationships.find(
            (r) => r.type === "cover_art"
          );

          const coverFileName = coverArt?.attributes?.fileName || null;

          const coverUrl = coverFileName
            ? `https://uploads.mangadex.org/covers/${manga.id}/${coverFileName}`
            : null;

          const hasChapters = await ChapterList.exists({
            comicsId: mangaId
          });

          const hasImages = await ChapterImage.exists({
            comicsId: mangaId
          });

          let isScraped = false;
          let chapters = 0;

          if (hasChapters) {
            isScraped = true;

            chapters = await ChapterList.countDocuments({
              comicsId: mangaId
            });
          }

          let readable = 0;

          if (hasImages) {
            readable = await ChapterImage.countDocuments({
              comicsId: mangaId
            });
          }

          const getTagsByGroup = (group) =>
            attrs.tags
              .filter((tag) => tag.attributes.group === group)
              .map((tag) => tag.attributes.name.en.toLowerCase());

          return {
            comicsId: mangaId,
            title,
            altTitles,
            status,
            description,
            coverUrl,

            genres: getTagsByGroup("genre"),
            themes: getTagsByGroup("theme"),
            contentWarnings: getTagsByGroup("content"),

            isScraped,
            scrapeState: isScraped ? "" : "pending",

            chapters,
            readable,

            chapterNumSrc: "",
            chapterPageSrc: "",

            rank: offset + index + 1
          };
        })
      );

      const operations = result.map((comic) => ({
        updateOne: {
          filter: {
            comicsId: comic.comicsId
          },
          update: {
            $set: comic
          },
          upsert: true
        }
      }));

      const bulkResult = await ScrapedData.bulkWrite(operations);

      totalNewAdded += bulkResult.upsertedCount;
      totalUpdated += bulkResult.modifiedCount;

      console.log(
        `Page ${page} done | Added: ${bulkResult.upsertedCount} | Updated: ${bulkResult.modifiedCount}`
      );

      if (page < totalPages) {
        await sleep(5000);
      }
    }

    const total = await ScrapedData.countDocuments();

    res.json({
      message: "All 20 pages fetched successfully",
      result: {
        total,
        newAdded: totalNewAdded,
        updated: totalUpdated
      },
      limit,
      pages: totalPages
    });

  } catch (err) {
    console.error("fetchByTags error:", err.message);

    res.status(500).json({
      message: "Failed to fetch comics"
    });
  }
};

export const fetchById = async (req, res) => {
  try {
    const { ids } = req.body;

    const existing = await ScrapedData.find({
      comicsId: { $in: ids }
    }).select("comicsId -_id");

    const existingIds = existing.map(item => item.comicsId);

    const notExistingIds = ids.filter(id => !existingIds.includes(id));
    const currentCount = await ScrapedData.countDocuments();
    const result = await Promise.all(
      notExistingIds.map(async (id, index) => {
        const { data } = await axios.get(`${MANGADEX_API}/manga/${id}`, {
          params: {
            "includes[]": ["cover_art"]
          }
        });

        const attrs = data.data.attributes;

        const altEnTitle = attrs.altTitles.find(t => t.en)?.en;
        const title =
          attrs.title.en ||
          altEnTitle ||
          attrs.title["ja-ro"] ||
          attrs.title["ko-ro"];

        const coverArt = data.data.relationships.find(
          r => r.type === "cover_art"
        );

        const coverUrl = `https://uploads.mangadex.org/covers/${data.data.id}/${coverArt?.attributes?.fileName}`;

        const hasChapters = await ChapterList.exists({ comicsId: id });
        const hasImages = await ChapterImage.exists({ comicsId: id });

        const chapters = hasChapters
          ? await ChapterList.countDocuments({ comicsId: id })
          : 0;

        const readable = hasImages
          ? await ChapterImage.countDocuments({ comicsId: id })
          : 0;

        const getTagsByGroup = (group) =>
          attrs.tags
            .filter(tag => tag.attributes.group === group)
            .map(tag => tag.attributes.name.en.toLowerCase());

        const result = {
          comicsId: id,
          title,
          status: attrs.status,
          description: attrs.description?.en || null,
          coverUrl,
          genres: getTagsByGroup("genre"),
          themes: getTagsByGroup("theme"),
          contentWarnings: getTagsByGroup("content"),
          isScraped: !!hasChapters,
          scrapeState: hasChapters ? "" : "pending",
          chapters,
          readable,
          rank: currentCount + index + 1,
          manuallyAdded: true,
        };

        await ScrapedData.findOneAndUpdate(
          { comicsId: id },
          result,
          {
            upsert: true,
            new: true,
          }
        );

        return result;
      })
    );

    res.json({
      message: `Successfully added: [${notExistingIds}]. 
      Existed already: [${existingIds}]
      `
    });
  } catch (err) {
    console.error("fetchById error:", err.message);
    res.status(500).json({ message: `Failed to fetch this id ${req.params.id}` });
  }
}