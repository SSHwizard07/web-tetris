import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clock3,
  Gamepad2,
  LogOut,
  Medal,
  Pause,
  Play,
  RotateCcw,
  Rows3,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { GameCanvas } from "@/components/GameCanvas";
import { LoginScreen } from "@/components/LoginScreen";
import { NextPiece } from "@/components/NextPiece";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dropIntervalForLevel, TetrisEngine } from "@/game/engine";
import type { GameSnapshot } from "@/game/types";
import { getActiveProfile, saveGame, signOut, type UserProfile } from "@/lib/storage";

const statusLabels: Record<GameSnapshot["status"], string> = {
  start: "Готов к игре",
  playing: "Игра идёт",
  paused: "Пауза",
  gameOver: "Игра окончена",
};

function Stat({ icon, label, value, accent = "cyan" }: { icon: React.ReactNode; label: string; value: number; accent?: "cyan" | "violet" | "amber" }) {
  const colors = { cyan: "text-[#00bfe8]", violet: "text-[#9a5cff]", amber: "text-[#ff9b22]" };
  return (
    <div className="stat-row">
      <div className={colors[accent]}>{icon}</div>
      <div><p className="label">{label}</p><p className="stat-value">{value.toLocaleString("ru-RU")}</p></div>
    </div>
  );
}

function Key({ keys, children }: { keys: string; children: React.ReactNode }) {
  return <div className="muted-white flex items-center justify-between gap-4 text-xs"><span>{children}</span><kbd>{keys}</kbd></div>;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(date));
}

