import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useComics } from '../../context/ComicsContext';

export default function SearchBar() {
  const { searchData } = useComics();
  const [ search, setSearch ] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      searchData({ title: search });
    }, 750);
    
    return () => clearTimeout(timer);
  }, [search, searchData]);

  return (
    <div className="relative flex items-center w-full max-w-md select-none">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
        <Search size={18} className="text-[#7F8C8D]" />
      </div>
      
      <input
        type="text"
        placeholder="Search manga/manhwa..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-112.5 pl-11 pr-4 py-2.5 bg-[#282D3E] text-white text-sm rounded-lg border border-[#282D3E] placeholder-[#7F8C8D] focus:outline-none focus:border-[#E67E22]/50 focus:ring-1 focus:ring-[#E67E22]/30 transition-all duration-200"
      />
    </div>
  );
}