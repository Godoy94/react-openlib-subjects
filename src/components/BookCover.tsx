import { useState } from "react";
import { BookOpen } from "lucide-react";
import { coverUrl } from "../utils/books";

export function BookCover({ coverId, title, size = "M" }: { coverId: number | null; title: string; size?: "S" | "M" | "L" }) {
  const [failed, setFailed] = useState(false);
  const src = coverUrl(coverId, size);
  if (!src || failed) {
    return (
      <div className="cover cover-fallback" role="img" aria-label={"Sem capa disponível para " + title}>
        <BookOpen size={28} aria-hidden="true" />
        <span>{title}</span>
      </div>
    );
  }
  return <img className="cover" src={src} alt={"Capa de " + title} loading="lazy" onError={() => setFailed(true)} />;
}
