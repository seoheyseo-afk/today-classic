import { books } from "../data/books";
import { questions } from "../data/questions";
import type { AnswerMap, Book, Recommendation } from "../types";

export type RecentRecommendation = {
  bookId: string;
  date: string;
};

const RECENT_KEY = "today-classic:recent-recommendations";
const ANSWERS_KEY = "today-classic:answers";

const relatedTags: Record<string, string[]> = {
  comfort: ["warm", "gentle", "family"],
  melancholy: ["afterglow", "regret", "quiet"],
  adventure: ["journey", "escape", "eventful"],
  dark: ["gothic", "unsettling", "existential"],
  society: ["class", "city", "labor", "political"],
  romance: ["longing", "regret", "estate"],
  "inner-life": ["existential", "growth", "philosophical"],
  bright: ["lively", "sparkle", "vivid"],
  quiet: ["slow", "restrained", "gentle"],
  fantasy: ["strange", "wonder", "escape"],
};

const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const dateToNumber = (dateKey: string) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / 86_400_000;
};

const daysSince = (dateKey: string, todayKey: string) => dateToNumber(todayKey) - dateToNumber(dateKey);

const hashString = (input: string) => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const seededRandom = (seed: string) => {
  let value = hashString(seed) || 1;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const selectedOptions = (answers: AnswerMap) =>
  questions
    .map((question) => question.options.find((option) => option.id === answers[question.id]))
    .filter((option): option is NonNullable<typeof option> => Boolean(option));

const getAnswerTags = (answers: AnswerMap) => {
  const tags = selectedOptions(answers).flatMap((option) => option.tags);
  return tags.reduce<Record<string, number>>((acc, tag) => {
    acc[tag] = (acc[tag] ?? 0) + 1;
    return acc;
  }, {});
};

const recentPenalty = (bookId: string, recent: RecentRecommendation[], todayKey: string) => {
  const item = recent.find((entry) => entry.bookId === bookId);
  if (!item) return 0;

  const age = daysSince(item.date, todayKey);
  if (age < 0) return 0;
  if (age <= 3) return 18;
  if (age <= 7) return 10;
  if (age <= 30) return 4;
  return 0;
};

const getAttributeScore = (book: Book, answers: AnswerMap) => {
  let score = 0;

  if (answers.density === "easy-start") {
    if (book.difficulty <= 2) score += 14;
    if (book.difficulty === 3 && (book.tags.includes("accessible") || book.tags.includes("short"))) score += 5;
    if (book.difficulty >= 4) score -= 26;
    if (book.pace >= 3) score += 4;
    if (book.pace <= 2) score -= 6;
  }
  if (answers.density === "deep-easy") {
    if (book.difficulty <= 3) score += 8;
    if (book.difficulty >= 5) score -= 16;
    if (book.darknessLevel >= 2 && book.darknessLevel <= 4) score += 2;
  }
  if (answers.density === "eventful") {
    if (book.pace >= 4) score += 9;
    if (book.pace <= 2) score -= 12;
  }
  if (answers.density === "slow-lasting") {
    if (book.difficulty >= 4) score += 5;
    if (book.pace <= 2) score += 4;
  }
  if (answers.density === "short-strong") {
    if (book.tags.includes("short")) score += 16;
    if (!book.tags.includes("short")) score -= 12;
    if (book.darknessLevel >= 3 || book.tags.includes("sharp")) score += 3;
  }

  if (answers.relationship === "romance-main" && book.romanceLevel >= 4) score += 8;
  if (answers.relationship === "not-too-sweet" && book.romanceLevel >= 2 && book.romanceLevel <= 4) score += 4;
  if (answers.relationship === "regret" && (book.tags.includes("regret") || book.tags.includes("longing"))) score += 6;
  if (answers.relationship === "community" && ["family", "friendship", "society"].includes(book.relationshipFocus)) score += 6;
  if (answers.relationship === "human-inner" && book.relationshipFocus === "inner") score += 8;

  if (answers.mood === "tired" && book.darknessLevel <= 2) score += 3;
  if (answers.mood === "lonely" && (book.tags.includes("lonely") || book.tags.includes("melancholy"))) score += 4;
  if (answers.want === "small-sting" && book.darknessLevel >= 3) score += 3;
  if (answers.want === "quiet-comfort" && book.darknessLevel <= 2) score += 3;

  return score;
};

const matchesDensityPreference = (book: Book, answers: AnswerMap) => {
  switch (answers.density) {
    case "easy-start":
      return book.difficulty <= 2 || (book.difficulty === 3 && book.tags.includes("accessible"));
    case "deep-easy":
      return book.difficulty <= 4;
    case "eventful":
      return book.pace >= 3;
    case "short-strong":
      return book.tags.includes("short");
    default:
      return true;
  }
};

const scoreBook = (book: Book, answerTags: Record<string, number>, answers: AnswerMap) => {
  const bookTags = new Set(book.tags);
  let score = 0;

  Object.entries(answerTags).forEach(([tag, weight]) => {
    if (bookTags.has(tag)) score += 6 * weight;
    relatedTags[tag]?.forEach((relatedTag) => {
      if (bookTags.has(relatedTag)) score += 2 * weight;
    });
  });

  score += getAttributeScore(book, answers);
  return score;
};

const weightedPick = <T extends { score: number }>(items: T[], random: () => number) => {
  const minScore = Math.min(...items.map((item) => item.score));
  const weights = items.map((item) => Math.max(1, item.score - minScore + 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = random() * total;

  for (let i = 0; i < items.length; i += 1) {
    cursor -= weights[i];
    if (cursor <= 0) return items[i];
  }

  return items[0];
};

const pickTodayType = (book: Book, answers: AnswerMap, todayKey: string) => {
  const optionKey = Object.values(answers).join("|");
  const random = seededRandom(`${todayKey}:type:${book.id}:${optionKey}`);
  const index = Math.floor(random() * book.recommendedTypes.length);
  return book.recommendedTypes[index] ?? "오늘의 마음을 읽는 사람";
};

export const recommendBooks = (
  answers: AnswerMap,
  recent: RecentRecommendation[] = loadRecentRecommendations(),
  todayKey = getLocalDateKey(),
): Recommendation => {
  const answerTags = getAnswerTags(answers);
  const seed = `${todayKey}:${Object.entries(answers)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}:${value}`)
    .join("|")}`;
  const random = seededRandom(seed);

  const scoredBooks = books
    .map((book) => {
      const rawScore = scoreBook(book, answerTags, answers);
      const penalty = recentPenalty(book.id, recent, todayKey);
      const dailyNoise = random() * 1.5;
      return { ...book, score: rawScore - penalty + dailyNoise };
    })
    .sort((a, b) => b.score - a.score);

  const densityMatchedBooks = scoredBooks.filter((book) => matchesDensityPreference(book, answers));
  const mainPool = densityMatchedBooks.length >= 4 ? densityMatchedBooks : scoredBooks;
  const bestScore = mainPool[0]?.score ?? 0;
  const candidatePool = mainPool
    .filter((book) => book.score >= bestScore - 12)
    .slice(0, 10);
  const main = weightedPick(candidatePool.length > 0 ? candidatePool : mainPool.slice(0, 8), random);

  const companionSource = densityMatchedBooks.length >= 4 ? densityMatchedBooks : scoredBooks;
  const companionPool = companionSource
    .filter((book) => book.id !== main.id)
    .slice(0, 16)
    .sort(() => random() - 0.5);
  const companions: Book[] = [];

  companionPool.forEach((book) => {
    if (companions.length >= 2) return;
    const hasSameAuthor = companions.some((item) => item.author === book.author);
    if (!hasSameAuthor || companionPool.length < 4) companions.push(book);
  });

  if (companions.length < 2) {
    scoredBooks.forEach((book) => {
      if (book.id !== main.id && companions.every((item) => item.id !== book.id) && companions.length < 2) {
        companions.push(book);
      }
    });
  }

  return {
    todayType: pickTodayType(main, answers, todayKey),
    main,
    companions,
    scoredBooks,
  };
};

export const loadRecentRecommendations = (): RecentRecommendation[] => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentRecommendation[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item.bookId === "string" && typeof item.date === "string");
  } catch {
    return [];
  }
};

export const saveRecentRecommendation = (bookId: string, todayKey = getLocalDateKey()) => {
  const existing = loadRecentRecommendations();
  const next = [
    { bookId, date: todayKey },
    ...existing.filter((item) => item.bookId !== bookId || item.date !== todayKey),
  ]
    .filter((item, index, array) => array.findIndex((entry) => entry.bookId === item.bookId) === index)
    .filter((item) => daysSince(item.date, todayKey) <= 45)
    .slice(0, 20);

  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
};

export const loadSavedAnswers = (): AnswerMap => {
  try {
    const raw = localStorage.getItem(ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AnswerMap;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed;
  } catch {
    return {};
  }
};

export const saveAnswers = (answers: AnswerMap) => {
  localStorage.setItem(ANSWERS_KEY, JSON.stringify(answers));
};

export const clearSavedAnswers = () => {
  localStorage.removeItem(ANSWERS_KEY);
};
