import { createContext, useContext } from "react";
import type { ComicsDataType, ComicsType } from "..";

type ComicsContextType = {
  tag: string;
  setTag: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  comics: ComicsType | null;
  actionComics: ComicsType | null;
  comedyComics: ComicsType | null;
  romanceComics: ComicsType | null;
  fantasyComics: ComicsType | null;
  sciFiComics: ComicsType | null;
  horrorComics: ComicsType | null;
  searchComics: ComicsDataType[] | null;
  manuallyAdded: ComicsType | null;
  scrapedComics: ComicsType | null;
  pendingComics: ComicsType | null;
  recoComics: ComicsDataType[];
  searchData: (params: { title: string }) => Promise<void>;
  fetchManuallyAdded: (params: { page: number, reload: boolean }) => Promise<void>;
  fetchRecommendations: () => Promise<void>;
  connected: boolean;
  socketId: string;
};

export const ComicsContext = createContext<ComicsContextType | undefined>(undefined);

export function useComics() {
  const context = useContext(ComicsContext);

  if (!context) {
    throw new Error("useComics must be used within a ComicsProvider");
  }

  return context;
}