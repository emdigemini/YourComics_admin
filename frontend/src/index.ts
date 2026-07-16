export type Props = {
  children: React.ReactNode; 
}

export type ComicsDataType = {
  comicsId: string;
  title: string;
  status: string;
  isScraped: boolean;
  scrapeState: string;
  chapters: number;
  readable: number;
  manuallyAdde?: boolean;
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

