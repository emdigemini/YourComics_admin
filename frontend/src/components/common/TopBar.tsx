import { useLocation } from "react-router-dom"

export default function TopBar() {
  const pathname = useLocation().pathname;
  const pathLabel = [
    {
      pathId: "/",
      label: "Scraping",
      desc: "Manage scraping jobs and monitor your manga database.",
    },
    {
      pathId: "/sources",
      label: "Sources",
      desc: "Manage scraping sources, queue manga for scraping, import MangaDex titles by ID, and configure recommendations.",
    },
    {
      pathId: "/settings",
      label: "Settings",
      desc: "Configure scraper behavior, manage source settings, and automate synchronization schedules.",
    },
  ];

  const currentPage =
    pathLabel.find((item) => item.pathId === pathname) || pathLabel[0];


  return (
    <header className="flex h-25 items-center justify-between border-b border-[#282D3E] bg-[#1E222F] px-8 py-4 select-none">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {currentPage.label}
        </h1>
        <p className="text-sm text-[#7F8C8D]">
          {currentPage.desc}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-semibold text-white">
            Admin
          </p>
          <p className="text-xs text-[#7F8C8D]">
            Administrator
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E67E22] text-white font-bold shadow-lg shadow-[#E67E22]/20">
          A
        </div>
      </div>
    </header>
  )
}