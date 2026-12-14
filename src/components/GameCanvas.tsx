import { useEffect, useRef } from "react";
import { BOARD_HEIGHT, BOARD_WIDTH, type GameSnapshot, type Piece, type TetrominoType } from "@/game/types";
import { TETROMINO_COLORS } from "@/game/tetrominoes";

type Props = { snapshot: GameSnapshot; ghostY: number | null };
const CELL = 30;

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  ghost = false,
) {
  const px = x * CELL + 2.5;
  const py = y * CELL + 2.5;
  const size = CELL - 5;
  ctx.save();
  if (ghost) {
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    roundedRect(ctx, px, py, size, 5);
    ctx.stroke();
  } else {
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;
    ctx.fillStyle = color;
    roundedRect(ctx, px, py, size, 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,.62)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 3, py + 3);
    ctx.lineTo(px + size - 3, py + 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPiece(ctx: CanvasRenderingContext2D, piece: Piece, overrideY?: number, ghost = false) {
  piece.matrix.forEach((row, rowIndex) => {
    row.forEach((value, columnIndex) => {
      const y = (overrideY ?? piece.y) + rowIndex;
      if (value && y >= 0) drawBlock(ctx, piece.x + columnIndex, y, TETROMINO_COLORS[piece.type], ghost);
    });
  });
}

export function GameCanvas({ snapshot, ghostY }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = BOARD_WIDTH * CELL * dpr;
    canvas.height = BOARD_HEIGHT * CELL * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const fieldGradient = ctx.createLinearGradient(0, 0, BOARD_WIDTH * CELL, BOARD_HEIGHT * CELL);
    fieldGradient.addColorStop(0, "rgba(255,255,255,.72)");
    fieldGradient.addColorStop(1, "rgba(231,239,255,.56)");
    ctx.fillStyle = fieldGradient;
    ctx.fillRect(0, 0, BOARD_WIDTH * CELL, BOARD_HEIGHT * CELL);

    ctx.strokeStyle = "rgba(76,91,150,.09)";
    ctx.lineWidth = 1;
    for (let x = 1; x < BOARD_WIDTH; x += 1) {
      ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, BOARD_HEIGHT * CELL); ctx.stroke();
    }
    for (let y = 1; y < BOARD_HEIGHT; y += 1) {
      ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(BOARD_WIDTH * CELL, y * CELL); ctx.stroke();
    }

    snapshot.board.forEach((row, y) => row.forEach((cell: TetrominoType | null, x) => {
      if (cell) drawBlock(ctx, x, y, TETROMINO_COLORS[cell]);
    }));
    if (snapshot.active && ghostY !== null && ghostY !== snapshot.active.y) drawPiece(ctx, snapshot.active, ghostY, true);
    if (snapshot.active) drawPiece(ctx, snapshot.active);
  }, [snapshot, ghostY]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Игровое поле 10 на 20. Состояние: ${snapshot.status}. Счёт: ${snapshot.score}`}
      className="game-canvas block rounded-[14px]"
    />
  );
}
