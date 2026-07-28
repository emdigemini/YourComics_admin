import { useCallback, useEffect, useRef, useState } from "react";
import type { Props, ComicsType, ComicsDataType } from "..";
import { ComicsContext } from "./ComicsContext";
import axios from "axios";
import { based_url } from "../services/axios";
import toast from "react-hot-toast";
import { io, Socket } from "socket.io-client";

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
  const [ scrapedComics, setScrapedComics ] = useState<ComicsType | null>(null);
  const [ pendingComics, setPendingComics ] = useState<ComicsType | null>(null);
  const [ recoComics, setRecoComics ] = useState<ComicsDataType[]>([]);

  const [ connected, setConnected ] = useState(false);
  const [ socketId, setSocketId ] = useState("");
  const socketRef = useRef<Socket | null>(null);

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
      scraped: scrapedComics,
      pending: pendingComics,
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
      } else if (tagName === "pending") {
        setPendingComics(res.data);
      } else if (tagName === "scraped") {
        setScrapedComics(res.data);
      } else {
        setComics(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch comics:", err);
    } finally {
      setIsLoading(false);
    }
  }, [actionComics, comedyComics, comics, fantasyComics, horrorComics, romanceComics, sciFiComics, scrapedComics, pendingComics]);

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

  const fetchManuallyAdded = useCallback(async ({ page, reload }: { page: number, reload: boolean }) => {
    if(!reload)
      return;
    try {
      setIsLoading(true);
      const res = await axios.get(`${based_url}/comics/manually-added?page=${page}`); 
      setManuallyAdded(res.data);
    } catch (err) {
      console.error("Failed to custom added comics:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchRecommendations = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(`${based_url}/comics/recommendations`);
      setRecoComics(res.data.result);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? "Something went wrong");
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function syncComics() {
      await fetchComicsByCat({ tag, page: 1 });
      await fetchManuallyAdded({ page: 1, reload: true });
      await fetchRecommendations();
    };
    syncComics();
  }, [fetchComicsByCat, fetchManuallyAdded, tag]);

  useEffect(() => {
    const socket = io("http://localhost:5002", {
      transports: ["websocket"],
      withCredentials: true,
      reconnectionAttempts: 30,
      reconnectionDelay: 2000
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected successfully!");
      setConnected(true);
      setSocketId(socket.id ?? "");
    })

    socket.on("scrape-message", ({ message }: { message: string }) => {
      toast.loading(message, {
        id: "scrape-progress",
      });
    });

    socket.on("buffer-finished", ({ message }: { message: string }) => {
      toast.success(message, {
        id: "scrape-progress",
      });
    });

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);

  return (
    <ComicsContext.Provider value={{ tag, setTag, setIsLoading, isLoading, comics, actionComics, comedyComics, romanceComics, fantasyComics, sciFiComics, horrorComics, searchComics, manuallyAdded, scrapedComics, pendingComics, recoComics, searchData, fetchManuallyAdded, fetchRecommendations,
    connected, socketId
    }}>
      {children}
    </ComicsContext.Provider>
  )
}

export default ComicsProvider