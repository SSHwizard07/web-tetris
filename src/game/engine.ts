import { cloneMatrix, TETROMINOES } from "./tetrominoes";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  type Board,
  type GameSnapshot,
  type Piece,
  type TetrominoType,
} from "./types";

const TYPES: TetrominoType[] = ["I", "J", "L", "O", "S", "T", "Z"];
const LINE_SCORES = [0, 100, 300, 500, 800];

export const createEmptyBoard = (): Board =>
  Array.from({ length: BOARD_HEIGHT }, () => Array<CellValue>(BOARD_WIDTH).fill(null));

type CellValue = TetrominoType | null;

export const rotateMatrix = (matrix: number[][]): number[][] =>
  matrix[0].map((_, column) => matrix.map((row) => row[column]).reverse());

export const collides = (board: Board, piece: Piece): boolean => {
  for (let row = 0; row < piece.matrix.length; row += 1) {
    for (let column = 0; column < piece.matrix[row].length; column += 1) {
      if (!piece.matrix[row][column]) continue;
      const x = piece.x + column;
      const y = piece.y + row;
      if (x < 0 || x >= BOARD_WIDTH || y >= BOARD_HEIGHT) return true;
      if (y >= 0 && board[y][x]) return true;
    }
  }
  return false;
};

export const clearCompletedLines = (board: Board): { board: Board; cleared: number } => {
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const cleared = BOARD_HEIGHT - remaining.length;
  const emptyRows = Array.from({ length: cleared }, () =>
    Array<CellValue>(BOARD_WIDTH).fill(null),
  );
  return { board: [...emptyRows, ...remaining.map((row) => [...row])], cleared };
};

export const scoreForLines = (cleared: number, level: number) =>
  (LINE_SCORES[cleared] ?? 0) * level;

export const dropIntervalForLevel = (level: number) => Math.max(90, 800 - (level - 1) * 65);

class SevenBag {
  private bag: TetrominoType[] = [];

  constructor(private readonly random: () => number) {}

  take(): TetrominoType {
    if (this.bag.length === 0) {
      this.bag = [...TYPES];
      for (let index = this.bag.length - 1; index > 0; index -= 1) {
        const target = Math.floor(this.random() * (index + 1));
        [this.bag[index], this.bag[target]] = [this.bag[target], this.bag[index]];
      }
    }
    return this.bag.pop()!;
  }
}

const spawnPiece = (type: TetrominoType): Piece => {
  const matrix = cloneMatrix(TETROMINOES[type]);
  return {
    type,
    matrix,
    x: Math.floor((BOARD_WIDTH - matrix[0].length) / 2),
    y: 0,
  };
};

const clonePiece = (piece: Piece | null): Piece | null =>
  piece ? { ...piece, matrix: cloneMatrix(piece.matrix) } : null;

export class TetrisEngine {
  private board = createEmptyBoard();
  private active: Piece | null = null;
  private nextType: TetrominoType;
  private score = 0;
  private lines = 0;
  private level = 1;
  private status: GameSnapshot["status"] = "start";
  private readonly bag: SevenBag;

  constructor(random: () => number = Math.random) {
    this.bag = new SevenBag(random);
    this.nextType = this.bag.take();
  }

  getSnapshot(): GameSnapshot {
    return {
      board: this.board.map((row) => [...row]),
      active: clonePiece(this.active),
      next: this.nextType,
      score: this.score,
      lines: this.lines,
      level: this.level,
      status: this.status,
    };
  }

  start(): void {
    this.board = createEmptyBoard();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.status = "playing";
    this.spawnNext();
  }

  pause(): void {
    if (this.status === "playing") this.status = "paused";
  }

  resume(): void {
    if (this.status === "paused") this.status = "playing";
  }

  togglePause(): void {
    if (this.status === "playing") this.pause();
    else if (this.status === "paused") this.resume();
  }

  move(horizontal: number): boolean {
    if (this.status !== "playing" || !this.active) return false;
    const candidate = { ...this.active, x: this.active.x + horizontal };
    if (collides(this.board, candidate)) return false;
    this.active = candidate;
    return true;
  }

  rotate(): boolean {
    if (this.status !== "playing" || !this.active || this.active.type === "O") return false;
    const matrix = rotateMatrix(this.active.matrix);
    for (const offset of [0, -1, 1, -2, 2]) {
      const candidate = { ...this.active, matrix, x: this.active.x + offset };
      if (!collides(this.board, candidate)) {
        this.active = candidate;
        return true;
      }
    }
    const lifted = { ...this.active, matrix, y: this.active.y - 1 };
    if (!collides(this.board, lifted)) {
      this.active = lifted;
      return true;
    }
    return false;
  }

  softDrop(): boolean {
    return this.step(true);
  }

  tick(): boolean {
    return this.step(false);
  }

  hardDrop(): number {
    if (this.status !== "playing" || !this.active) return 0;
    let distance = 0;
    while (!collides(this.board, { ...this.active, y: this.active.y + 1 })) {
      this.active.y += 1;
      distance += 1;
    }
    this.score += distance * 2;
    this.lockPiece();
    return distance;
  }

  ghostY(): number | null {
    if (!this.active) return null;
    let y = this.active.y;
    while (!collides(this.board, { ...this.active, y: y + 1 })) y += 1;
    return y;
  }

  private step(manual: boolean): boolean {
    if (this.status !== "playing" || !this.active) return false;
    const candidate = { ...this.active, y: this.active.y + 1 };
    if (!collides(this.board, candidate)) {
      this.active = candidate;
      if (manual) this.score += 1;
      return true;
    }
    this.lockPiece();
    return false;
  }

  private lockPiece(): void {
    if (!this.active) return;
    const nextBoard = this.board.map((row) => [...row]);
    let aboveTop = false;
    this.active.matrix.forEach((row, rowIndex) => {
      row.forEach((value, columnIndex) => {
        if (!value) return;
        const y = this.active!.y + rowIndex;
        const x = this.active!.x + columnIndex;
        if (y < 0) aboveTop = true;
        else nextBoard[y][x] = this.active!.type;
      });
    });

    if (aboveTop) {
      this.status = "gameOver";
      this.active = null;
      return;
    }

    const result = clearCompletedLines(nextBoard);
    this.board = result.board;
    this.score += scoreForLines(result.cleared, this.level);
    this.lines += result.cleared;
    this.level = Math.floor(this.lines / 10) + 1;
    this.spawnNext();
  }

  private spawnNext(): void {
    const piece = spawnPiece(this.nextType);
    this.nextType = this.bag.take();
    if (collides(this.board, piece)) {
      this.active = null;
      this.status = "gameOver";
    } else {
      this.active = piece;
    }
  }
}
