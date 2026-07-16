import { createContext, useContext } from "react";
import type { ComicsType } from "..";

type ComicsContextType = {
  tag: string;
  setTag: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  comics: ComicsType | null;
  actionComics: ComicsType | null;
  comedyComics: ComicsType | null;
  romanceComics: ComicsType | null;
  fantasyComics: ComicsType | null;
  sciFiComics: ComicsType | null;
  horrorComics: ComicsType | null;
};

export const ComicsContext = createContext<ComicsContextType | undefined>(undefined);

export function useComics() {
  const context = useContext(ComicsContext);

  if (!context) {
    throw new Error("useComics must be used within a ComicsProvider");
  }

  return context;
}