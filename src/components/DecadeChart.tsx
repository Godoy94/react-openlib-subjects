import type { Book } from "../types/books";
import { countByDecade } from "../utils/books";

export function DecadeChart({ books }: { books: Book[] }) {
  const data = countByDecade(books);
  if (data.length === 0) return null;
  const max = Math.max(...data.map((d) => d.count), 1);
  const rowH = 28;
  const labelW = 64;
  const chartW = 200;
  const height = data.length * rowH + 6;
  return (
    <section className="card" aria-labelledby="decade-title">
      <div className="card-head">
        <h2 id="decade-title">Livros por década</h2>
      </div>
      <svg className="chart" viewBox={`0 0 ${labelW + chartW + 36} ${height}`} role="img" aria-label="Gráfico de barras de livros por década de primeira publicação">
        {data.map((d, i) => {
          const y = i * rowH + 4;
          const w = Math.max(3, (d.count / max) * chartW);
          return (
            <g key={d.decade}>
              <title>{`Década de ${d.decade}: ${d.count} livro(s)`}</title>
              <text x={labelW - 8} y={y + 15} textAnchor="end" className="chart-label">
                {d.decade}s
              </text>
              <rect x={labelW} y={y + 3} width={chartW} height={rowH - 10} rx={4} className="chart-track" />
              <rect x={labelW} y={y + 3} width={w} height={rowH - 10} rx={4} className="chart-bar" />
              <text x={labelW + w + 6} y={y + 15} className="chart-value">
                {d.count}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
