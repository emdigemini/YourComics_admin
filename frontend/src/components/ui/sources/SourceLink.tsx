import { useState } from "react";

export default function SourceLink({ label1, label2 }: { label1: string, label2: string }) {
  const [ editChaptLink, setEditChaptLink ] = useState(false);

  return (
    <div className="flex flex-col gap-2 h-max w-full text-sm">
      <p className="font-semibold text-gray-200 text-sm">{label1}</p>
      
      {/* Container ng Box */}
      <div className="border border-[#282D3E] rounded-md overflow-hidden flex flex-col">
        <label 
          className="bg-[#282D3E] text-gray-400 text-[11px] font-medium uppercase px-3 py-2 cursor-pointer select-none"
          htmlFor={label2}
          onDoubleClick={() => setEditChaptLink(prev => !prev)}
        >
          {label2}
        </label>

        <div className={`px-3 py-2.5 flex items-center min-h-10 w-full
            ${editChaptLink ? "bg-[#2b2c30]" : "bg-[#1a1d26]"}
          `}>
          {editChaptLink ? (
            <input 
              id={label2} 
              type="text" 
              value="https://mangakatana.com/manga/onepunch-man.437" 
              className="bg-transparent text-gray-200 w-full outline-none text-xs"
              autoFocus
            />
          ) : (
            <button 
              className="text-gray-300 text-xs text-left w-full truncate hover:text-white transition-colors"
              onDoubleClick={() => setEditChaptLink(prev => !prev)}
            >
              https://mangakatana.com/manga/onepunch-man.437
            </button>
          )}
        </div>
      </div>
    </div>
  )
}