import { describe, expect, it } from "vitest";
import {
  clearCompletedLines,
  collides,
  createEmptyBoard,
  dropIntervalForLevel,
  rotateMatrix,
  scoreForLines,
  TetrisEngine,
} from "./engine";
import { BOARD_HEIGHT, BOARD_WIDTH, type Piece } from "./types";

describe("game engine primitives", () => {
  it("creates a 10×20 empty board", () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(BOARD_HEIGHT);
    expect(board.every((row) => row.length === BOARD_WIDTH && row.every((cell) => cell === null))).toBe(true);
  });

  it("rotates a matrix clockwise", () => {
    expect(rotateMatrix([[1, 0], [1, 1]])).toEqual([[1, 1], [1, 0]]);
  });

  it("detects walls, floor and occupied cells", () => {
    const board = createEmptyBoard();
    const piece: Piece = { type: "O", matrix: [[1, 1], [1, 1]], x: 0, y: 0 };
    expect(collides(board, piece)).toBe(false);
    expect(collides(board, { ...piece, x: -1 })).toBe(true);
    expect(collides(board, { ...piece, y: BOARD_HEIGHT - 1 })).toBe(true);
    board[1][1] = "T";
    expect(collides(board, piece)).toBe(true);
  });

  it("clears completed lines and preserves board height", () => {
    const board = createEmptyBoard();
    board[19] = Array(BOARD_WIDTH).fill("I");
    board[18] = Array(BOARD_WIDTH).fill("T");
    board[17][3] = "O";
    const result = clearCompletedLines(board);
    expect(result.cleared).toBe(2);
    expect(result.board).toHaveLength(BOARD_HEIGHT);
    expect(result.board[19][3]).toBe("O");
    expect(result.board[0].every((cell) => cell === null)).toBe(true);
  });

  it("uses classic line scoring and increases speed", () => {
    expect(scoreForLines(1, 1)).toBe(100);
    expect(scoreForLines(4, 3)).toBe(2400);
    expect(dropIntervalForLevel(5)).toBeLessThan(dropIntervalForLevel(1));
    expect(dropIntervalForLevel(99)).toBe(90);
  });
});

describe("TetrisEngine", () => {
  it("starts, moves and hard-drops a piece", () => {
    const engine = new TetrisEngine(() => 0.5);
    engine.start();
    expect(engine.getSnapshot().status).toBe("playing");
    expect(engine.move(-1)).toBe(true);
    const distance = engine.hardDrop();
    expect(distance).toBeGreaterThan(0);
    expect(engine.getSnapshot().score).toBe(distance * 2);
    expect(engine.getSnapshot().active).not.toBeNull();
  });

  it("pauses without advancing and resumes", () => {
    const engine = new TetrisEngine(() => 0.25);
    engine.start();
    const y = engine.getSnapshot().active!.y;
    engine.pause();
    expect(engine.tick()).toBe(false);
    expect(engine.getSnapshot().active!.y).toBe(y);
    engine.resume();
    expect(engine.tick()).toBe(true);
  });

  it("returns all seven types before repeating", () => {
    const engine = new TetrisEngine(() => 0.3);
    engine.start();
    const seen = new Set([engine.getSnapshot().active!.type]);
    for (let index = 0; index < 6; index += 1) {
      engine.hardDrop();
      seen.add(engine.getSnapshot().active!.type);
    }
    expect(seen.size).toBe(7);
  });
});
