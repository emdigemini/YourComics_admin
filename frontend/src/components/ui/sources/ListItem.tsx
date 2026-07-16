import type { ComicsDataType } from "../../.."

export default function ListItem({ comic, rank }: { comic: ComicsDataType, rank: number }) {
  const { title } = comic;
  return (
    <div className="flex items-center justify-between border-b border-[#282D3E] px-1.5 h-18">
      <p className="text-white text-sm line-clamp-2"><span className="text-orange-500">#{rank}</span> {title}</p>
      <div className="flex gap-2">
        <button 
          className="text-xs text-white bg-[#27b611] hover:hover:bg-[#1d8b2d] py-1.5 px-3 rounded-md cursor-pointer"
        >
          Scrape
        </button>
        <button 
          className="text-xs text-white bg-[#d31b1b] hover:bg-[#ad1c1c] py-1.5 px-3 rounded-md cursor-pointer"
        >
          Remove
        </button>
      </div>
    </div>
  )
}