export interface RawWork {
  key: string;
  title: string;
  edition_count?: number;
  cover_id?: number | null;
  authors?: { key: string; name: string }[];
  first_publish_year?: number | null;
  subject?: string[];
  has_fulltext?: boolean;
  ia?: string | null;
}

export interface RawSubjectResponse {
  key: string;
  name: string;
  work_count: number;
  works: RawWork[];
}

export interface Book {
  key: string;
  title: string;
  authors: string[];
  year: number | null;
  editions: number;
  coverId: number | null;
  subjects: string[];
  hasFulltext: boolean;
  url: string;
}

export interface SubjectResult {
  subject: string;
  name: string;
  workCount: number;
  books: Book[];
}

export type YearFilter = "all" | "before-1900" | "1900-1949" | "1950-1999" | "2000-plus";

export type SortOption = "relevance" | "year-desc" | "year-asc" | "editions" | "title";

export interface ReadingItem {
  key: string;
  title: string;
  authors: string[];
  year: number | null;
  coverId: number | null;
  url: string;
  savedAt: string;
}
