export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export type TetrominoType = "I" | "J" | "L" | "O" | "S" | "T" | "Z";
export type Cell = TetrominoType | null;
export type Board = Cell[][];
export type GameStatus = "start" | "playing" | "paused" | "gameOver";

export type Piece = {
  type: TetrominoType;
  matrix: number[][];
  x: number;
  y: number;
};

export type GameSnapshot = {
  board: Board;
  active: Piece | null;
  next: TetrominoType;
  score: number;
  lines: number;
  level: number;
  status: GameStatus;
};
