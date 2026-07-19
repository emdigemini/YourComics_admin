import { useState } from "react";
import type { ComicsDataType } from "../../.."
import axios from "axios";
import toast from "react-hot-toast";
import { useComics } from "../../../context/ComicsContext";
import { based_url } from "../../../services/axios";
import DeleteModal from "../DeleteModal";

interface ErrorResponse {
  message: string;
}

interface ItemProps {
  comic: ComicsDataType;
  index: number;
  isRecommendation: boolean;
}

export default function ListItem({ comic, index, isRecommendation }: ItemProps) {
  const { fetchManuallyAdded, fetchRecommendations } = useComics();
  const [deleteModal, setDeleteModal] = useState(""); 
  const { comicsId, title, status, chapters, readable, rank } = comic;

  const confirmDelete = async ({id}: {id: string}) => {
    try {
      const res = await axios.delete(`${based_url}/comics/delete/${id}`);
      toast.success(res.data.message);
      setDeleteModal("");
      fetchManuallyAdded({ page: 1, reload: true });
    } catch (err: unknown) {
      console.error(`Failed to delete ${title}`, err);
      if (axios.isAxiosError<ErrorResponse>(err)) {
        toast.error(err.response?.data.message ?? "Something went wrong.");
      } else {
        toast.error("An unexpected error occurred.");
      }
    }
  }

  const toggleRecommendation = async () => {
    try {
      await axios.patch(`${based_url}/comics/recommendations/${comicsId}/toggle`);
      fetchRecommendations();
    } catch (err) {
      console.error("Failed to toggle recommendations:", err);
    }
  }

  return (
    <>
      <div className="relative flex items-center justify-between border-b border-[#282D3E] px-1.5 h-18">
        <div className="absolute top-1.5 flex gap-8">
          <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
            status: {status}
          </p>
          <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
            chapters: {chapters}
          </p>
          <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
            readable: {readable}
          </p>
          <p className="uppercase text-[9px] font-semibold tracking-wider text-zinc-400">
            rank: {rank}
          </p>
        </div>
        <p className="text-zinc-100 text-sm font-medium line-clamp-2">
          <span className="text-amber-500 font-bold">#{index}</span> {title}
        </p>
        <div className="flex gap-2 mt-2">
          <button 
            className="text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 transition-colors py-1.5 px-3 rounded-md cursor-pointer"
          >
            Scrape
          </button>
          <button 
            className="text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 active:bg-rose-700 transition-colors py-1.5 px-3 rounded-md cursor-pointer"
            onClick={() => {
              if (isRecommendation) {
                toggleRecommendation();
              } else {
                setDeleteModal(comicsId);
              }
            }}
          >
            Remove
          </button>
        </div>
      </div>
      {deleteModal === comicsId && (
        <DeleteModal 
          title={title} 
          id={comicsId} 
          onConfirm={confirmDelete}
          onClose={() => setDeleteModal("")} />
      )}
    </>
  )
}