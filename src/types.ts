export type Book = {
  id: string;
  title: string;
  author: string;
  tags: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  pace: 1 | 2 | 3 | 4 | 5;
  romanceLevel: 1 | 2 | 3 | 4 | 5;
  darknessLevel: 1 | 2 | 3 | 4 | 5;
  relationshipFocus: "romance" | "family" | "friendship" | "society" | "inner";
  recommendedTypes: string[];
  reason: string;
  preReadingLine: string;
};

export type QuestionOption = {
  id: string;
  label: string;
  tags: string[];
};

export type Question = {
  id: string;
  title: string;
  options: QuestionOption[];
};

export type AnswerMap = Record<string, string>;

export type Recommendation = {
  todayType: string;
  main: Book;
  companions: Book[];
  scoredBooks: Array<Book & { score: number }>;
};
