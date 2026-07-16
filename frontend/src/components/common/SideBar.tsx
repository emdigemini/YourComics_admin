import { SquareScissors, Database, Network, Settings } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

function SideBar() {
  const navigate = useNavigate();
  const pathname = useLocation().pathname;

  const menuItems = [
    { id: '/', label: 'Scraping', icon: <Network size={20} /> },
    { id: '/sources', label: 'Sources', icon: <Database size={20} /> },
    { id: '/settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <aside className="w-65 bg-[#1E222F] flex flex-col justify-between border-r border-[#282D3E] p-6 h-screen select-none">
      
      <div>
        <div className="flex items-center gap-3 pl-2 mb-10">
          <SquareScissors className="text-[#E67E22]" size={24} />
          <span className="text-xl font-bold tracking-wide text-white flex items-baseline">
            Scraper
            <span className="text-xs text-[#7F8C8D] font-normal ml-1.5">v1</span>
          </span>
        </div>

        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(`${item.id}`)}
                className={`
                  relative flex items-center gap-3.5 px-4 py-3 w-full rounded-lg 
                  text-sm font-medium transition-all duration-200 cursor-pointer text-left
                  ${isActive 
                    ? 'bg-[#282D3E] text-white font-semibold' 
                    : 'text-[#7F8C8D] hover:bg-[#282D3E] hover:text-white'
                  }
                `}
              >
                {isActive && (
                  <span className="absolute left-0 top-[25%] h-1/2 w-1 bg-[#E67E22] rounded-r-md" />
                )}
                <div className="shrink-0">{item.icon}</div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#282D3E] pt-4">
        <div className="flex items-center gap-2 bg-[#161922] px-3.5 py-2.5 rounded-md">
          <span className="w-2 h-2 bg-[#2ECC71] rounded-full animate-pulse shadow-[0_0_8px_#2ECC71]"></span>
          <span className="text-[11px] font-semibold text-[#2ECC71] tracking-wider uppercase">
            Tool: RUNNING
          </span>
        </div>
      </div>

    </aside>
  );
}

export default SideBar;