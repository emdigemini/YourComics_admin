import axios from "axios";
import ChapterImage from "../model/ChapterImage.js";
import ChapterList from "../model/ChapterList.js";
import * as cheerio from "cheerio";
import ScrapedData from "../model/ScrapedData.js";
import cloudinary from "../middleware/cloudinary.js";
import { sleep } from "../utils/utils.js";

async function scrapeChapterImage(url, comicsId, io, socketId, batchSize, delaySecond) {
  io.to(socketId).emit('scrape-message', { message: 'Checking for data...' });

  const comic = await ScrapedData.findOne({ comicsId });
  const chapters = await ChapterList.find({ comicsId })
    .sort({ chapter: -1 });
  const readable = await ChapterImage.find({ comicsId })
    .sort({ chapter: -1 });

  const readableChapters = new Set(readable.map((r) => r.chapter));

  const missingChapters = chapters.filter((ch) => !readableChapters.has(ch.chapter));

  const missing = missingChapters.length;

  if (!comic)
    return io.to(socketId).emit('scrape-message', { message: 'Comics not found.' });
  if (missing === 0)
    return io.to(socketId).emit('scrape-message', { message: 'No chapter to scrape.' });

  io.to(socketId).emit('scrape-message', { message: `Scraping ${missing} chapters...` });

  const comicTitle = comic.title;
  const results = [];

  const BATCH_SIZE = batchSize || 5;
  const DELAY_MS = delaySecond ? delaySecond * 1000 : 3000;

  for (let i = 0; i < missingChapters.length; i += BATCH_SIZE) {
    const batch = missingChapters.slice(i, i + BATCH_SIZE);

    const res = await Promise.all(
      batch.map(async (ch) =>
        (await axios.get(`${url}${ch.chapter}`)).data
      )
    );

    results.push(...res);

    if (i + batch.length < missingChapters.length) {
      io.to(socketId).emit('scrape-message', {
        message: `BATCH ${Math.floor(i / BATCH_SIZE) + 1}: Pausing for ${DELAY_MS / 1000} seconds between batches...`
      });
      await sleep(DELAY_MS);
    }
  }

  const allImages = results.map((html) => {
    const match = html.match(/var\s+thzq\s*=\s*(\[[\s\S]*?\]);/);
    if (!match) return [];
    return Function(`return ${match[1]}`)();
  });

  io.to(socketId).emit('scrape-message', { message: 'Buffering images...' });

  const bufferedImages = [];

  for (let i = 0; i < missingChapters.length; i += 50) {
    const batch = allImages.slice(i, i + 50);
    for (let j = 0; j < batch.length; j++) {
      const images = batch[j];

      io.to(socketId).emit('scrape-message', { message: `Buffering chapter ${missingChapters[i + j].chapter}...` });

      const buffers = await Promise.all(
        images.map(async (url) => {
          const { data } = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 15000,
          });

          return Buffer.from(data);
        })
      );

      bufferedImages.push(buffers);
    }

    io.to(socketId).emit('scrape-message', { message: `Buffered ${bufferedImages.length} of ${missingChapters.length / 50} chapters...` });
    await sleep(60000);
  }

  io.to(socketId).emit('buffer-finished', { message: 'Buffered successfully!' });

  const isSuccess = await Promise.all(
    missingChapters.map(async (ch, idx) => {
      io.to(socketId).emit('scrape-message', { message: `Uploading chapter ${ch.chapter}...` });
      const image_url = await uploadImagesToCloudinary(
        bufferedImages[idx],
        comicTitle,
        ch.chapter,
        ch.chapterId
      );
      return await storeChapterImage(
        ch.comicsId,
        ch.chapterId,
        ch.chapter,
        image_url
      );
    })
  );

  const success = isSuccess.filter(Boolean).length;
  const failed = isSuccess.length - success;

  return `Done. Success: ${success}, Failed: ${failed}`;
}

async function uploadImagesToCloudinary(images, comicTitle, chapter, chapterId) {
  const urls = [];

  for (let i = 0; i < images.length; i++) {
    const url = await uploadSingleImage(
      images[i],
      comicTitle,
      chapter,
      chapterId,
      i
    );

    urls.push(url);
  }

  return urls;
};

async function uploadSingleImage(image, comicTitle, chapter, chapterId, index) {
  const folderName =`manga/${comicTitle}/chapter-${chapter}`;
  const publicId = `${folderName}/${chapterId}-page-${index + 1}`;

  try {
    const existing = await cloudinary.api.resource(publicId);
    console.log(`Image already exists. (${index + 1})`);
    return existing.secure_url;
  } catch (err) {
    console.log(`Uploading... (${index + 1})`);
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folderName,
        public_id: `${chapterId}-page-${index + 1}`,
        resource_type: "image",
      },
       (err, result) => {
        if (err) {
          console.log("ERROR:");
          console.dir(err, { depth: null });
          return reject(err);
        }

        console.log(`Success! (${index + 1})`);

        resolve(result.secure_url);
      }
    );

    stream.end(image);
  });
}

async function storeChapterImage(comicsId, chapterId, chapter, images) {
  try {
    await ChapterImage.findOneAndUpdate(
      { comicsId, chapterId, chapter },
      { $set: { images } },
      { upsert: true, returnDocument: 'after' }
    );
    return true;
  } catch (err) {
    console.log("Failed to store chapter images for", chapterId, err.message);
    return false;
  }
};

export default scrapeChapterImage