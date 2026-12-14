import { useEffect, useRef } from "react";
import { TETROMINO_COLORS, TETROMINOES } from "@/game/tetrominoes";
import type { TetrominoType } from "@/game/types";

export function NextPiece({ type }: { type: TetrominoType }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 140 * dpr; canvas.height = 100 * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr); ctx.clearRect(0, 0, 140, 100);
    const matrix = TETROMINOES[type];
    const cell = 22;
    const filledRows = matrix.map((row, i) => row.some(Boolean) ? i : -1).filter((i) => i >= 0);
    const filledCols = matrix[0].map((_, i) => matrix.some((row) => row[i])).map((v, i) => v ? i : -1).filter((i) => i >= 0);
    const minRow = Math.min(...filledRows); const maxRow = Math.max(...filledRows);
    const minCol = Math.min(...filledCols); const maxCol = Math.max(...filledCols);
    const offsetX = (140 - (maxCol - minCol + 1) * cell) / 2;
    const offsetY = (100 - (maxRow - minRow + 1) * cell) / 2;
    ctx.fillStyle = TETROMINO_COLORS[type];
    ctx.shadowColor = TETROMINO_COLORS[type];
    ctx.shadowBlur = 8;
    matrix.forEach((row, y) => row.forEach((value, x) => {
      if (!value) return;
      ctx.beginPath();
      ctx.roundRect(offsetX + (x - minCol) * cell + 2, offsetY + (y - minRow) * cell + 2, cell - 4, cell - 4, 2);
      ctx.fill();
    }));
  }, [type]);
  return <canvas ref={ref} className="h-[100px] w-[140px]" aria-label={`Следующая фигура: ${type}`} />;
}
