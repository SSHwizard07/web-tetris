import { useState, type FormEvent } from "react";
import { ArrowRight, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { UserProfile } from "@/lib/storage";
import { signIn } from "@/lib/storage";

export function LoginScreen({ onLogin }: { onLogin: (profile: UserProfile) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    try { onLogin(signIn(name)); } catch (value) { setError(value instanceof Error ? value.message : "Не удалось войти"); }
  };
  return (
    <main className="login-page min-h-screen px-6 py-8">
      <div className="liquid-orb liquid-orb-a" /><div className="liquid-orb liquid-orb-b" /><div className="liquid-orb liquid-orb-c" />
      <header className="login-brand"><span className="brand-glyph"><Gamepad2 size={18} /></span><span>WEB TETRIS</span><small>LOCAL / 01</small></header>
      <section className="login-hero">
        <div className="hero-glass">
          <p className="eyebrow">Аркада в браузере</p>
          <h1><span className="hero-lead">Собери. Очисти.</span><br /><em>Повтори.</em></h1>
          <p className="hero-copy">Чистая механика Тетриса — без регистрации, рекламы и лишних экранов.</p>
        </div>
        <div className="intro-footer"><span>10 × 20</span><span>7 фигур</span><span>∞ партий</span></div>
      </section>

      <Card className="login-panel liquid-lens">
        <div className="lens-glint" />
        <div>
          <span className="panel-index">PLAYER / 01</span>
          <h2>Как вас называть?</h2>
          <p>Имя и результаты останутся только на этом устройстве.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="username" className="label">Имя игрока</label>
          <Input id="username" autoFocus maxLength={24} value={name} onChange={(e) => { setName(e.target.value); setError(""); }} placeholder="Ваше имя" autoComplete="nickname" />
          {error && <p className="text-xs text-[#e63372]" role="alert">{error}</p>}
          <Button type="submit" className="primary-action mt-2 w-full justify-between">Войти в игру <ArrowRight size={17} /></Button>
        </form>
        <p className="privacy-note"><span /> localStorage · без пароля</p>
      </Card>
    </main>
  );
}
