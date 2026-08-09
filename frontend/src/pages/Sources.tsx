import Recommendations from "../components/ui/sources/Recommendations";
import ManuallyAdd from "../components/ui/sources/ManuallyAdd";
import SourceLink from "../components/ui/sources/SourceLink";
import QueuedList from "../components/ui/sources/QueuedList";
import { Plus } from "lucide-react";
import { useState } from "react";

function Sources() {
  const [ sourcesCount, setSourcesCount ] = useState(1);

  return (
    <div className="flex gap-6 2xl:gap-0 2xl:justify-around">
      <div className="flex gap-6 w-max flex-col 2xl:flex-row">
        <Recommendations />
        <ManuallyAdd />
      </div>
      <div className="flex flex-col gap-6 w-180">

        <div 
          className="flex flex-col bg-[#1E222F] border border-[#282D3E] rounded-xl overflow-y-scroll max-h-100
          overflow-x-hidden
          [&::-webkit-scrollbar]:w-1.5 
          [&::-webkit-scrollbar-track]:bg-transparent 
          [&::-webkit-scrollbar-thumb]:rounded-full 
          [&::-webkit-scrollbar-thumb]:bg-orange-500 
          hover:[&::-webkit-scrollbar-thumb]:bg-orange-500
          "
        >
          {Array.from({ length: sourcesCount }, (_, i) => (
            <div key={i} className="flex gap-6 h-max p-4">
              <SourceLink label1="source_chapter_link" />
              <SourceLink label1="source_readable_link" />
            </div>
          ))}
          <div className="flex gap-6 h-max p-4">
            <div className="flex justify-center items-center bg-[#1a1d26] border border-dashed border-[#282D3E] h-18 w-full rounded-lg">
              <button 
                className="flex justify-center items-center gap-2 text-gray-400 text-sm font-medium hover:text-white cursor-pointer
                hover:scale-110 transition-all duration-200 active:scale-95 w-full h-full"
                onClick={() => setSourcesCount(prev => prev + 1)}
              >
                <Plus className="text-gray-300" size={32} />
              </button>
            </div>
          </div>
        </div>
        <QueuedList />
      </div>
    </div>
  )
}


export default Sources