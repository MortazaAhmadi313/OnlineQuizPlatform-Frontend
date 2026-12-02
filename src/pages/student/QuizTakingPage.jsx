import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock3,
  Loader2,
  Send,
  AlertCircle,
  BookOpen,
  Award,
  CircleHelp,
  Clock,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";
import { getQuiz } from "../../services/quizService";
import { getQuestions } from "../../services/questionService";
import {
  getAttempt,
  submitAttempt,
} from "../../services/attemptService";
import {
  createAnswer,
  updateAnswer,
  getAnswers,
} from "../../services/answerService";

const unwrap = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

const getErrorMessage = (error, isDari = false) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    (isDari
      ? "مشکلی رخ داد. لطفاً دوباره تلاش کنید."
      : "Something went wrong. Please try again.")
  );
};

const hasAnswer = (answer) => {
  return Boolean(
    answer?.option_id ||
    answer?.answer_text?.trim()
  );
};

function QuizTakingPage() {
  const { isDari } = useLanguage();
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const text = {
    preparing: isDari ? "آماده‌سازی آزمون..." : "Preparing your exam...",
    attemptNotFound: isDari ? "آزمون یافت نشد." : "Attempt not found.",
    noQuestions: isDari
      ? "هیچ سؤالی برای این آزمون یافت نشد."
      : "No questions found for this quiz.",
    unableToLoad: isDari ? "بارگذاری آزمون ممکن نشد" : "Unable to Load Exam",
    backToQuizzes: isDari ? "بازگشت به آزمون‌ها" : "Back to Quizzes",
    quizResult: isDari ? "نتیجه آزمون" : "Quiz Result",
    examResultReview: isDari ? "نتیجه آزمون و بررسی پاسخ‌ها" : "Exam Result & Answer Review",
    submitted: isDari ? "آزمون ارسال شد!" : "Exam Submitted!",
    submittedSuccessfully: isDari
      ? "پاسخ‌های شما با موفقیت ارسال شدند."
      : "Your answers have been submitted successfully.",
    finalScore: isDari ? "نمره نهایی شما" : "Your Final Score",
    finalScorePending: isDari ? "نمره نهایی در انتظار است" : "Final Score Pending",
    essayPending: isDari
      ? "پاسخ‌های تشریحی شما منتظر ارزیابی استاد هستند. نمره نهایی پس از ارزیابی در دسترس خواهد بود."
      : "Your essay answers are waiting for teacher evaluation. Your final score will be available after grading.",
    correct: isDari ? "درست" : "Correct",
    incorrect: isDari ? "نادرست" : "Incorrect",
    unanswered: isDari ? "بدون پاسخ" : "Unanswered",
    pendingEssays: isDari ? "پاسخ‌های تشریحی در انتظار" : "Pending Essays",
    answerReview: isDari ? "بررسی پاسخ‌ها" : "Answer Review",
    reviewDescription: isDari
      ? "پاسخ‌های خود را بررسی کرده و با پاسخ‌های درست مقایسه کنید."
      : "Review your answers and compare them with the correct answers.",
    questions: isDari ? "سؤال" : "Questions",
    question: isDari ? "سؤال" : "Question",
    points: isDari ? "نمره" : "Points",
    pendingGrading: isDari ? "در انتظار ارزیابی" : "Pending Grading",
    graded: isDari ? "ارزیابی‌شده" : "Graded",
    correctAnswer: isDari ? "پاسخ درست" : "Correct Answer",
    yourAnswer: isDari ? "پاسخ شما" : "Your Answer",
    noAnswerProvided: isDari ? "پاسخی ارائه نشده است." : "No answer provided.",
    waitingForGrading: isDari
      ? "در انتظار ارزیابی استاد."
      : "Waiting for teacher grading.",
    awardedPoints: isDari ? "نمره کسب‌شده" : "Awarded Points",
    backToAvailable: isDari ? "بازگشت به آزمون‌های موجود" : "Back to Available Quizzes",
    quiz: isDari ? "آزمون" : "Quiz",
    examProgress: isDari ? "پیشرفت آزمون" : "Exam Progress",
    writeAnswer: isDari ? "پاسخ خود را اینجا بنویسید..." : "Write your answer here...",
    answerSavedOnBlur: isDari
      ? "پاسخ شما هنگام خارج‌شدن از این بخش ذخیره می‌شود."
      : "Your answer will be saved when you leave this field.",
    savingAnswer: isDari ? "در حال ذخیره پاسخ..." : "Saving answer...",
    previous: isDari ? "قبلی" : "Previous",
    nextQuestion: isDari ? "سؤال بعدی" : "Next Question",
    submitExam: isDari ? "ارسال آزمون" : "Submit Exam",
    questionNavigator: isDari ? "فهرست سؤال‌ها" : "Question Navigator",
    selectQuestion: isDari
      ? "برای رفتن به یک سؤال، آن را انتخاب کنید."
      : "Select a question to navigate.",
    totalQuestions: isDari ? "مجموع سؤال‌ها" : "Total Questions",
    answered: isDari ? "پاسخ داده‌شده" : "Answered",
    submitConfirmation: isDari ? "آزمون را ارسال می‌کنید؟" : "Submit Your Exam?",
    answeredOutOf: isDari
      ? `شما به ${"answered"} سؤال از مجموع ${"total"} سؤال پاسخ داده‌اید. سؤال‌های بدون پاسخ، بدون پاسخ باقی خواهند ماند. آیا مطمئن هستید که می‌خواهید آزمون را ارسال کنید؟`
      : "",
    cancel: isDari ? "لغو" : "Cancel",
    confirmSubmit: isDari ? "تأیید و ارسال" : "Confirm Submit",
  };

  const formatQuestionType = (type) => {
    const types = {
      multiple_choice: isDari ? "چندگزینه‌ای" : "Multiple Choice",
      true_false: isDari ? "درست یا نادرست" : "True / False",
      short_answer: isDari ? "پاسخ کوتاه" : "Short Answer",
      essay: isDari ? "تشریحی" : "Essay",
    };

    return types[type] || type?.replaceAll("_", " ");
  };

  const [attempt, setAttempt] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);

  const [loading, setLoading] = useState(true);
  const [savingQuestion, setSavingQuestion] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = questions[currentIndex];

  const answeredCount = useMemo(() => {
    return Object.values(answers).filter(hasAnswer).length;
  }, [answers]);

  const totalPoints = useMemo(() => {
    return questions.reduce(
      (total, question) => total + Number(question.points || 0),
      0
    );
  }, [questions]);

  const resultStats = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    let pendingEssays = 0;
    let gradedEssays = 0;

    questions.forEach((question) => {
      const answer = answers[question.id];
      const questionType = question.type;

      if (!hasAnswer(answer)) {
        unanswered++;
        return;
      }

      if (questionType === "essay") {
        if (
          answer?.awarded_points === null ||
          answer?.awarded_points === undefined
        ) {
          pendingEssays++;
        } else {
          gradedEssays++;
        }

        return;
      }

      if (
        ["multiple_choice", "true_false"].includes(questionType)
      ) {
        if (
          answer?.option_id &&
          answer?.correct_option_id &&
          Number(answer.option_id) === Number(answer.correct_option_id)
        ) {
          correct++;
        } else {
          incorrect++;
        }

        return;
      }

      if (questionType === "short_answer") {
        if (Number(answer?.awarded_points) > 0) {
          correct++;
        } else {
          incorrect++;
        }

        return;
      }

      if (
        answer?.awarded_points !== null &&
        answer?.awarded_points !== undefined
      ) {
        if (Number(answer.awarded_points) > 0) {
          correct++;
        } else {
          incorrect++;
        }
      }
    });

    return {
      correct,
      incorrect,
      unanswered,
      pendingEssays,
      gradedEssays,
    };
  }, [questions, answers]);

  const finalScoreReady = attempt?.final_score_ready === true;
  const finalScore = Number(attempt?.score ?? 0);

  const percentage =
    totalPoints > 0
      ? Math.round((finalScore / totalPoints) * 100)
      : 0;

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(remainingSeconds).padStart(2, "0"),
    ].join(":");
  };

  // Load attempt, quiz, questions, and answers.
  const loadQuizData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const attemptResponse = await getAttempt(attemptId);
      const attemptData = unwrap(attemptResponse);

      if (!attemptData?.id) {
        throw new Error(text.attemptNotFound);
      }

      setAttempt(attemptData);

      const [
        quizResponse,
        questionsResponse,
        answersResponse,
      ] = await Promise.all([
        getQuiz(attemptData.quiz_id),
        getQuestions({
          quiz_id: attemptData.quiz_id,
          per_page: 100,
        }),
        getAnswers({
          attempt_id: attemptId,
          per_page: 100,
        }),
      ]);

      const quizData = unwrap(quizResponse);
      const questionsData = unwrap(questionsResponse);
      const answersData = unwrap(answersResponse);

      const questionList = Array.isArray(questionsData)
        ? questionsData
        : questionsData?.data || [];

      const answerList = Array.isArray(answersData)
        ? answersData
        : answersData?.data || [];

      if (!questionList.length) {
        throw new Error(text.noQuestions);
      }

      setQuiz(quizData);
      setQuestions(questionList);

      const savedAnswers = {};

      answerList.forEach((answer) => {
        savedAnswers[answer.question_id] = answer;
      });

      setAnswers(savedAnswers);

      if (attemptData.status !== "in_progress") {
        setSubmitted(true);
        setRemainingTime(0);
        return;
      }

      const durationSeconds = Number(quizData.duration) * 60;

      const startedAt = new Date(
        attemptData.started_at
      ).getTime();

      const deadline = startedAt + durationSeconds * 1000;

      const remaining = Math.max(
        0,
        Math.floor((deadline - Date.now()) / 1000)
      );

      setRemainingTime(remaining);
    } catch (err) {
      setError(getErrorMessage(err, isDari));
    } finally {
      setLoading(false);
    }
  }, [attemptId, isDari]);

  useEffect(() => {
    loadQuizData();
  }, [loadQuizData]);

  // Reload submitted attempt data.
  const loadSubmittedData = async () => {
    try {
      const [
        attemptResponse,
        answersResponse,
      ] = await Promise.all([
        getAttempt(attemptId),
        getAnswers({
          attempt_id: attemptId,
          per_page: 100,
        }),
      ]);

      const attemptData = unwrap(attemptResponse);
      const answersData = unwrap(answersResponse);

      const answerList = Array.isArray(answersData)
        ? answersData
        : answersData?.data || [];

      const savedAnswers = {};

      answerList.forEach((answer) => {
        savedAnswers[answer.question_id] = answer;
      });

      setAttempt(attemptData);
      setAnswers(savedAnswers);
    } catch (err) {
      setSubmitError(getErrorMessage(err, isDari));
    }
  };

  // Save answer.
  const handleSaveAnswer = async (question, answerData) => {
    if (
      !question ||
      savingQuestion === question.id ||
      submitted
    ) {
      return;
    }

    setSavingQuestion(question.id);
    setSubmitError("");

    try {
      const existingAnswer = answers[question.id];

      const payload = {
        attempt_id: Number(attemptId),
        question_id: question.id,
        ...answerData,
      };

      let response;

      if (existingAnswer?.id) {
        response = await updateAnswer(
          existingAnswer.id,
          answerData
        );
      } else {
        response = await createAnswer(payload);
      }

      const savedAnswer = unwrap(response);

      setAnswers((previous) => ({
        ...previous,
        [question.id]: {
          ...existingAnswer,
          ...savedAnswer,
          ...answerData,
          id: savedAnswer?.id || existingAnswer?.id,
          question_id: question.id,
        },
      }));
    } catch (err) {
      setSubmitError(getErrorMessage(err, isDari));
    } finally {
      setSavingQuestion(null);
    }
  };

  const handleOptionSelect = (question, optionId) => {
    handleSaveAnswer(question, {
      option_id: optionId,
    });
  };

  const handleTextAnswer = (question, value) => {
    handleSaveAnswer(question, {
      answer_text: value,
    });
  };

  // Submit attempt.
  const handleSubmit = async () => {
    if (submitting || submitted) {
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const response = await submitAttempt(attemptId);
      const result = unwrap(response);

      const updatedAttempt = result?.attempt || result;

      setAttempt(updatedAttempt);
      setSubmitted(true);
      setShowSubmitDialog(false);

      await loadSubmittedData();
    } catch (err) {
      setSubmitError(getErrorMessage(err, isDari));
    } finally {
      setSubmitting(false);
    }
  };

  // Countdown timer.
  useEffect(() => {
    if (loading || submitted || remainingTime <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setRemainingTime((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, submitted, remainingTime]);

  // Automatically submit when time expires.
  useEffect(() => {
    if (
      !loading &&
      !submitted &&
      remainingTime === 0 &&
      attempt?.status === "in_progress"
    ) {
      handleSubmit();
    }
  }, [remainingTime, loading, submitted, attempt]);

  const goToQuestion = (index) => {
    if (index >= 0 && index < questions.length) {
      setCurrentIndex(index);
    }
  };

  const isAnswered = (question) => {
    return hasAnswer(answers[question.id]);
  };

  // Loading state.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" />

          <p className="mt-4 text-sm font-medium text-slate-600">
            {text.preparing}
          </p>
        </div>
      </div>
    );
  }

  // Error state.
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {text.unableToLoad}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>

          <button
            onClick={() => navigate("/student/quizzes")}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {text.backToQuizzes}
          </button>
        </div>
      </div>
    );
  }

  // Submitted result and review.
  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <BookOpen className="h-5 w-5 text-indigo-600" />

            <div>
              <h1 className="text-base font-bold text-slate-900">
                {quiz?.title || text.quizResult}
              </h1>

              <p className="text-xs text-slate-500">
                {text.examResultReview}
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          {/* Compact Result Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col items-center text-center">
              {finalScoreReady ? (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
                  <Award className="h-7 w-7 text-emerald-600" />
                </div>
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
                  <Clock className="h-7 w-7 text-amber-600" />
                </div>
              )}

              <h2 className="mt-3 text-xl font-bold text-slate-900">
                {text.submitted}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {text.submittedSuccessfully}
              </p>

              {finalScoreReady ? (
                <div className="mt-5 w-full max-w-sm rounded-xl bg-indigo-50 px-5 py-4">
                  <p className="text-xs font-semibold text-indigo-700">
                    {text.finalScore}
                  </p>

                  <div className="mt-1 flex items-baseline justify-center gap-2">
                    <span className="text-3xl font-bold text-indigo-700">
                      {finalScore}
                    </span>

                    <span className="text-base font-semibold text-indigo-400">
                      / {totalPoints}
                    </span>
                  </div>

                  <p className="mt-1 text-xl font-bold text-indigo-700">
                    {percentage}%
                  </p>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, percentage))}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-5 w-full max-w-sm rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-center justify-center gap-2 text-amber-700">
                    <Clock className="h-4 w-4" />

                    <span className="text-sm font-bold">
                      {text.finalScorePending}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-amber-700">
                    {text.essayPending}
                  </p>
                </div>
              )}
            </div>

            {/* Compact Statistics Cards */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-3 text-center">
                <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-600" />

                <p className="mt-1.5 text-xl font-bold text-emerald-700">
                  {resultStats.correct}
                </p>

                <p className="mt-0.5 text-xs font-medium text-emerald-700">
                  {text.correct}
                </p>
              </div>

              <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-3 text-center">
                <XCircle className="mx-auto h-5 w-5 text-red-600" />

                <p className="mt-1.5 text-xl font-bold text-red-700">
                  {resultStats.incorrect}
                </p>

                <p className="mt-0.5 text-xs font-medium text-red-700">
                  {text.incorrect}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-center">
                <CircleHelp className="mx-auto h-5 w-5 text-slate-500" />

                <p className="mt-1.5 text-xl font-bold text-slate-700">
                  {resultStats.unanswered}
                </p>

                <p className="mt-0.5 text-xs font-medium text-slate-600">
                  {text.unanswered}
                </p>
              </div>

              <div className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-3 text-center">
                <Clock className="mx-auto h-5 w-5 text-amber-600" />

                <p className="mt-1.5 text-xl font-bold text-amber-700">
                  {resultStats.pendingEssays}
                </p>

                <p className="mt-0.5 text-xs font-medium text-amber-700">
                  {text.pendingEssays}
                </p>
              </div>
            </div>
          </section>

          {/* Answer Review */}
          <section className="mt-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {text.answerReview}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {text.reviewDescription}
                </p>
              </div>

              <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                {questions.length} {text.questions}
              </span>
            </div>

            <div className="space-y-5">
              {questions.map((question, index) => {
                const answer = answers[question.id];
                const questionType = question.type;

                const answered = hasAnswer(answer);
                const isEssay = questionType === "essay";

                const isObjective =
                  ["multiple_choice", "true_false"].includes(
                    questionType
                  );

                const isCorrect =
                  isObjective &&
                  answered &&
                  answer?.correct_option_id &&
                  Number(answer.option_id) ===
                    Number(answer.correct_option_id);

                const isIncorrect =
                  isObjective &&
                  answered &&
                  answer?.correct_option_id &&
                  Number(answer.option_id) !==
                    Number(answer.correct_option_id);

                const isShortAnswer =
                  questionType === "short_answer";

                const shortAnswerCorrect =
                  isShortAnswer &&
                  answered &&
                  Number(answer?.awarded_points) > 0;

                const shortAnswerIncorrect =
                  isShortAnswer &&
                  answered &&
                  answer?.awarded_points !== null &&
                  answer?.awarded_points !== undefined &&
                  Number(answer.awarded_points) === 0;

                const pendingEssay =
                  isEssay &&
                  answered &&
                  (answer?.awarded_points === null ||
                    answer?.awarded_points === undefined);

                const correctOption = question.options?.find(
                  (option) =>
                    Number(option.id) ===
                    Number(answer?.correct_option_id)
                );

                let statusLabel = text.unanswered;
                let statusClass = "bg-slate-100 text-slate-600";
                let borderClass = "border-slate-200";

                if (isCorrect || shortAnswerCorrect) {
                  statusLabel = text.correct;
                  statusClass = "bg-emerald-100 text-emerald-700";
                  borderClass = "border-emerald-200";
                } else if (isIncorrect || shortAnswerIncorrect) {
                  statusLabel = text.incorrect;
                  statusClass = "bg-red-100 text-red-700";
                  borderClass = "border-red-200";
                } else if (pendingEssay) {
                  statusLabel = text.pendingGrading;
                  statusClass = "bg-amber-100 text-amber-700";
                  borderClass = "border-amber-200";
                } else if (isEssay && answered) {
                  statusLabel = text.graded;
                  statusClass = "bg-blue-100 text-blue-700";
                  borderClass = "border-blue-200";
                }

                return (
                  <article
                    key={question.id}
                    className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${borderClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-700">
                          {index + 1}
                        </span>

                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {text.question} {index + 1}
                          </p>

                          <p className="text-xs capitalize text-slate-500">
                            {formatQuestionType(questionType)} ·{" "}
                            {question.points} {text.points}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${statusClass}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="text-base font-semibold leading-relaxed text-slate-900">
                        {question.question_text}
                      </h3>

                      {/* Multiple Choice / True False */}
                      {isObjective && (
                        <div className="mt-5 space-y-3">
                          {question.options?.map((option, optionIndex) => {
                            const selected =
                              Number(answer?.option_id) ===
                              Number(option.id);

                            const correct =
                              Number(answer?.correct_option_id) ===
                              Number(option.id);

                            let optionClass =
                              "border-slate-200 bg-white text-slate-700";

                            if (correct) {
                              optionClass =
                                "border-emerald-300 bg-emerald-50 text-emerald-800";
                            } else if (selected && !correct) {
                              optionClass =
                                "border-red-300 bg-red-50 text-red-800";
                            }

                            return (
                              <div
                                key={option.id}
                                className={`flex items-center gap-3 rounded-xl border p-3 ${optionClass}`}
                              >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold shadow-sm">
                                  {String.fromCharCode(65 + optionIndex)}
                                </span>

                                <span className="flex-1 text-sm font-medium">
                                  {option.option_text}
                                </span>

                                {correct && (
                                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700">
                                    <CheckCircle2 className="h-5 w-5" />
                                    <span className="hidden sm:inline">
                                      {text.correctAnswer}
                                    </span>
                                  </span>
                                )}

                                {selected && !correct && (
                                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-red-700">
                                    <XCircle className="h-5 w-5" />
                                    <span className="hidden sm:inline">
                                      {text.yourAnswer}
                                    </span>
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Short Answer */}
                      {isShortAnswer && (
                        <div className="mt-5 space-y-3">
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-bold text-slate-500">
                              {text.yourAnswer}
                            </p>

                            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
                              {answer?.answer_text || text.noAnswerProvided}
                            </p>
                          </div>

                          {correctOption && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                              <p className="text-xs font-bold text-emerald-700">
                                {text.correctAnswer}
                              </p>

                              <p className="mt-2 text-sm font-medium text-emerald-800">
                                {correctOption.option_text}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Essay */}
                      {isEssay && (
                        <div className="mt-5 space-y-3">
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-bold text-slate-500">
                              {text.yourAnswer}
                            </p>

                            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                              {answer?.answer_text || text.noAnswerProvided}
                            </p>
                          </div>

                          {pendingEssay ? (
                            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-700">
                              <Clock className="h-4 w-4 shrink-0" />

                              {text.waitingForGrading}
                            </div>
                          ) : answered ? (
                            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm font-medium text-blue-700">
                              {text.awardedPoints}: {answer.awarded_points} /{" "}
                              {question.points}
                            </div>
                          ) : null}
                        </div>
                      )}

                      {/* Awarded points */}
                      {!isEssay &&
                        answer?.awarded_points !== null &&
                        answer?.awarded_points !== undefined && (
                          <div className="mt-4 text-right text-xs font-semibold text-slate-500">
                            {text.awardedPoints}: {answer.awarded_points} /{" "}
                            {question.points}
                          </div>
                        )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Back Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => navigate("/student/quizzes")}
              className="flex w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" />
              {text.backToAvailable}
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const questionType = currentQuestion.type;
  const currentAnswer = answers[currentQuestion.id];

  const isTimerCritical = remainingTime <= 300;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 shrink-0 text-indigo-600" />

              <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                {quiz?.title || text.quiz}
              </h1>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {text.question} {currentIndex + 1} {isDari ? "از" : "of"}{" "}
              {questions.length}
            </p>
          </div>

          <div
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 ${
              isTimerCritical
                ? "bg-red-50 text-red-600"
                : "bg-indigo-50 text-indigo-700"
            }`}
          >
            <Clock3 className="h-4 w-4" />

            <span className="font-mono text-sm font-bold sm:text-base">
              {formatTime(remainingTime)}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Question */}
          <section className="lg:col-span-8">
            {/* Progress */}
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">
                  {text.examProgress}
                </span>

                <span className="text-sm font-bold text-indigo-600">
                  {Math.round(
                    (answeredCount / questions.length) * 100
                  ) || 0}
                  %
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{
                    width: `${
                      (answeredCount / questions.length) * 100
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                  {text.question} {currentIndex + 1}
                </span>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium capitalize text-slate-500">
                    {formatQuestionType(questionType)}
                  </span>

                  <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    {currentQuestion.points} {text.points}
                  </span>
                </div>
              </div>

              <h2 className="text-lg font-bold leading-relaxed text-slate-900 sm:text-xl">
                {currentQuestion.question_text}
              </h2>

              <div className="mt-8">
                {["multiple_choice", "true_false"].includes(
                  questionType
                ) && (
                  <div className="space-y-3">
                    {currentQuestion.options?.map((option, index) => {
                      const selected =
                        Number(currentAnswer?.option_id) ===
                        Number(option.id);

                      return (
                        <button
                          key={option.id}
                          disabled={
                            savingQuestion === currentQuestion.id
                          }
                          onClick={() =>
                            handleOptionSelect(
                              currentQuestion,
                              option.id
                            )
                          }
                          className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                            selected
                              ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500"
                              : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
                          } disabled:cursor-wait disabled:opacity-70`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                              selected
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {String.fromCharCode(65 + index)}
                          </span>

                          <span className="flex-1 text-sm font-medium text-slate-700">
                            {option.option_text}
                          </span>

                          {selected && (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {["short_answer", "essay"].includes(questionType) && (
                  <div>
                    <textarea
                      value={currentAnswer?.answer_text || ""}
                      onChange={(event) => {
                        const value = event.target.value;

                        setAnswers((previous) => ({
                          ...previous,
                          [currentQuestion.id]: {
                            ...previous[currentQuestion.id],
                            answer_text: value,
                          },
                        }));
                      }}
                      onBlur={(event) =>
                        handleTextAnswer(
                          currentQuestion,
                          event.target.value
                        )
                      }
                      rows={questionType === "essay" ? 8 : 4}
                      placeholder={text.writeAnswer}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    <p className="mt-2 text-xs text-slate-400">
                      {text.answerSavedOnBlur}
                    </p>
                  </div>
                )}

                {savingQuestion === currentQuestion.id && (
                  <div className="mt-4 flex items-center gap-2 text-xs font-medium text-indigo-600">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {text.savingAnswer}
                  </div>
                )}

                {submitError && (
                  <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {submitError}
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="mt-10 flex items-center justify-between gap-3 border-t border-slate-100 pt-6">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => goToQuestion(currentIndex - 1)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {text.previous}
                  </span>
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => goToQuestion(currentIndex + 1)}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    {text.nextQuestion}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setShowSubmitDialog(true)}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <Send className="h-4 w-4" />
                    {text.submitExam}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Question Navigation */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">
                {text.questionNavigator}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {text.selectQuestion}
              </p>

              <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-5">
                {questions.map((question, index) => {
                  const answered = isAnswered(question);
                  const active = index === currentIndex;

                  return (
                    <button
                      key={question.id}
                      onClick={() => goToQuestion(index)}
                      className={`flex aspect-square items-center justify-center rounded-lg text-sm font-bold transition ${
                        active
                          ? "bg-indigo-600 text-white ring-2 ring-indigo-200"
                          : answered
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">
                    {text.totalQuestions}
                  </span>

                  <span className="font-bold text-slate-900">
                    {questions.length}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">
                    {text.answered}
                  </span>

                  <span className="font-bold text-emerald-600">
                    {answeredCount}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">
                    {text.unanswered}
                  </span>

                  <span className="font-bold text-amber-600">
                    {questions.length - answeredCount}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowSubmitDialog(true)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <Send className="h-4 w-4" />
                {text.submitExam}
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Submit Confirmation */}
      {showSubmitDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
              <AlertCircle className="h-6 w-6 text-amber-600" />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              {text.submitConfirmation}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {isDari
                ? `شما به ${answeredCount} سؤال از مجموع ${questions.length} سؤال پاسخ داده‌اید. سؤال‌های بدون پاسخ، بدون پاسخ باقی خواهند ماند. آیا مطمئن هستید که می‌خواهید آزمون را ارسال کنید؟`
                : `You have answered ${answeredCount} out of ${questions.length} questions. Unanswered questions will remain unanswered. Are you sure you want to submit?`}
            </p>

            {submitError && (
              <p className="mt-3 text-sm text-red-600">
                {submitError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                disabled={submitting}
                onClick={() => setShowSubmitDialog(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                {text.cancel}
              </button>

              <button
                disabled={submitting || savingQuestion !== null}
                onClick={handleSubmit}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                {text.confirmSubmit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuizTakingPage;
