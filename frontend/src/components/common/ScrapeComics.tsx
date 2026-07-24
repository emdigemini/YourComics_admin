import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { based_url } from "../../services/axios";
import LoadingState from "../ui/LoadingState";
import type { scrapeUrl } from "../..";

interface ScrapeDetails {
  comicsId: string;
  title: string;
  chapterUrl: string;
  pageUrl: string;
  chapters: number;
  readable: number;
}


function ScrapeComics({ scrapeLists, onClose }: { scrapeLists: string[], onClose: () => void }) {
  const [ scrapeDetails, setScrapeDetails ] = useState<ScrapeDetails[]>([]);
  const [ loading, setLoading ] = useState(false);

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

  const updateUrl = async ({ comicsId, chapterUrl, pageUrl }: scrapeUrl) => {
    try {
      await axios.patch(`${based_url}/comics/update-url/${comicsId}`, {
        chapterUrl, pageUrl
      });
      await fetchScrapeDetails();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
      }
    }
  }

  useEffect(() => {
    async function runFetch() {
      await fetchScrapeDetails();
    };
    runFetch();
  }, [fetchScrapeDetails]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 p-6">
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
                onChangeUrl={updateUrl}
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

function ScrapeLists({ scrapeDetails, onChangeUrl }: { scrapeDetails: ScrapeDetails[], onChangeUrl: (data: scrapeUrl) => Promise<void> }) {

  
  return (
    <div className="flex flex-col">
      {scrapeDetails?.map((comic) => {
        const {
          comicsId, 
          title,
          chapterUrl,
          pageUrl,
          chapters,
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
                value={chapterUrl}
                className="w-70 bg-[#181a20] text-gray-200 text-xs rounded-lg border border-[#2a2d36] px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                onChange={(e) => onChangeUrl({ comicsId, chapterUrl: e.target.value })}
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
                value={pageUrl}
                className="w-70 bg-[#181a20] text-gray-200 text-xs rounded-lg border border-[#2a2d36] px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                onChange={(e) => onChangeUrl({ comicsId, pageUrl: e.target.value })}
              />
            </div>

            <div className="flex flex-col justify-end gap-3">

              <button
                className="rounded-lg border border-orange-500 px-4 py-2 text-xs font-medium text-orange-400 transition hover:bg-orange-500/10 cursor-pointer active:scale-98"
              >
                Scrape Chapter
              </button>

              <button
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-emerald-500 cursor-pointer active:scale-98"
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

export default ScrapeComics