import { useCallback, useEffect, useState } from "react";
import type { ComicsDataType } from "../..";
import { based_url } from "../../services/axios";
import axios from "axios";
import LoadingState from "../ui/LoadingState";
import toast from "react-hot-toast";

interface ChapterDetails {
  chapterId: string;
  chapter: number;
  title: string;
}

interface isReadableDetails {
  chapterId: string
}

interface scrapeUrl {
  comicsId?: string;
  chapterUrl?: string;
  pageUrl?: string
}

export default function Details({ comicsId, onClose }: { comicsId: string,onClose: () => void }) {
  const [comic, setComic] = useState<ComicsDataType | null>(null);
  const [chapter, setChapter] = useState<ChapterDetails[]>([]);
  const [url, setUrl] = useState<scrapeUrl | null>(null);
  const [isReadable, setIsReadable] = useState<isReadableDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filterChap, setFilterChap] = useState<ChapterDetails[] | null>(null);

  const searchChapter = ({ num }: { num: string }) => {
    const filter = chapter?.filter(ch => ch.chapter.toString().includes(num));
    setFilterChap(filter);
  }

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(`${based_url}/comics/details/${comicsId}`);
      setComic(res.data.comics);
      setChapter(res.data.chapters);
      setIsReadable(res.data.readable);
      setUrl(res.data.url);
    } catch (err) {
      console.error("Failed to fetch selected details:", err);
    } finally {
      setIsLoading(false);
    }
  }, [comicsId]);

  const toggleRecommendation = async ({ comicsId }: { comicsId: string }) => {
    try {
      const res = await axios.patch(`${based_url}/comics/recommendations/${comicsId}/toggle`);
      setComic(res.data.comics);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
      }
    }
  }

  const updateUrl = async ({ comicsId, chapterUrl, pageUrl }: scrapeUrl) => {
    try {
      const res = await axios.patch(`${based_url}/comics/update-url/${comicsId}`, {
        chapterUrl, pageUrl
      });
      setUrl(res.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
      }
    }
  }

  useEffect(() => {
  if (!comicsId) return;
    async function load() {
      await fetchDetails();
    };
    load();
  }, [comicsId, fetchDetails]);

  if (!comic) return;

  const { title, status, chapters, readable, isRecommended } = comic;
  const chaptersToRender =
    filterChap && filterChap.length > 0
      ? filterChap
      : chapter;
  return (
    <div className="fixed inset-0 border z-50 flex items-center justify-center bg-black/10"
      onClick={onClose}
    >
      <div className="w-full max-w-2xl overflow-hidden max-h-[90vh] rounded-xl border border-zinc-700 bg-[#1b1f2a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Header */}
        <div className="border-b border-zinc-700 px-6 py-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              {title}
            </h2>
            <button
              className={`h-10 whitespace-nowrap rounded-lg px-4 py-2 font-semibold text-white shadow transition-all duration-200 active:scale-95 cursor-pointer ${
                isRecommended
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
              onClick={() => toggleRecommendation({ comicsId: comic.comicsId })}
            >
              {isRecommended
                ? "Remove from Recommendations"
                : "Add to Recommendations"}
            </button>
          </div>

          <p className="mt-1 text-sm uppercase tracking-[0.2em] text-zinc-400">
            {status}
          </p>
        </div>

        <div className="flex justify-between gap-4 px-2 py-4">
          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-400"
              htmlFor="scrape-chapter"
            >
              Scrape Chapter URL
            </label>
            <input 
              id="scrape-chapter"
              value={url?.chapterUrl}
              type="text" 
              placeholder="https://..."
              className="w-full bg-[#181a20] text-gray-200 text-sm rounded-lg border border-[#2a2d36] px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-gray-600"
              onChange={(e) => updateUrl({ comicsId, chapterUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-400"
              htmlFor="scrape-image"
            >
              Scrape Image URL
            </label>
            <input 
              id="scrape-image"
              value={url?.pageUrl}
              type="text" 
              placeholder="https://..."
              className="w-full bg-[#181a20] text-gray-200 text-sm rounded-lg border border-[#2a2d36] px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-gray-600"
              onChange={(e) => updateUrl({ comicsId, pageUrl: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 border-b border-zinc-700 p-5">
          <div className="rounded-lg border border-zinc-700 bg-zinc-900/40 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              Chapters
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {chapters}
            </p>
          </div>

          <div className="rounded-lg border border-zinc-700 bg-zinc-900/40 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              Readable
            </p>

            <p className="mt-2 text-2xl font-bold text-green-400">
              {readable}
            </p>
          </div>

          <div className="rounded-lg border border-zinc-700 bg-zinc-900/40 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              Missing
            </p>

            <p className="mt-2 text-2xl font-bold text-red-400">
              {chapters - readable}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="border-b border-zinc-700 p-4">
          <input
            type="text"
            placeholder="Search chapter..."
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-orange-500"
            onChange={(e) => searchChapter({num: e.target.value})}
          />
        </div>

        {/* Chapter List */}
        <div className="max-h-105 overflow-y-auto">
          {isLoading ? (
            <LoadingState />
          ) : chaptersToRender?.length === 0 ? (
            <div className="py-12 text-center text-zinc-500">
              No chapter found.
            </div>
          ) : (
                chaptersToRender.map(ch => {
                  const available = isReadable.some(
                    r => r.chapterId === ch.chapterId
                  );

                  return (
                    <ChapterList 
                      key={ch.chapterId}
                      available={available}
                      ch={ch} 
                    />
                  );
                })
              )}
        </div>

      </div>
    </div>
  )
}

function ChapterList({ ch, available }: { ch: ChapterDetails, available: boolean }) {
  return (
    <div
      className="flex items-center justify-between border-b border-zinc-800 px-5 py-4 transition hover:bg-zinc-900/50"
    >
      <div>
        <p className="font-medium text-white">
          Chapter {ch.chapter}
        </p>

        {ch.title && (
          <p className="mt-1 text-sm text-zinc-500">
            {ch.title}
          </p>
        )}
      </div>

      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          available
            ? "border border-green-500/30 bg-green-500/10 text-green-400"
            : "border border-red-500/30 bg-red-500/10 text-red-400"
        }`}
      >
        {available ? "Available" : "Missing"}
      </span>
    </div>
  )
}