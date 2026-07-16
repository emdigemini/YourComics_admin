import type { ComicsDataType } from '../..';
import { ListRestart, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

function ScrapeCard({ comic }: { comic: ComicsDataType }) {
  const {
    comicsId,
    title, 
    status,
    scrapeState,
    chapters,
    readable,
    rank
  } = comic;
  // const { 
  //   title = "Unknown Manga", 
  //   chapter = "Ch. 0", 
  //   status = "Ongoing", 
  //   scrapedCount = 0, 
  //   totalImages = "0/0",
  //   lastSynced = "Never",
  //   scrapeState = "PENDING",
  //   queuePosition = null,
  //   genre = ""
  // } = manga;

  const stateConfig = {
    pending: {
      bg: 'border-[#E67E22]/20 bg-[#E67E22]/5',
      badge: 'bg-[#3D2612] text-[#E67E22] border-[#E67E22]/30',
      text: 'PENDING',
      icon: <ListRestart size={14} className="text-[#E67E22]" />
    },
    queued: {
      bg: 'border-[#3498DB]/20 bg-[#3498DB]/5',
      badge: 'bg-[#1A365D] text-[#3498DB] border-[#3498DB]/30',
      text: 'QUEUED',
      icon: <Loader2 size={14} className="text-[#3498DB] animate-spin" />
    },
    error: {
      bg: 'border-[#E74C3C]/20 bg-[#E74C3C]/5',
      badge: 'bg-[#4A1515] text-[#E74C3C] border-[#E74C3C]/30',
      text: 'ERROR',
      icon: <AlertCircle size={14} className="text-[#E74C3C]" />
    },
    success: {
      bg: 'border-[#2ECC71]/20 bg-[#2ECC71]/5',
      badge: 'bg-[#1B4332] text-[#2ECC71] border-[#2ECC71]/30',
      text: 'SUCCESS',
      icon: <CheckCircle2 size={14} className="text-[#2ECC71]" />
    }
  };

  const currentState = stateConfig[scrapeState as keyof typeof stateConfig] || stateConfig.pending;

  return (
    <div className={`w-full max-w-md bg-[#1E222F] border rounded-xl p-4 transition-all duration-200 hover:border-[#282D3E] hover:shadow-lg flex flex-col gap-3 select-none ${currentState.bg}`}>
      
      {/* Header Info: Title & Action Badge */}
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-bold text-base truncate tracking-wide">#{rank} {title}</h3>
          <div className='flex gap-4 items-center mt-1.5'>
            <p className="flex items-center uppercase text-xs text-[#7F8C8D] font-medium">
              chapter <span className="mx-1 text-[#282D3E]">•</span> <span className="text-gray-400">{status}</span>
            </p>
            <p className="flex items-center gap-1 text-xs text-gray-500">
              <span className="font-medium uppercase tracking-wide text-gray-400">
                Source
              </span>
              <span className="rounded-md bg-gray-800/50 px-2 py-0.5 font-semibold text-gray-300">
                MangaKatana
              </span>
            </p>
          </div>
        </div>
        
        {/* State Badge */}
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded border text-[10px] font-bold tracking-wider ${currentState.badge}`}>
          {currentState.icon}
          {currentState.text}
        </div>
      </div>

      {/* Meta Specs Area */}
      <div className="grid grid-cols-3 gap-2 bg-[#161922] p-3 rounded-lg border border-[#282D3E]/30 text-xs">
        <div className="flex flex-col gap-0.5">
          <span className="text-[#7F8C8D] text-[10px] uppercase font-semibold tracking-wider">Chapters</span>
          <span className="text-white font-medium">{chapters}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[#7F8C8D] text-[10px] uppercase font-semibold tracking-wider">Readable</span>
          <span className="text-white font-medium">{readable}</span>
        </div>
        <div className="flex gap-0.5">
          <button className="text-[#e0e0e0] ml-auto text-[10px] uppercase font-semibold tracking-wider border border-[#e0e0e0] rounded-sm px-4 py-1.5 cursor-pointer transition-all duration-300 hover:bg-[#e0e0e0] hover:text-[#121212]">
            Details
          </button>
        </div>
      </div>

      {/* Footer Area: Extra Info & Interactive Buttons */}
      <div className="flex justify-between items-center mt-1 pt-2 border-t border-[#282D3E]/50">
        <span className="text-[11px] text-[#7F8C8D] font-medium">
          Queue Pos #3
        </span>

        {/* Dynamic Action Buttons base sa status */}
        <div className="flex items-center gap-2">
          {/* {scrapeState === 'ERROR' && (
            <button className="flex items-center gap-1 text-[11px] text-[#E74C3C] bg-[#4A1515]/30 hover:bg-[#4A1515]/60 border border-[#E74C3C]/20 px-2.5 py-1.5 rounded-md font-semibold cursor-pointer transition-all">
              <AlertCircle size={12} />
              View Logs
            </button>
          )} */}

          <button className={`
            flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-md font-bold cursor-pointer transition-all shadow-sm
            ${scrapeState === 'pending' 
              ? 'bg-[#E67E22] hover:bg-[#D35400] text-white' 
              : 'bg-[#27b611] hover:bg-[#1d8b2d] text-gray-200 border border-[#7F8C8D]/10'
            }
          `}
            onClick={() => console.log(comicsId)}
          >
            {/* <RefreshCw size={12} className={scrapeState === 'QUEUED' ? 'animate-spin' : ''} /> */}
            {scrapeState === 'pending' ? 'Scrape' : 'Re-Sync'}
          </button>
        </div>
      </div>

    </div>
  );
}

export default ScrapeCard;