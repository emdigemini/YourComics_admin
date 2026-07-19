import { useState } from "react";
import { useComics } from "../../../context/ComicsContext";
import ListItem from "./ListItem";
import { type ChangeEvent } from "react";
import { X } from "lucide-react";
import axios from "axios";
import { based_url } from "../../../services/axios";

export default function ManuallyAdd() {
  const { manuallyAdded } = useComics();
  const [showCreateModal, setCreateShowModal] = useState(false);  
  
  return (
    <>
      <div className="w-120 2xl:h-[calc(100vh-135px)] h-[40vh] bg-[#1E222F] border border-[#282D3E] rounded-xl flex flex-col">
        <div className="flex items-center justify-between border-b border-[#282D3E] p-4">
          <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
            Custom Add
          </h2>
          <button className="text-lg border border-gray-400 text-white px-4 cursor-pointer rounded-md hover:bg-gray-50/10"
            onClick={() => setCreateShowModal(true)}
          >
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
            <ListItem 
              key={comic.comicsId} 
              comic={comic} 
              index={index + 1}
              isRecommendation={false}
            />
          ))}
        </div>
      </div>
      {showCreateModal && <AddIDs setCreateShowModal={setCreateShowModal} />}
    </>
  )
}

function AddIDs({ setCreateShowModal }: { setCreateShowModal: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { fetchManuallyAdded } = useComics();
  const [inputs, setInputs] = useState<string[]>(['', '']);
  const [submittedIds, setSubmittedIds] = useState("");
  const [error, setError] = useState<string>('');

  const handleInputChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const newInputs = [...inputs];
    newInputs[index] = event.target.value;
    setInputs(newInputs);
  };

  const addInputFields = () => {
    setInputs([...inputs, '']);
  };

  const removeInputFields = ({idx}: {idx: number}) => {
    const newInputs = inputs.filter((_, index) => index !== idx);
    setInputs(newInputs);
  }

  const handleSubmit = () => {
    const filteredIds = inputs.map(id => id.trim()).filter(id => id !== '');

    if (filteredIds.length === 0) {
      setError('Please enter at least one ID to fetch.');
      return;
    }

    setError('');
    manuallyAdd({ ids: filteredIds });
  };

  const manuallyAdd = async ({ ids }: { ids: string[] }) => {
    try {
      const res = await axios.post(`${based_url}/mangadex/manual-add`, { ids });
      setSubmittedIds(res.data.message);
      fetchManuallyAdded({ page: 1, reload: true });
    } catch (err) {
      console.error("Failed to add IDs:", err);
    }
  } 
  
  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/5 h-screen w-screen flex items-center justify-center"
      onClick={() => setCreateShowModal(false) }
    >
      <div className="max-w-sm mx-auto my-12 bg-[#1E222F] p-6 rounded-lg shadow-md font-sans border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-5 text-white">Add IDs</h2>

        <div className="space-y-4 mb-4 pl-2 pr-4 max-h-100 overflow-hidden overflow-y-auto
        [&::-webkit-scrollbar]:w-1.5 
        [&::-webkit-scrollbar-track]:bg-transparent 
        [&::-webkit-scrollbar-thumb]:rounded-full 
        [&::-webkit-scrollbar-thumb]:bg-orange-500 
        hover:[&::-webkit-scrollbar-thumb]:bg-orange-500
        ">
          {inputs.map((value, index) => (
            <div key={index} className="flex flex-col">
              <label className="text-sm font-semibold mb-1 text-white">Enter ID#{index+1}</label>
              <div className="group focus-within:border-gray-200 pl-3 pr-2 flex items-center gap-2 border border-gray-700 has-[button:hover]:border has-[button:hover]:border-red-500 rounded-md">
                <input
                  type="text"
                  value={value}
                  onChange={(e) => handleInputChange(index, e)}
                  placeholder={`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`}
                  className="w-full py-2 group border-none rounded-md focus:outline-none focus:text-white focus:border-transparent text-white transition"
                />
                {inputs.length > 1 && (
                  <button className="text-gray-400 hover:text-red-500 active:scale-95 cursor-pointer"
                    onClick={() => removeInputFields({idx: index})}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addInputFields}
          className="mb-5 px-4 py-2 w-full bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-md shadow-sm transition cursor-pointer"
        >
          Add +1 Input
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md shadow-sm transition cursor-pointer"
        >
          Fetch IDs
        </button>

        {error && (
          <div className="mt-5 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200">
            {error}
          </div>
        )}

        {submittedIds && (
          <div className="mt-5 p-3 bg-gray-100 text-gray-800 text-sm rounded-md border border-gray-200">
            <span className="whitespace-pre-line">{submittedIds}</span>
          </div>
        )}
      </div>
    </div>
  )
}