function GameScreen({ initialProfile, onLogout }: { initialProfile: UserProfile; onLogout: () => void }) {
  const [profile, setProfile] = useState(initialProfile);
  const engineRef = useRef(new TetrisEngine());
  const [snapshot, setSnapshot] = useState(() => engineRef.current.getSnapshot());
  const recordedRef = useRef(false);

  const sync = useCallback(() => {
    const next = engineRef.current.getSnapshot();
    setSnapshot(next);
    if (next.status === "gameOver" && !recordedRef.current) {
      recordedRef.current = true;
      setProfile((current) => saveGame(current, { score: next.score, lines: next.lines, level: next.level }));
    }
  }, []);

  const startGame = useCallback(() => {
    recordedRef.current = false;
    engineRef.current.start();
    sync();
  }, [sync]);

  const togglePause = useCallback(() => {
    engineRef.current.togglePause(); sync();
  }, [sync]);

  useEffect(() => {
    if (snapshot.status !== "playing") return;
    const timer = window.setInterval(() => { engineRef.current.tick(); sync(); }, dropIntervalForLevel(snapshot.level));
    return () => window.clearInterval(timer);
  }, [snapshot.status, snapshot.level, sync]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "p", "P", "Escape"].includes(event.key)) event.preventDefault();
      if (event.repeat && ["ArrowUp", " ", "p", "P", "Escape"].includes(event.key)) return;
      switch (event.key) {
        case "ArrowLeft": engineRef.current.move(-1); break;
        case "ArrowRight": engineRef.current.move(1); break;
        case "ArrowUp": engineRef.current.rotate(); break;
        case "ArrowDown": engineRef.current.softDrop(); break;
        case " ": engineRef.current.hardDrop(); break;
        case "p": case "P": case "Escape": engineRef.current.togglePause(); break;
        default: return;
      }
      sync();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sync]);

  const ghostY = engineRef.current.ghostY();
  const recentGames = profile.games.slice(0, 3);

  return (
    <main className="game-page relative min-h-screen overflow-x-hidden px-5 py-3 lg:px-8">
      <div className="ambient ambient-cyan" /><div className="ambient ambient-violet" />
      <header className="topbar-glass relative z-10 mx-auto flex max-w-[900px] items-center justify-between px-4 py-2 sm:px-5">
        <div className="flex items-center gap-3"><div className="logo-mark h-10 w-10"><Gamepad2 size={19} /></div><div><p className="font-display text-lg font-bold tracking-[-.02em] text-black">WEB TETRIS <span className="text-black">/ 01</span></p><p className="muted-white font-mono text-[9px] uppercase tracking-[.18em]">Локальная игровая система</p></div></div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-[#303957]">{profile.username}</p><p className="muted-white text-[10px]">Локальный профиль</p></div>
          <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/80 bg-white/45 text-xs font-bold text-black shadow-[inset_0_1px_0_white]">{profile.username.slice(0, 2).toUpperCase()}</div>
          <Button variant="ghost" size="icon" className="text-black hover:text-black" title="Выйти" aria-label="Выйти из профиля" onClick={() => { signOut(); onLogout(); }}><LogOut size={17} /></Button>
        </div>
      </header>

      <section className="game-layout relative z-10 mx-auto mt-3 grid max-w-[900px] grid-cols-1 items-start justify-center gap-5 lg:grid-cols-[220px_340px_220px]">
        <aside className="order-2 space-y-3 lg:order-1 lg:pt-[25px]">
          <Card className="metrics-lens grid grid-cols-3 p-2 lg:grid-cols-1">
            <Stat icon={<Zap size={17} />} label="Счёт" value={snapshot.score} />
            <Stat icon={<Rows3 size={17} />} label="Линии" value={snapshot.lines} accent="violet" />
            <Stat icon={<Sparkles size={17} />} label="Уровень" value={snapshot.level} accent="amber" />
          </Card>
          <Card className="record-bubble p-4">
            <div><p className="label">Личный рекорд</p><p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#27304d]">{profile.bestScore.toLocaleString("ru-RU")}</p></div>
            <div className="record-icon"><Trophy size={16} /></div>
          </Card>
          <Card className="history-lens hidden p-4 lg:block">
            <div className="mb-3 flex items-center gap-2"><Clock3 size={14} className="text-white drop-shadow" /><p className="label">Последние игры</p></div>
            {recentGames.length ? <div className="space-y-3">{recentGames.map((game) => <div key={game.id} className="flex items-center justify-between border-t border-white/70 pt-3"><div><p className="text-xs font-semibold text-[#303957]">{game.score.toLocaleString("ru-RU")}</p><p className="muted-white mt-0.5 text-[9px]">{formatDate(game.finishedAt)}</p></div><span className="muted-white text-[10px]">{game.lines} лин.</span></div>)}</div> : <p className="muted-white text-xs leading-5">Завершённые партии появятся здесь.</p>}
          </Card>
        </aside>

        <section className="order-1 lg:order-2">
          <div className="mb-3 flex items-center justify-between px-1"><div className="flex items-center gap-2"><span className={`status-dot ${snapshot.status === "playing" ? "is-live" : ""}`} /><p className="muted-white text-[10px] font-bold uppercase tracking-[.2em]">{statusLabels[snapshot.status]}</p></div><p className="muted-white text-[10px] tabular-nums">10 × 20</p></div>
          <div className="game-shell relative mx-auto w-fit p-3">
            <GameCanvas snapshot={snapshot} ghostY={ghostY} />
            {snapshot.status === "start" && <div className="absolute inset-3 grid place-items-center rounded-2xl border border-white/70 bg-white/55 backdrop-blur-xl"><div className="text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-white/80 bg-[#6c5cff] text-white shadow-[0_12px_28px_rgba(108,92,255,.28),inset_0_1px_0_rgba(255,255,255,.5)]"><Play size={20} fill="currentColor" /></div><p className="font-display text-xl font-bold text-black">Поле готово</p><p className="muted-white mt-2 font-mono text-[10px] uppercase tracking-[.12em]">Нажмите старт</p><Button className="primary-action mt-5" onClick={startGame}><Play size={15} fill="currentColor" /> Начать игру</Button></div></div>}
          </div>
        </section>

        <aside className="order-3 space-y-3 lg:pt-[25px]">
          <Card className="next-lens overflow-hidden p-4">
            <div className="flex items-center justify-between"><p className="label">Следующая</p><span className="font-mono text-[10px] font-bold text-black">{snapshot.next}</span></div>
            <div className="mt-2 grid place-items-center rounded-2xl border border-white/75 bg-white/30 shadow-[inset_0_2px_10px_rgba(71,83,145,.06)]"><NextPiece type={snapshot.next} /></div>
          </Card>
          <div className="action-dock grid grid-cols-1 gap-1 p-1.5">
            <Button size="sm" className="primary-action w-full" onClick={startGame}><Play size={14} /> Начать игру</Button>
            <Button size="sm" variant="outline" className="w-full" disabled={!['playing','paused'].includes(snapshot.status)} onClick={togglePause}>{snapshot.status === "paused" ? <Play size={14} /> : <Pause size={14} />} {snapshot.status === "paused" ? "Продолжить" : "Пауза"}</Button>
            <Button size="sm" variant="outline" className="w-full" onClick={startGame}><RotateCcw size={14} /> Перезапуск</Button>
          </div>
          <Card className="controls-lens p-4">
            <p className="label mb-4">Управление</p>
            <div className="space-y-3"><Key keys="← →">Движение</Key><Key keys="↑">Поворот</Key><Key keys="↓">Ускорить</Key><Key keys="Space">Сбросить</Key><Key keys="P / Esc">Пауза</Key></div>
          </Card>
          <div className="tip-chip muted-white p-4 text-xs leading-5"><Medal size={15} className="mb-2 text-[#ff4f8b]" />Четыре линии за раз дают максимум очков.</div>
        </aside>
      </section>

      <Dialog open={snapshot.status === "paused"} onOpenChange={(open) => { if (!open) { engineRef.current.resume(); sync(); } }}>
        <DialogContent>
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-white/80 bg-[#9a5cff] text-white shadow-[0_10px_26px_rgba(154,92,255,.25)]"><Pause size={21} /></div>
          <DialogTitle className="font-display text-3xl font-bold tracking-[-.03em]">Игра на паузе</DialogTitle>
          <DialogDescription className="muted-white mt-2 text-sm leading-6">Поле замерло. Продолжите с текущей позиции или начните заново.</DialogDescription>
          <div className="mt-7 grid grid-cols-2 gap-3"><Button onClick={togglePause}><Play size={15} /> Продолжить</Button><Button variant="outline" onClick={startGame}><RotateCcw size={15} /> Заново</Button></div>
        </DialogContent>
      </Dialog>

      <Dialog open={snapshot.status === "gameOver"}>
        <DialogContent onEscapeKeyDown={(event) => event.preventDefault()}>
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-white/80 bg-[#ff9b22] text-white shadow-[0_10px_26px_rgba(255,155,34,.25)]"><Trophy size={21} /></div>
          <DialogTitle className="font-display text-3xl font-bold tracking-[-.03em]">Игра окончена</DialogTitle>
          <DialogDescription className="muted-white mt-2 text-sm">Результат сохранён в локальный профиль.</DialogDescription>
          <div className="my-6 grid grid-cols-3 gap-2 rounded-2xl border border-white/80 bg-white/35 p-4 text-center shadow-[inset_0_1px_0_white]"><div><p className="label">Счёт</p><p className="mt-1 font-bold text-[#27304d]">{snapshot.score}</p></div><div><p className="label">Линии</p><p className="mt-1 font-bold text-[#27304d]">{snapshot.lines}</p></div><div><p className="label">Уровень</p><p className="mt-1 font-bold text-[#27304d]">{snapshot.level}</p></div></div>
          <Button className="w-full" onClick={startGame}><RotateCcw size={15} /> Сыграть ещё</Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() => getActiveProfile());
  return profile ? <GameScreen initialProfile={profile} onLogout={() => setProfile(null)} /> : <LoginScreen onLogin={setProfile} />;
}
