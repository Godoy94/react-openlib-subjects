import type { RawSubjectResponse, SubjectResult } from "../types/books";
import { normalizeSubject } from "../utils/books";

export const BASE_URL = "https://openlibrary.org/subjects";
export const LIMIT = 48;

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function buildSubjectUrl(subject: string, limit = LIMIT, offset = 0): string {
  const params = new URLSearchParams({ limit: String(limit) });
  if (offset > 0) params.set("offset", String(offset));
  return BASE_URL + "/" + encodeURIComponent(subject) + ".json?" + params.toString();
}

export async function fetchSubject(subject: string, signal?: AbortSignal, offset = 0): Promise<SubjectResult> {
  let res: Response;
  try {
    res = await fetch(buildSubjectUrl(subject, LIMIT, offset), { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com o Open Library. Verifique sua internet.");
  }
  if (res.status === 404) throw new ApiError("Assunto não encontrado no Open Library.", 404);
  if (!res.ok) throw new ApiError("O Open Library respondeu com erro (" + res.status + ").", res.status);
  const data = (await res.json()) as RawSubjectResponse;
  return { subject, ...normalizeSubject(data, subject) };
}
