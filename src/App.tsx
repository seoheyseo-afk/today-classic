import { useMemo, useState } from "react";
import { QuestionScreen } from "./components/QuestionScreen";
import { ResultScreen } from "./components/ResultScreen";
import { StartScreen } from "./components/StartScreen";
import { questions } from "./data/questions";
import {
  clearSavedAnswers,
  loadRecentRecommendations,
  loadSavedAnswers,
  recommendBooks,
  saveAnswers,
  saveRecentRecommendation,
} from "./lib/recommend";
import type { AnswerMap, Recommendation } from "./types";

type Screen = "start" | "questions" | "result";

function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>(() => loadSavedAnswers());
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);

  const currentQuestion = questions[currentIndex];
  const allAnswered = useMemo(() => questions.every((question) => answers[question.id]), [answers]);

  const handleStart = () => {
    const firstUnansweredIndex = questions.findIndex((question) => !answers[question.id]);
    setCurrentIndex(firstUnansweredIndex >= 0 ? firstUnansweredIndex : 0);
    setScreen("questions");
  };

  const handleSelect = (optionId: string) => {
    const nextAnswers = {
      ...answers,
      [currentQuestion.id]: optionId,
    };
    setAnswers(nextAnswers);
    saveAnswers(nextAnswers);
  };

  const handlePrevious = () => {
    setCurrentIndex((index) => Math.max(0, index - 1));
  };

  const handleNext = () => {
    if (!answers[currentQuestion.id]) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((index) => index + 1);
      return;
    }

    if (!allAnswered) return;
    const nextRecommendation = recommendBooks(answers, loadRecentRecommendations());
    setRecommendation(nextRecommendation);
    saveRecentRecommendation(nextRecommendation.main.id);
    setScreen("result");
  };

  const handleEditAnswers = () => {
    setCurrentIndex(0);
    setScreen("questions");
  };

  const handleRestart = () => {
    clearSavedAnswers();
    setAnswers({});
    setRecommendation(null);
    setCurrentIndex(0);
    setScreen("questions");
  };

  return (
    <main className="app-shell">
      {screen === "start" && <StartScreen onStart={handleStart} />}
      {screen === "questions" && (
        <QuestionScreen
          question={currentQuestion}
          currentIndex={currentIndex}
          total={questions.length}
          selectedOptionId={answers[currentQuestion.id]}
          onSelect={handleSelect}
          onPrevious={handlePrevious}
          onNext={handleNext}
        />
      )}
      {screen === "result" && recommendation && (
        <ResultScreen
          recommendation={recommendation}
          onEditAnswers={handleEditAnswers}
          onRestart={handleRestart}
        />
      )}
    </main>
  );
}

export default App;
