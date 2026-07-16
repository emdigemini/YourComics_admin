import { useComics } from "../../../context/ComicsContext";
import ListItem from "./ListItem";

export default function CardList() {
  const { manuallyAdded } = useComics();
  
  return (
    <div className="w-120 2xl:h-[calc(100vh-135px)] h-[40vh] bg-[#1E222F] border border-[#282D3E] rounded-xl flex flex-col">
      <div className="flex items-center justify-between border-b border-[#282D3E] p-4">
        <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
          Custom Add
        </h2>
        <button className="text-lg border border-gray-400 text-white px-4 cursor-pointer rounded-md hover:bg-gray-50/10">
          Add New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 min-h-0
        [&::-webkit-scrollbar]:w-1.5 
        [&::-webkit-scrollbar-track]:bg-transparent 
        [&::-webkit-scrollbar-thumb]:rounded-full 
        [&::-webkit-scrollbar-thumb]:bg-orange-500 
        hover:[&::-webkit-scrollbar-thumb]:bg-orange-500
      ">
        {manuallyAdded?.data?.map((comic, index) => (
          <ListItem key={comic.comicsId} comic={comic} rank={index + 1} />
        ))}
      </div>
    </div>
  )
}