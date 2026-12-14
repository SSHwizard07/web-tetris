export type GameRecord = {
  id: string;
  score: number;
  lines: number;
  level: number;
  finishedAt: string;
};

export type UserProfile = {
  username: string;
  bestScore: number;
  games: GameRecord[];
};

type StoredData = {
  version: 1;
  activeUser: string | null;
  profiles: Record<string, UserProfile>;
};

const STORAGE_KEY = "web-tetris:data:v1";
const emptyData = (): StoredData => ({
  version: 1,
  activeUser: null,
  profiles: Object.create(null),
});

const normalizeUsername = (username: string) => username.trim().slice(0, 24);
const profileKey = (username: string) => username.toLocaleLowerCase("ru-RU");

export const loadData = (): StoredData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw) as Partial<StoredData> | null;
    if (
      parsed?.version !== 1 ||
      typeof parsed.profiles !== "object" ||
      !parsed.profiles ||
      Array.isArray(parsed.profiles)
    ) return emptyData();

    return {
      version: 1,
      activeUser: typeof parsed.activeUser === "string" ? parsed.activeUser : null,
      profiles: Object.assign(Object.create(null), parsed.profiles),
    };
  } catch {
    return emptyData();
  }
};

const saveData = (data: StoredData) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

export const getActiveProfile = (): UserProfile | null => {
  const data = loadData();
  if (!data.activeUser) return null;
  return data.profiles[profileKey(data.activeUser)] ?? null;
};

export const signIn = (rawUsername: string): UserProfile => {
  const username = normalizeUsername(rawUsername);
  if (username.length < 2) throw new Error("Введите не менее 2 символов");
  const data = loadData();
  const key = profileKey(username);
  const profile = data.profiles[key] ?? { username, bestScore: 0, games: [] };
  data.profiles[key] = profile;
  data.activeUser = profile.username;
  saveData(data);
  return profile;
};

export const signOut = (): void => {
  const data = loadData();
  data.activeUser = null;
  saveData(data);
};

export const saveGame = (
  profile: UserProfile,
  result: Omit<GameRecord, "id" | "finishedAt">,
): UserProfile => {
  const data = loadData();
  const key = profileKey(profile.username);
  const current = data.profiles[key] ?? profile;
  const record: GameRecord = {
    ...result,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    finishedAt: new Date().toISOString(),
  };
  const updated = {
    ...current,
    bestScore: Math.max(current.bestScore, result.score),
    games: [record, ...current.games].slice(0, 10),
  };
  data.profiles[key] = updated;
  saveData(data);
  return updated;
};
