import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { based_url } from "../../services/axios";
import LoadingState from "../ui/LoadingState";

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
  }, [scrapeLists])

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
              <ScrapeLists scrapeDetails={scrapeDetails} />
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

function ScrapeLists({ scrapeDetails }: { scrapeDetails: ScrapeDetails[] }) {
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
          className="rounded-xl border border-[#2a2d36] bg-[#181a20] p-5 space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                {title}
              </h3>

              <p className="text-xs uppercase tracking-wider text-gray-500 mt-1">
                Scraping Configuration
              </p>
            </div>

            <div className="flex gap-2">
              <span className="rounded-md bg-[#23262d] px-3 py-1 text-xs text-gray-400">
                {chapters} Chapters
              </span>

              <span className="rounded-md bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-400">
                {readable} Readable
              </span>
            </div>
          </div>

          {/* URLs */}
          <div className="grid gap-4">

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`chapter-${comicsId}`}
                className="text-xs uppercase tracking-wide text-gray-400"
              >
                Chapter URL
              </label>

              <input
                id={`chapter-${comicsId}`}
                value={chapterUrl}
                readOnly
                className="w-full bg-[#181a20] text-gray-200 text-xs rounded-lg border border-[#2a2d36] px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`page-${comicsId}`}
                className="text-xs uppercase tracking-wide text-gray-400"
              >
                Image URL
              </label>

              <input
                id={`page-${comicsId}`}
                value={pageUrl}
                readOnly
                className="w-full bg-[#181a20] text-gray-200 text-xs rounded-lg border border-[#2a2d36] px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-[#2a2d36] pt-4">

            <button
              className="rounded-lg border border-orange-500 px-4 py-2 text-sm font-medium text-orange-400 transition hover:bg-orange-500/10"
            >
              Scrape Chapter
            </button>

            <button
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
            >
              Scrape Images
            </button>

          </div>
        </div>
        )
      })}     
    </div>
  )
}

export default ScrapeComics