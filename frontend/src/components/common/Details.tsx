import { useCallback, useEffect, useState } from "react";
import type { ComicsDataType } from "../..";
import { based_url } from "../../services/axios";
import axios from "axios";
import LoadingState from "../ui/LoadingState";

interface ChapterDetails {
  chapterId: string;
  chapter: number;
  title: string;
}

interface isReadableDetails {
  chapterId: string
}

export default function Details({ comic, onClose }: { comic: ComicsDataType, onClose: () => void }) {
  const { comicsId, title, status, chapters, readable } = comic;
  const [chapter, setChapter] = useState<ChapterDetails[]>([]);
  const [isReadable, setIsReadable] = useState<isReadableDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(`${based_url}/comics/details/${comicsId}`);
      setChapter(res.data.chapters);
      setIsReadable(res.data.readable);
    } catch (err) {
      console.error("Failed to fetch selected details:", err);
    } finally {
      setIsLoading(false);
    }
  }, [comicsId]);


  useEffect(() => {
    async function load() {
      await fetchDetails();
    };
    load();
  }, [comic, fetchDetails]);

  console.log('chapter: ', chapter);
  console.log('isReadable: ', isReadable);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10"
      onClick={onClose}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-700 bg-[#1b1f2a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Header */}
        <div className="border-b border-zinc-700 px-6 py-5">
          <h2 className="text-2xl font-bold text-white">
            {title}
          </h2>

          <p className="mt-1 text-sm uppercase tracking-[0.2em] text-zinc-400">
            {status}
          </p>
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
          />
        </div>

        {/* Chapter List */}
        <div className="max-h-105 overflow-y-auto">
          {isLoading ? (
            <LoadingState />
          ) : chapter?.length === 0 ? (
            <div className="py-12 text-center text-zinc-500">
              No chapter found.
            </div>
          ) : (
            chapter.map(ch => {
              const available = isReadable.some(
                r => r.chapterId === ch.chapterId
              );

              return (
                <div
                  key={ch.chapterId}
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
              );
            })
          )}
        </div>

      </div>
    </div>
  )
}