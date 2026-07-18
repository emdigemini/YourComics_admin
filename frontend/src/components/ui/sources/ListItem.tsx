import type { ComicsDataType } from "../../.."

export default function ListItem({ comic, index }: { comic: ComicsDataType, index: number }) {
  const { title, status, chapters, readable, rank } = comic;
  return (
    <div className="relative flex items-center justify-between border-b border-[#282D3E] px-1.5 h-18">
      <div className="absolute top-1.5 flex gap-8">
        <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
          status: {status}
        </p>
        <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
          chapters: {chapters}
        </p>
        <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
          readable: {readable}
        </p>
        <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
          rank: {rank}
        </p>
      </div>
      <p className="text-zinc-100 text-sm font-medium line-clamp-2">
        <span className="text-amber-500 font-bold">#{index}</span> {title}
      </p>
      <div className="flex gap-2 mt-2">
        <button 
          className="text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 transition-colors py-1.5 px-3 rounded-md cursor-pointer"
        >
          Scrape
        </button>
        <button 
          className="text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 active:bg-rose-700 transition-colors py-1.5 px-3 rounded-md cursor-pointer"
        >
          Remove
        </button>
      </div>
    </div>
  )
}