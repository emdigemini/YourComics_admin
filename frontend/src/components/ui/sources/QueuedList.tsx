function QueuedList() {
  const queuedData = [
    { id: 1, title: 'Attack on Titan', source: 'Attack on Titan', progress: 60, status: 'Demarted' },
    { id: 2, title: 'Demon Slayer', source: 'Demon Slayer', progress: 0, status: 'Complete' },
    { id: 3, title: 'Reincarnation Coliseum: The Weakest Skill Conquers the Strongest Women and Creates a Harem', source: 'Demon Slayer', progress: 0, status: 'Demarted' },
    { id: 4, title: 'One Piece (Manga)', source: 'Mangs on Titan', progress: 0, status: 'Demarted' },
    { id: 5, title: 'Maru Kanva (Manga)', source: 'Demon Slayer', progress: 0, status: 'Demarted' },
  ];

  return (
    <div className="w-full bg-[#161821] rounded-xl border border-[#282D3E] p-5">
      <h2 className="text-white text-lg font-semibold mb-2.5 pb-2.5 border-b border-[#282D3E]">Queued List</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          
          <thead>
            <tr className="border-b border-[#282D3E]">
              <th className="pb-3 text-sm font-semibold text-gray-200">Manga Title</th>
              <th className="pb-3 text-sm font-semibold text-gray-200">Source</th>
              <th className="pb-3 text-sm font-semibold text-gray-200">Progress</th>
              <th className="pb-3 text-sm font-semibold text-gray-200">Status</th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {queuedData.map((item, index) => (
              <tr 
                key={item.id} 
                className={index !== queuedData.length - 1 ? "border-b border-[#282D3E]" : ""}
              >
                <td className="py-4 text-gray-100 font-medium pr-4 line-clamp-1 w-full">
                  {item.title}
                </td>
                
                <td className="py-4 text-gray-300 pr-4">
                  {item.source}
                </td>
                
                <td className="py-4 pr-4">
                  <div className="w-24 h-1.5 bg-[#282D3E] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full" 
                      style={{ width: `${item.progress}%` }}
                    ></div>
                  </div>
                </td>
                
                {/* Status */}
                <td className="py-4 text-gray-300 pr-4">
                  {item.status}
                </td>
              </tr>
            ))}
          </tbody>
          
        </table>
      </div>
    </div>
  );
};

export default QueuedList;