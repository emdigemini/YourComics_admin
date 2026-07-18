import { useComics } from "../../context/ComicsContext";

const filters = [
  "All",
  "Action",
  "Comedy",
  "Romance",
  "Fantasy",
  "Sci-Fi",
  "Horror",
  "Scraped",
  "Pending"
];

export default function FilterBar() {
  const { tag, setTag } = useComics();

  return (
    <div className="flex flex-wrap gap-2 overflow-x-auto scrollbar-hide">
      {filters.map((filter) => (
        <button
          key={filter}
          onClick={() => setTag(filter.toLowerCase())}
          className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
            tag === filter.toLowerCase()
              ? "bg-orange-500 text-white"
              : "bg-[#282D3E] text-gray-300 hover:bg-[#343B52] hover:text-white"
          }`}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}