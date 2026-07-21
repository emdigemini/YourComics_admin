import axios from "axios";
import ChapterImage from "../model/ChapterImage.js";
import ChapterList from "../model/ChapterList.js";
import * as cheerio from "cheerio";
import ScrapedData from "../model/ScrapedData.js";
import cloudinary from "../middleware/cloudinary.js";


const urlImage = "https://mangakatana.com/manga/onepunch-man.437/c";
const comicsId = "d8a959f7-648e-4c8d-8f23-f1f3f8e129f3";
// scrapeChapterImage(urlImage, comicsId, 2)
//   .then(console.log)
//   .catch(err => {
//     console.error(err);
//   });
async function scrapeChapterImage(urlImage, comicsId, page) {
  const limit = 50;
  const offset = (page - 1) * limit;

  const comic = await ScrapedData.findOne({ comicsId });
  const isChapterExists = await ChapterList.find({ comicsId })
    .sort({ chapter: -1 }).limit(limit).skip(offset);
  if (!comic)
    return console.log("Comics not found.");
  if (isChapterExists.length === 0)
    return console.log("No Chapter available.");
  
  const comicTitle = comic.title;
  const results = [];

  for (let i = 0; i < isChapterExists.length; i += 5) {
    const batch = isChapterExists.slice(i, i + 5);

    const res = await Promise.all(
      batch.map(async (ch) =>
        (await axios.get(`${urlImage}${ch.chapter}`)).data
      )
    );

    results.push(...res);
  }

  const allImages = results.map((html) => {
    const match = html.match(/var\s+thzq\s*=\s*(\[[\s\S]*?\]);/);
    if (!match) return [];
    return Function(`return ${match[1]}`)();
  });

  console.log('Buffering images...');

  const bufferedImages = await Promise.all(
    allImages.map(async (images) => {
      return Promise.all(
        images.map(async (url) => {
          const res = await axios.get(url, {
            responseType: "arraybuffer",
          });
          
          return Buffer.from(res.data);
        })
      );
    })
  );

  console.log('Buffered successfully!');

  const isSuccess = await Promise.all(
    isChapterExists.map(async (ch, idx) => {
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
};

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
    if (err.http_code !== 404) {
      throw err;
    }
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