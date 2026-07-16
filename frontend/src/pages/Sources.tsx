import Recommendations from "../components/ui/sources/Recommendations";
import CardList from "../components/ui/sources/CardList";
import SourceLink from "../components/ui/sources/SourceLink";
import QueuedList from "../components/ui/sources/QueuedList";

function Sources() {

  return (
    <div className="flex gap-6 2xl:gap-0 2xl:justify-around">
      <div className="flex gap-6 w-max flex-col 2xl:flex-row">
        <Recommendations />
        <CardList />
      </div>
      <div className="flex flex-col gap-6 w-180">
        <div className="flex gap-6 bg-[#1E222F] h-max border border-[#282D3E] rounded-xl p-4">
          <SourceLink label1="Source for chapters" label2="source_chapter_link" />
          <SourceLink label1="Source for readable chapters" label2="source_readable_link" />
        </div>
        <QueuedList />
      </div>
    </div>
  )
}


export default Sources