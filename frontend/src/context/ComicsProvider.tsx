import { useCallback, useEffect, useState } from "react";
import type { Props, ComicsType, ComicsDataType } from "..";
import { ComicsContext } from "./ComicsContext";
import axios from "axios";

const based_url = import.meta.env.VITE_API_URL;
function ComicsProvider({ children }: Props) {
  const [ isLoading, setIsLoading ] = useState(false); 
  const [ tag, setTag ] = useState<string | "all">("all");
  const [ comics, setComics ] = useState<ComicsType | null>(null);
  const [ actionComics, setActionComics ] = useState<ComicsType | null>(null);
  const [ comedyComics, setComedyComics ] = useState<ComicsType | null>(null);
  const [ romanceComics, setRomanceComics ] = useState<ComicsType | null>(null);
  const [ fantasyComics, setFantasyComics ] = useState<ComicsType | null>(null);
  const [ sciFiComics, setSciFiComics ] = useState<ComicsType | null>(null);
  const [ horrorComics, setHorrorComics ] = useState<ComicsType | null>(null);
  const [ searchComics, setSearchComics ] = useState<ComicsDataType[] | null>(null);
  const [ manuallyAdded, setManuallyAdded ] = useState<ComicsType | null>(null);

  const fetchComicsByCat = useCallback(async ({
    tag,
    page,
  }: {
    tag: string;
    page: number;
  }) => {
    const existingData = {
      action: actionComics,
      comedy: comedyComics,
      romance: romanceComics,
      fantasy: fantasyComics,
      "sci-fi": sciFiComics,
      horror: horrorComics,
      all: comics,
    }[tag];

    if (existingData?.data?.length) {
      return;
    }

    try {
      setIsLoading(true);

      const res = await axios.get(`${based_url}/comics/sync`, {
        params: {
          tag,
          page,
        },
      });

      const tagName = res.data.tag;

      if (tagName === "action") {
        setActionComics(res.data);
      } else if (tagName === "comedy") {
        setComedyComics(res.data);
      } else if (tagName === "romance") {
        setRomanceComics(res.data);
      } else if (tagName === "fantasy") {
        setFantasyComics(res.data);
      } else if (tagName === "sci-fi") {
        setSciFiComics(res.data);
      } else if (tagName === "horror") {
        setHorrorComics(res.data);
      } else {
        setComics(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch comics:", err);
    } finally {
      setIsLoading(false);
    }
  }, [actionComics, comedyComics, comics, fantasyComics, horrorComics, romanceComics, sciFiComics]);

  const searchData = useCallback(async ({ title }: { title: string }) => {
    if (!title.trim()) return setSearchComics(null);

    try {
      setIsLoading(true);
      const res = await axios.get(`${based_url}/comics/title?search=${title}`);
      setSearchComics(res.data);
    } catch (err) {
      console.error("Failed to search comics:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchManuallyAdded = async ({ page }: { page: number }) => {
    try {
      setIsLoading(true);
      const res = await axios.get(`${based_url}/comics/manually-added?page=${page}`); 
      setManuallyAdded(res.data);
    } catch (err) {
      console.error("Failed to custom added comics:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function syncComics() {
      await fetchComicsByCat({ tag, page: 1 });
      await fetchManuallyAdded({ page: 1 });
    };
    syncComics();
  }, [fetchComicsByCat, tag]);

  return (
    <ComicsContext.Provider value={{ tag, setTag, isLoading, comics, actionComics, comedyComics, romanceComics, fantasyComics, sciFiComics, horrorComics, searchComics, manuallyAdded, searchData }}>
      {children}
    </ComicsContext.Provider>
  )
}

export default ComicsProvider