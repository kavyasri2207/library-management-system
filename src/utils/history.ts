const KEY = "browsing_history_v1";

export interface HistoryItem {
  id: string;
  title: string;
  author?: string;
  genre?: string;
  cover_url?: string | null;
  viewed_at: number;
}

export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // ignore write errors
  }
}

export function addToHistory(item: Omit<HistoryItem, "viewed_at">) {
  const items = getHistory();
  const existingIdx = items.findIndex((i) => i.id === item.id);
  const newItem: HistoryItem = { ...item, viewed_at: Date.now() };
  if (existingIdx >= 0) {
    items.splice(existingIdx, 1);
  }
  items.unshift(newItem);
  // cap to recent 50 items
  saveHistory(items.slice(0, 50));
}

export function removeFromHistory(id: string) {
  const items = getHistory().filter((i) => i.id !== id);
  saveHistory(items);
}

export function clearHistory() {
  saveHistory([]);
}
