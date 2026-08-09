import axios from "axios";
import * as cheerio from "cheerio";
import ScrapedData from "../model/ScrapedData.js";
import { sleep } from "../utils/utils.js";

const saveSourceUrl = async (sourceUrl) => {
  const comics = await ScrapedData.find()
    .select("title altTitles comicsId -_id")
    .limit(20)
    .sort({ rank: 1 });

  const results = [];

  for (let i = 0; i < comics.length; i++) {
    const batch = comics.slice(i, i + 1);

    const batchResults = await Promise.all(
      batch.map(async (comic) => {
        const source = await getSourceIdFromUrl({
          url: sourceUrl,
          title: comic.title,
          altTitles: comic.altTitles,
        });

        return {
          comicsId: comic.comicsId,
          title: comic.title,
          altTitles: comic.altTitles,
          sourceId: source ? source.href : null,
        };
      })
    );

    results.push(...batchResults);

    console.log(
      `Processed ${Math.min(i + 1, comics.length)}/${comics.length}`
    );

    await sleep(3000);
  }

  const successCount = results.filter((result) => result.sourceId !== null).length;
  console.log("All success", successCount, "out of", results.length);

  console.log("Scraping finished!");
};

async function getSourceIdFromUrl({ url, title, altTitles }) {
  const searchTitles = [
    title,
    ...(altTitles ?? []),
  ];

  for (const searchTitle of searchTitles) {
    const searchUrl =
      `${url.toLowerCase()}/?search=${encodeURIComponent(searchTitle)}&search_by=m_name`;

    // console.log(`Searching MangaKatana: ${searchTitle}`);

    const { data } = await axios.get(searchUrl);

    const $ = cheerio.load(data);

    let matchedManga = null;

    $("a[href*='/manga/']").each((_, el) => {
      const mangaTitle = $(el).text().trim();
      const href = $(el).attr("href");

      if (!mangaTitle || !href) return;
      if (/\/c[\d.]+$/.test(href)) return;
      if (/\/(c|fc)$/.test(href)) return;

      const isMatch = searchTitles.some(
        (t) =>
          normalizeTitle(t) === normalizeTitle(mangaTitle)
      );

      if (isMatch) {
        matchedManga = {
          title: mangaTitle,
          href,
          searchedTitle: searchTitle,
        };
        
        return false;
      }
    });

    if (matchedManga) {
      console.log("MATCH FOUND:", matchedManga.title, "for searched title:", matchedManga.searchedTitle);
      return matchedManga;
    }
  }

  console.log(`No MangaKatana match found for: ${title}`);

  return null;
}

function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// getSourceIdFromUrl({url: "https://mangakatana.com/", title: "my dress-up darling", altTitles: ["Sono Bisque Doll ha Koi wo Suru", "Sono Bisque Doll ha Koi wo Suru"]})

export default saveSourceUrl;