import { apiFetch } from "./client";
import type { UploadResponse, QueryResponse } from "../types/rag";

export async function uploadDocument(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);

  return apiFetch<UploadResponse>("/upload", {
    method: "POST",
    body: form
  });
}

export async function ask(question: string): Promise<QueryResponse> {
  return apiFetch<QueryResponse>("/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question })
  });
}
