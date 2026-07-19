import { useComics } from "../../../context/ComicsContext"
import ListItem from "./ListItem"

export default function Recommendations() {
  const { recoComics } = useComics();
  const limit = 15;

  return (
    <div className="w-120 2xl:h-[calc(100vh-135px)] h-[40vh] bg-[#1E222F] border border-[#282D3E] rounded-xl flex flex-col">
      <div className="flex items-center justify-between border-b border-[#282D3E] p-4">
        <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
          Recommendations
        </h2>
        <p className="text-white">{recoComics?.length}/15</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 min-h-0
        [&::-webkit-scrollbar]:w-1.5 
        [&::-webkit-scrollbar-track]:bg-transparent 
        [&::-webkit-scrollbar-thumb]:rounded-full 
        [&::-webkit-scrollbar-thumb]:bg-orange-500 
        hover:[&::-webkit-scrollbar-thumb]:bg-orange-500
      ">
        { recoComics?.length === 0
          ? <NoRecommendations />
          : recoComics?.slice(0, limit).map((comic, index) => (
              <ListItem 
                key={comic.comicsId} 
                comic={comic} 
                index={index + 1} 
                isRecommendation={true}
              />
            ))
        }
      </div>
    </div>
  )
}

function NoRecommendations() {
  return (
    <div className="flex min-h-75 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-10 text-center">
    <h3 className="mt-5 text-xl font-semibold text-zinc-100">
      No Recommendations Available
    </h3>

    <p className="mt-2 max-w-md text-sm leading-6 text-zinc-400">
      There are currently no recommended comics to display. Reload the page or
      add some recommendations from the scraping dashboard.
    </p>
  </div>
  )
}
