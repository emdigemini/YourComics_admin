import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { based_url } from "../../services/axios";
import LoadingState from "../ui/LoadingState";
import type { scrapeUrl } from "../..";
import { useComics } from "../../context/ComicsContext";

interface ScrapeDetails {
  comicsId: string;
  title: string;
  chapterNumSrc: string;
  chapterPageSrc: string;
  chapters: number;
  readable: number;
}

interface ScrapeData {
  url: string;
  comicsId: string;
}

interface ScrapeReadable extends ScrapeData {
  missing: number;
}

function ScrapeComics({ scrapeLists, onClose }: { scrapeLists: string[], onClose: () => void }) {
  const { socketId } = useComics();
  const [ scrapeDetails, setScrapeDetails ] = useState<ScrapeDetails[]>([]);
  const [ url, setUrl ] = useState<ScrapeDetails | null>(null);
  const [ loading, setLoading ] = useState(false);
  const [ chapterData, setChapterData ] = useState<ScrapeData | null>(null);
  const [ readableData, setReadableData ] = useState<ScrapeReadable | null>(null);
  const [ limit, setLimit ] = useState<number>(1);
  const [ batchSize, setBatchSize ] = useState<number>(5);
  const [ delaySecond, setDelaySecond ] = useState<number>(3);

  const fetchScrapeDetails = useCallback(async () => {
    try { 
      setLoading(true);
      const res = await axios.post(`${based_url}/comics/scrape-details`, {
          comicsIDs: scrapeLists
        }
      );
      setScrapeDetails(res.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong")
        console.log(err)
      } else {
        toast.error("Something went wrong");
        console.log(err)
      }
    } finally {
      setLoading(false);
    }
  }, [scrapeLists]);

  const updateUrl = async ({ comicsId, chapterNumSrc, chapterPageSrc }: scrapeUrl) => {
    try {
      const res = await axios.patch(`${based_url}/comics/update-url/${comicsId}`, {
        chapterNumSrc, chapterPageSrc
      });
      setUrl(res.data.comics);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
        console.log(err)
      }
    }
  }

  const scrapeChapterNum = async () => {
    if (loading) return;
    try {
      setLoading(true);
      const toastId = toast.loading(`Scraping (${limit})...`);
      const res = await axios.post(`${based_url}/comics/scrape-chapter?limit=${limit}`, chapterData);
      toast.success(
        `${res.data.message.new ? `(${res.data.message.new}) ` : ''}${res.data.message.text}
        `, {
        id: toastId
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
        console.log(err)
      }
    } finally {
      setLoading(false);
    }
  }

  const scrapeChapterPage = async () => {
    if (!socketId) {
      toast.loading("Real-time connection not established.");
      return;
    }

    try {
      const res = await axios.post(`${based_url}/comics/scrape-image`, {
        ...readableData, socketId, 
        batchSize, delaySecond
      });
      toast.success(res.data.message, {
        id: "scrape-finished"
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
        console.log(err)
      }
    }
  }

  const onConfirmModal = ({ comicsId, url }: ScrapeData) => {
    setChapterData({
      comicsId, url
    });
  }

  const onConfirmModal2 = ({ comicsId, url, missing }: ScrapeReadable) => {
    setReadableData({
      comicsId, url, missing
    });
  }

  useEffect(() => {
    async function runFetch() {
      await fetchScrapeDetails();
    };
    runFetch();
  }, [fetchScrapeDetails]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 p-6">

      {/* CHAPTER DATA*/}
      {chapterData && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/30 p-6 select-none"
          onClick={() => setChapterData(null)}
        >
          <div className="w-70 bg-white border border-gray-200 rounded-lg p-5 shadow-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="number"
                className="text-sm font-medium text-gray-700"
              >
                Maximum to scrape
              </label>

              <div className="flex items-center gap-3">
                <input
                  id="number"
                  type="number"
                  min={1}
                  value={limit}
                  placeholder="Enter limit"
                  className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-center text-lg font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  onChange={(e) =>
                    setLimit(Math.max(1, Number(e.target.value)))
                  }
                />

                <span className="text-sm text-gray-500 whitespace-nowrap">
                  limit
                </span>

                <button
                  className="ml-auto rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-700 active:scale-95 cursor-pointer"
                  onClick={() => {
                    scrapeChapterNum();
                    setChapterData(null);
                  }}
                >
                  Confirm
                </button>
              </div>

              <p className="text-xs text-gray-500">
                Set the maximum number of chapters that will be scraped for each comic.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* READABLE DATA*/}
      {readableData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4"
          onClick={() => setReadableData(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Confirm Scraping
              </h2>
            </div>

            <div className="px-6 py-5">
              <p className="text-sm leading-6 text-gray-600">
                {readableData?.missing > 0 ? (
                  <>
                    <span className="font-semibold text-orange-600">
                      {readableData.missing}
                    </span>{" "}
                    readable{" "}
                    {readableData.missing === 1 ? "chapter is" : "chapters are"} available
                    for scraping.
                  </>
                ) : (
                  <span className="text-gray-500">
                    There is no data to scrape.
                  </span>
                )}
              </p>

              <div className="mt-4 flex items-center gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Batch Size
                  </label>
                  <input 
                    type="number"
                    value={batchSize}
                    placeholder="Batch Size"
                    className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-center text-lg font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    onChange={(e) =>
                      setBatchSize(Math.max(1, Number(e.target.value)))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Delay Between Batches (Seconds)
                  </label>
                  <input 
                    type="number"
                    value={delaySecond}
                    placeholder="Delay Between Batches (Seconds)"
                    className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-center text-lg font-semibold outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    onChange={(e) =>
                      setDelaySecond(Math.max(1, Number(e.target.value)))
                    }
                  />
                </div>
              </div>

              {readableData?.missing > 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  Do you want to continue?
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
              <button
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 cursor-pointer"
                onClick={() => setReadableData(null)}
              >
                Cancel
              </button>

              <button
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition
                  ${
                    readableData?.missing === 0
                      ? "cursor-not-allowed bg-gray-400 opacity-60"
                      : "cursor-pointer bg-orange-600 hover:bg-orange-700 active:scale-95"
                  }`}
                onClick={scrapeChapterPage}
                disabled={readableData?.missing === 0}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl border border-[#2a2d36] bg-[#1b1d24] shadow-2xl">

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2a2d36] bg-[#1b1d24] px-6 py-5">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Scrape Comics
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Configure and manage scraping jobs.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              className="rounded-lg border border-[#2a2d36] px-4 py-2 text-sm text-gray-300 transition hover:bg-[#252932] cursor-pointer"
              onClick={onClose}
            >
              Close
            </button>

            <button
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 cursor-pointer"
            >
              Auto Scrape
            </button>

          </div>
        </div>

        <div className="max-h-[calc(90vh-88px)] overflow-y-auto p-6">

          {loading ? (
            <LoadingState />
          ) : scrapeDetails.length > 0 ? (
            <div className="space-y-5">
              <p className="dark:text-white uppercase">Total: {scrapeDetails.length}</p>
              <ScrapeLists 
                scrapeDetails={scrapeDetails}
                url={url}
                onChangeUrl={updateUrl}
                onModal={onConfirmModal}
                onReadable={onConfirmModal2}
              />
            </div>
          ) : (
            <div className="flex h-60 items-center justify-center text-gray-500">
              No comics found.
            </div>
          )}

        </div>

      </div>
    </div>
  )
}

function ScrapeLists({ scrapeDetails, url, onChangeUrl, onModal, onReadable }
  : { scrapeDetails: ScrapeDetails[], url: ScrapeDetails | null, onChangeUrl: (data: scrapeUrl) 
  => Promise<void>, onModal: (data: ScrapeData) => void, onReadable: (data: ScrapeReadable) => void }) 
  {

  return (
    <div className="flex flex-col">
      {scrapeDetails?.map((comic) => {
        const {
          comicsId, 
          title,
          chapters,
          chapterNumSrc,
          chapterPageSrc,
          readable
        } = comic;

        return (
          <div
          key={comicsId}
          className="rounded-xl border border-[#2a2d36] bg-[#181a20] px-4 py-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                title
              </p>
              <h3 className="text-lg font-semibold text-white">
                {title}
              </h3>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`chapter-${comicsId}`}
                  className="text-xs uppercase tracking-wide text-gray-400"
                >
                  Chapter URL
                </label>
                <span className="rounded-md bg-orange-500 px-3 py-1 text-xs text-white">
                  {chapters} Chapters
                </span>
              </div>

              <input
                id={`chapter-${comicsId}`}
                value={url?.chapterNumSrc || chapterNumSrc}
                className="w-70 bg-[#181a20] text-gray-200 text-xs rounded-lg border border-[#2a2d36] px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                onChange={(e) => onChangeUrl({ comicsId, chapterNumSrc: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`page-${comicsId}`}
                  className="text-xs uppercase tracking-wide text-gray-400"
                >
                  Image URL
                </label>
                <span className="rounded-md bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-400">
                  {readable} Readable
                </span>
              </div>

              <input
                id={`page-${comicsId}`}
                value={url?.chapterPageSrc || chapterPageSrc}
                className="w-70 bg-[#181a20] text-gray-200 text-xs rounded-lg border border-[#2a2d36] px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                onChange={(e) => onChangeUrl({ comicsId, chapterPageSrc: e.target.value })}
              />
            </div>

            <div className="flex flex-col justify-end gap-3">

              <button
                className="rounded-lg border border-orange-500 px-4 py-2 text-xs font-medium text-orange-400 transition hover:bg-orange-500/10 cursor-pointer active:scale-98"
                onClick={() => onModal({ comicsId, url: url?.chapterNumSrc || chapterNumSrc })}
              >
                Scrape Chapter
              </button>

              <button
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-emerald-500 cursor-pointer active:scale-98"
                onClick={() => {
                  const missing = chapters - readable;
                  onReadable({ comicsId, url: url?.chapterPageSrc || chapterPageSrc, missing });
                }}
              >
                Scrape Images
              </button>

            </div>
          </div>
        </div>
        )
      })}     
    </div>
  )
}

export default ScrapeComics;