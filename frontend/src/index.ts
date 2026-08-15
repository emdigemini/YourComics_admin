export type Props = {
  children: React.ReactNode; 
}

export type ComicsDataType = {
  comicsId: string;
  title: string;
  status: string;
  coverUrl?: string;
  isScraped: boolean;
  scrapeState: string;
  chapters: number;
  readable: number;
  manuallyAdded?: boolean;
  isRecommended?: boolean;
  chapterNumSrc?: string;
  chapterPageSrc?: string;
  rank: number;
};

export type PaginationType = {
  limit: number;
  offset: number;
  page: number;
  tag?: string;
}

export type ComicsType = {
  data: ComicsDataType[];
  pagination: PaginationType;
}

export interface scrapeUrl {
  comicsId?: string;
  chapterNumSrc?: string
  chapterPageSrc?: string;
}
