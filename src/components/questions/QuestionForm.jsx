import { useEffect, useState } from "react";
import {
  FileQuestion,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
  X,
  Info,
  Award,
  BarChart3,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

const questionTypes = [
  {
    value: "multiple_choice",
    label: "Multiple Choice",
    description: "Select the correct answer from multiple options.",
  },
  {
    value: "true_false",
    label: "True / False",
    description: "Students choose between True and False.",
  },
  {
    value: "short_answer",
    label: "Short Answer",
    description: "Students enter a text answer.",
  },
  {
    value: "essay",
    label: "Essay",
    description: "Students write a detailed answer.",
  },
];

const translations = {
  en: {
    questionInformation: "Question Information",
    enterQuestionDetails: "Enter the question details.",
    questionText: "Question Text",
    questionPlaceholder: "Write your question here...",
    questionRequired: "Question text is required.",
    questionType: "Question Type",
    multipleChoice: "Multiple Choice",
    multipleChoiceDescription: "Select the correct answer from multiple options.",
    trueFalse: "True / False",
    trueFalseDescription: "Students choose between True and False.",
    shortAnswer: "Short Answer",
    shortAnswerDescription: "Students enter a text answer.",
    essay: "Essay",
    essayDescription: "Students write a detailed answer.",
    points: "Points",
    difficulty: "Difficulty",
    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
    pointsRequired: "Points must be greater than zero.",
    acceptedAnswers: "Accepted Answers",
    answerOptions: "Answer Options",
    addAcceptedAnswers: "Add acceptable answers for automatic grading.",
    selectCorrectAnswer: "Select the correct answer.",
    add: "Add",
    acceptedAnswerPlaceholder: "Enter accepted answer...",
    optionPlaceholder: "Option",
    removeOption: "Remove option",
    atLeastTwoOptions: "At least two options are required.",
    atLeastOneAnswer: "At least one accepted answer is required.",
    selectCorrect: "Please select a correct answer.",
    trueFalseValidation: "True / False must have exactly two options.",
    correctAnswerInfo:
      "Select the check icon beside the correct answer. Correct answers will be used for automatic grading.",
    manualGrading: "Manual Grading",
    essayInfo:
      "Essay questions do not have predefined options. Teachers must review and grade student answers manually.",
    cancel: "Cancel",
    saving: "Saving...",
    updateQuestion: "Update Question",
    saveQuestion: "Save Question",
  },
  fa: {
    questionInformation: "معلومات سوال",
    enterQuestionDetails: "جزئیات سوال را وارد کنید.",
    questionText: "متن سوال",
    questionPlaceholder: "سوال خود را اینجا بنویسید...",
    questionRequired: "وارد کردن متن سوال الزامی است.",
    questionType: "نوع سوال",
    multipleChoice: "چند گزینه‌ای",
    multipleChoiceDescription: "پاسخ درست را از میان چند گزینه انتخاب کنید.",
    trueFalse: "درست / نادرست",
    trueFalseDescription: "شاگردان بین درست و نادرست انتخاب می‌کنند.",
    shortAnswer: "پاسخ کوتاه",
    shortAnswerDescription: "شاگردان یک پاسخ متنی وارد می‌کنند.",
    essay: "تشریحی",
    essayDescription: "شاگردان یک پاسخ مفصل می‌نویسند.",
    points: "امتیاز",
    difficulty: "سطح دشواری",
    easy: "آسان",
    medium: "متوسط",
    hard: "سخت",
    pointsRequired: "امتیاز باید بیشتر از صفر باشد.",
    acceptedAnswers: "پاسخ‌های قابل قبول",
    answerOptions: "گزینه‌های پاسخ",
    addAcceptedAnswers: "پاسخ‌های قابل قبول را برای نمره‌دهی خودکار اضافه کنید.",
    selectCorrectAnswer: "پاسخ درست را انتخاب کنید.",
    add: "افزودن",
    acceptedAnswerPlaceholder: "پاسخ قابل قبول را وارد کنید...",
    optionPlaceholder: "گزینه",
    removeOption: "حذف گزینه",
    atLeastTwoOptions: "حداقل دو گزینه لازم است.",
    atLeastOneAnswer: "حداقل یک پاسخ قابل قبول لازم است.",
    selectCorrect: "لطفاً یک پاسخ درست انتخاب کنید.",
    trueFalseValidation: "سوال درست / نادرست باید دقیقاً دو گزینه داشته باشد.",
    correctAnswerInfo:
      "علامت کنار پاسخ درست را انتخاب کنید. پاسخ‌های درست برای نمره‌دهی خودکار استفاده می‌شوند.",
    manualGrading: "نمره‌دهی دستی",
    essayInfo:
      "سوالات تشریحی گزینه‌های از پیش تعیین‌شده ندارند. استاد باید پاسخ‌های شاگردان را بررسی و به‌صورت دستی نمره‌دهی کند.",
    cancel: "لغو",
    saving: "در حال ذخیره...",
    updateQuestion: "به‌روزرسانی سوال",
    saveQuestion: "ذخیره سوال",
  },
};

const createDefaultOptions = (type) => {
  if (type === "true_false") {
    return [
      { option_text: "True", is_correct: true },
      { option_text: "False", is_correct: false },
    ];
  }

  if (type === "multiple_choice") {
    return [
      { option_text: "", is_correct: true },
      { option_text: "", is_correct: false },
    ];
  }

  if (type === "short_answer") {
    return [{ option_text: "", is_correct: true }];
  }

  return [];
};

function QuestionForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const { isDari } = useLanguage();
  const t = translations[isDari ? "fa" : "en"];

  const [formData, setFormData] = useState({
    question_text: "",
    type: "multiple_choice",
    points: 1,
    difficulty: "medium",
  });

  const [options, setOptions] = useState(
    createDefaultOptions("multiple_choice"),
  );

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        question_text: initialData.question_text || "",
        type: initialData.type || "multiple_choice",
        points: initialData.points ?? 1,
        difficulty: initialData.difficulty || "medium",
      });

      setOptions(
        initialData.options?.length
          ? initialData.options.map((option) => ({ ...option }))
          : createDefaultOptions(initialData.type || "multiple_choice"),
      );
    }
  }, [initialData]);

  const handleTypeChange = (type) => {
    setFormData((prev) => ({ ...prev, type }));
    setOptions(createDefaultOptions(type));
    setErrors({});
  };

  const handleOptionChange = (index, value) => {
    setOptions((prev) =>
      prev.map((option, i) =>
        i === index ? { ...option, option_text: value } : option,
      ),
    );
  };

  const handleCorrectChange = (index) => {
    setOptions((prev) =>
      prev.map((option, i) => ({
        ...option,
        is_correct: i === index,
      })),
    );
  };

  const addOption = () => {
    setOptions((prev) => [...prev, { option_text: "", is_correct: false }]);
  };

  const removeOption = (index) => {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.question_text.trim()) {
      newErrors.question_text = t.questionRequired;
    }

    if (
      !Number.isFinite(Number(formData.points)) ||
      Number(formData.points) <= 0
    ) {
      newErrors.points = t.pointsRequired;
    }

    if (
      formData.type === "multiple_choice" ||
      formData.type === "short_answer"
    ) {
      const filledOptions = options.filter((option) =>
        option.option_text.trim(),
      );

      if (formData.type === "multiple_choice" && filledOptions.length < 2) {
        newErrors.options = t.atLeastTwoOptions;
      }

      if (formData.type === "short_answer" && filledOptions.length < 1) {
        newErrors.options = t.atLeastOneAnswer;
      }

      if (
        !options.some(
          (option) => option.is_correct && option.option_text.trim(),
        )
      ) {
        newErrors.options = t.selectCorrect;
      }
    }

    if (formData.type === "true_false" && options.length !== 2) {
      newErrors.options = t.trueFalseValidation;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const cleanedOptions =
      formData.type === "essay"
        ? []
        : options
            .filter((option) => option.option_text.trim())
            .map((option) => ({
              id: option.id,
              option_text: option.option_text.trim(),
              is_correct: option.is_correct,
            }));

    onSubmit({
      questionData: {
        question_text: formData.question_text.trim(),
        type: formData.type,
        points: Number(formData.points),
        difficulty: formData.difficulty,
      },
      options: cleanedOptions,
    });
  };

  const getTypeLabel = (type) => {
    const labels = {
      multiple_choice: t.multipleChoice,
      true_false: t.trueFalse,
      short_answer: t.shortAnswer,
      essay: t.essay,
    };

    return labels[type] || type;
  };

  const getTypeDescription = (type) => {
    const descriptions = {
      multiple_choice: t.multipleChoiceDescription,
      true_false: t.trueFalseDescription,
      short_answer: t.shortAnswerDescription,
      essay: t.essayDescription,
    };

    return descriptions[type] || "";
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      dir={isDari ? "rtl" : "ltr"}
    >
      {/* Question Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
            <FileQuestion size={22} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              {t.questionInformation}
            </h3>
            <p className="text-xs text-slate-500">
              {t.enterQuestionDetails}
            </p>
          </div>
        </div>

        {/* Question Text */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            {t.questionText} <span className="text-rose-500">*</span>
          </label>

          <textarea
            value={formData.question_text}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                question_text: e.target.value,
              }))
            }
            rows={3}
            placeholder={t.questionPlaceholder}
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
          />

          {errors.question_text && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.question_text}
            </p>
          )}
        </div>

        {/* Question Type */}
        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            {t.questionType}
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            {questionTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => handleTypeChange(type.value)}
                className={`rounded-lg border p-3 text-start transition ${
                  formData.type === type.value
                    ? "border-violet-400 bg-violet-50 ring-2 ring-violet-100"
                    : "border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    {getTypeLabel(type.value)}
                  </span>

                  {formData.type === type.value && (
                    <CheckCircle2 size={18} className="text-violet-600" />
                  )}
                </div>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {getTypeDescription(type.value)}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Points and Difficulty */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Award size={17} className="text-amber-500" />
              {t.points}
            </label>

            <input
              type="number"
              min="1"
              step="1"
              value={formData.points}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  points: e.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
            />

            {errors.points && (
              <p className="mt-1 text-xs text-rose-600">{errors.points}</p>
            )}
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <BarChart3 size={17} className="text-indigo-500" />
              {t.difficulty}
            </label>

            <select
              value={formData.difficulty}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  difficulty: e.target.value,
                }))
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
            >
              <option value="easy">{t.easy}</option>
              <option value="medium">{t.medium}</option>
              <option value="hard">{t.hard}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Answer Options */}
      {formData.type !== "essay" && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={22} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {formData.type === "short_answer"
                    ? t.acceptedAnswers
                    : t.answerOptions}
                </h3>

                <p className="text-xs text-slate-500">
                  {formData.type === "short_answer"
                    ? t.addAcceptedAnswers
                    : t.selectCorrectAnswer}
                </p>
              </div>
            </div>

            {(formData.type === "multiple_choice" ||
              formData.type === "short_answer") && (
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <Plus size={16} />
                {t.add}
              </button>
            )}
          </div>

          <div className="space-y-3">
            {options.map((option, index) => (
              <div
                key={option.id ?? `${formData.type}-${index}`}
                className={`flex items-center gap-3 rounded-lg border p-3 transition ${
                  option.is_correct
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleCorrectChange(index)}
                  aria-label={`Mark ${option.option_text} as correct`}
                  aria-pressed={option.is_correct}
                  className={`shrink-0 transition ${
                    option.is_correct
                      ? "text-emerald-600"
                      : "text-slate-300 hover:text-emerald-500"
                  }`}
                >
                  <CheckCircle2 size={21} />
                </button>

                <input
                  type="text"
                  value={option.option_text}
                  disabled={formData.type === "true_false"}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={
                    formData.type === "short_answer"
                      ? t.acceptedAnswerPlaceholder
                      : `${t.optionPlaceholder} ${index + 1}`
                  }
                  className="h-9 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100 disabled:text-slate-600"
                />

                {formData.type !== "true_false" && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    disabled={options.length <= 1}
                    aria-label={t.removeOption}
                    className="shrink-0 rounded-md p-2 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {errors.options && (
            <p className="mt-3 text-xs font-medium text-rose-600">
              {errors.options}
            </p>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-blue-700">
            <Info size={17} className="mt-0.5 shrink-0" />
            <p className="text-xs leading-5">{t.correctAnswerInfo}</p>
          </div>
        </section>
      )}

      {/* Essay Information */}
      {formData.type === "essay" && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Info size={20} className="mt-0.5 shrink-0 text-amber-600" />

          <div>
            <h3 className="text-sm font-semibold text-amber-800">
              {t.manualGrading}
            </h3>
            <p className="mt-1 text-xs leading-5 text-amber-700">
              {t.essayInfo}
            </p>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <X size={17} />
          {t.cancel}
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {isSubmitting
            ? t.saving
            : initialData
              ? t.updateQuestion
              : t.saveQuestion}
        </button>
      </div>
    </form>
  );
}

export default QuestionForm;