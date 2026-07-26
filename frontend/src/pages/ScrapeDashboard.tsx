import LoadingState from "../components/ui/LoadingState"
import ScrapeCard from "../components/ui/ScrapeCard"
import SearchBar from "../components/ui/SearchBar"
import FilterBar from "../components/ui/FilterBar"
import { useComics } from "../context/ComicsContext"
import { useState } from "react"
import Details from "../components/common/Details"
import ScrapeComics from "../components/common/ScrapeComics"

function ScrapeDashboard() {
  const [viewDetails, setViewDetails] = useState("");
  const [scrapeComics, setScrapeComics] = useState<string[]>([]);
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

  const comicsId =
    data?.data.find(comic => comic.comicsId === viewDetails)?.comicsId || searchComics?.find(comic => comic.comicsId === viewDetails)?.comicsId;

  if (!data) return;

  const dataLists = data?.data
    ?.filter(comic => scrapeComics.includes(comic.comicsId))
    .map(comic => comic.comicsId);

const scrapeLists =
  dataLists?.length > 0
    ? dataLists
    : searchComics
        ?.filter(comic => scrapeComics.includes(comic.comicsId))
        .map(comic => comic.comicsId) ?? [];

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
          : searchComics?.length === 0 
          ? <NoComicsFound isSearch={true} />
          : (!data || data?.data.length === 0)
            ? <NoComicsFound />
            : searchComics
            ? searchComics?.map((comic, index) => {
                return (
                  <ScrapeCard
                    key={comic.comicsId}
                    comic={comic}
                    index={index+1}
                    onDetails={() => setViewDetails(comic.comicsId)}
                    onScrape={() => setScrapeComics([comic.comicsId])}
                  />
                )
              })
            : data?.data.map((comic, index) => {
              return (
                <ScrapeCard 
                  key={comic.comicsId}
                  comic={comic}
                  index={index+1}
                  onDetails={() => setViewDetails(comic.comicsId)}
                  onScrape={() => setScrapeComics([comic.comicsId])}
                />
              )
            })
        }
      </div>
        {comicsId && (
          <Details comicsId={comicsId} onClose={() => setViewDetails("")} />
        )}
        {scrapeLists?.length > 0 && (
          <ScrapeComics scrapeLists={scrapeLists} onClose={() => setScrapeComics([])} />
        )}
    </div>
  )
}

function NoComicsFound({ isSearch = false }: { isSearch?: boolean; }) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 my-12 max-w-md mx-auto">
      
      <h3 className="text-xl font-bold text-gray-800 dark:text-zinc-200 mb-2">
        {isSearch ? "No Comics Found." : "No Content Yet."}
      </h3>

      <p className="text-gray-500 dark:text-zinc-400 text-sm mb-6 leading-relaxed">
        {isSearch 
          ? "Try checking the spelling or searching for a different title or character." 
          : "The server might be offline, or there is currently no data to fetch. Please try refreshing or checking back later."
        }
      </p>

    </div>
  );
}
export default ScrapeDashboard