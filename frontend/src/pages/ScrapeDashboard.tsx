import LoadingState from "../components/ui/LoadingState"
import ScrapeCard from "../components/ui/ScrapeCard"
import SearchBar from "../components/ui/SearchBar"
import FilterBar from "../components/ui/FilterBar"
import { useComics } from "../context/ComicsContext"

function ScrapeDashboard() {
  const {
    tag, isLoading, comics, actionComics, 
    comedyComics, romanceComics, fantasyComics, 
    sciFiComics, horrorComics, searchComics, scrapedComics, pendingComics
  } = useComics();

  const data =
    tag === "action" ? actionComics :
    tag === "comedy" ? comedyComics :
    tag === "romance" ? romanceComics :
    tag === "fantasy" ? fantasyComics :
    tag === "sci-fi" ? sciFiComics :
    tag === "horror" ? horrorComics :
    tag === "scraped" ? scrapedComics :
    tag === "pending" ? pendingComics :
    comics;

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-4">
        <div className="flex w-full gap-4 flex-col 2xl:flex-row">
          <SearchBar />
          <FilterBar />
        </div>
        <div>
          <button 
            className="whitespace-nowrap ml-auto mr-6 px-3 py-1.5 rounded-md font-bold hover:bg-[#E67E22] bg-[#D35400] text-white cursor-pointer"
          >
            Scrape All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(350px,1fr))] gap-4 h-[80vh] items-start content-start py-4 pr-2 overflow-y-auto
      [&::-webkit-scrollbar]:w-2.5 
      [&::-webkit-scrollbar-track]:bg-transparent 
      [&::-webkit-scrollbar-thumb]:rounded-full 
      [&::-webkit-scrollbar-thumb]:bg-orange-500 
      hover:[&::-webkit-scrollbar-thumb]:bg-orange-500
      ">
        {isLoading
          ? <LoadingState />
          : searchComics
            ? searchComics?.map((comic, index) => {
                return (
                  <ScrapeCard key={comic.comicsId} comic={comic} index={index+1} />
                )
              })
            : data?.data.map((comic, index) => {
              return (
                <ScrapeCard key={comic.comicsId} comic={comic} index={index+1} />
              )
            })
        }
      </div>
    </div>
  )
}

export default ScrapeDashboard