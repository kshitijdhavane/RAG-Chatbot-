export type Source = {
  text: string;
  meta: {
    file_name: string;
    file_type: string;
    page: number;
    reference: string;
    chunk_id: string;
  };
  distance: number;
};

export type UploadResponse = {
  file_name: string;
  file_type: string;
  pages: number;
  chunks_indexed: number;
};

export type QueryResponse = {
  answer: string;
  sources: Source[];
};

export type Message = {
  id: string;
  role: "user" | "bot";
  content: string;
  sources?: Source[];
};
