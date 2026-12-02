import { useState } from "react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import {
  Users,
  Activity,
  ChartColumnIncreasing,
  GraduationCap,
  TrendingUp,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";

const COLORS = {
  teal: "#0D9488",
  blue: "#0284C7",
  emerald: "#059669",
  amber: "#D97706",
  rose: "#E11D48",
  orange: "#EA580C",
  slate: "#64748B",
};

const chartConfig = {
  admin: [
    {
      key: "user_distribution",
      title: "userDistribution",
      description: "platformUsersByRole",
      icon: Users,
    },
    {
      key: "activity_trend",
      title: "quizAttemptActivity",
      description: "monthlyPlatformActivity",
      icon: Activity,
    },
    {
      key: "quiz_performance",
      title: "quizPerformance",
      description: "averageScoresAcrossQuizzes",
      icon: ChartColumnIncreasing,
    },
  ],

  teacher: [
    {
      key: "quiz_performance",
      title: "quizPerformance",
      description: "averageScoresAcrossQuizzes",
      icon: ChartColumnIncreasing,
    },
    {
      key: "student_performance",
      title: "studentPerformance",
      description: "averageStudentPerformance",
      icon: GraduationCap,
    },
  ],

  student: [
    {
      key: "score_trend",
      title: "myPerformance",
      description: "recentQuizScoreHistory",
      icon: TrendingUp,
    },
  ],
};

const chartButtonStyles = {
  user_distribution: {
    icon: Users,
    active: "bg-teal-600 text-white border-teal-600",
    inactive: "text-teal-700 border-teal-200 hover:bg-teal-50",
  },
  activity_trend: {
    icon: Activity,
    active: "bg-sky-600 text-white border-sky-600",
    inactive: "text-sky-700 border-sky-200 hover:bg-sky-50",
  },
  quiz_performance: {
    icon: ChartColumnIncreasing,
    active: "bg-emerald-600 text-white border-emerald-600",
    inactive: "text-emerald-700 border-emerald-200 hover:bg-emerald-50",
  },
  student_performance: {
    icon: GraduationCap,
    active: "bg-amber-600 text-white border-amber-600",
    inactive: "text-amber-700 border-amber-200 hover:bg-amber-50",
  },
};

const tooltipStyle = {
  border: "1px solid #E2E8F0",
  borderRadius: "12px",
  fontSize: "12px",
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
};

function getPerformanceColor(score) {
  const percentage = Number(score);

  if (percentage <= 20) return COLORS.rose;
  if (percentage <= 40) return COLORS.orange;
  if (percentage <= 60) return COLORS.amber;
  if (percentage <= 80) return COLORS.teal;

  return COLORS.emerald;
}

function ChartCard({
  title,
  description,
  icon: Icon,
  children,
  large = false,
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-5">
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-xl bg-slate-50 p-2.5 text-slate-600">
          <Icon size={19} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-800">
            {title}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <div
        className={`w-full ${
          large ? "h-72 sm:h-80" : "h-64 sm:h-72"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function UserDistributionChart({ data, t }) {
  const totalUsers = data.reduce(
    (total, item) => total + Number(item.value || 0),
    0
  );

  return (
    <ChartCard
      title={t("userDistribution")}
      description={t("platformUsersByRole")}
      icon={Users}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="role"
            cx="50%"
            cy="45%"
            innerRadius="55%"
            outerRadius="78%"
            paddingAngle={4}
            stroke="none"
            animationDuration={700}
          >
            {data.map((entry, index) => (
              <Cell
                key={entry.role}
                fill={[
                  COLORS.teal,
                  COLORS.blue,
                  COLORS.amber,
                ][index % 3]}
              />
            ))}
          </Pie>

          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [
              `${value} ${t("usersLabel")}`,
              t("usersLabel"),
            ]}
          />

          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px" }}
          />

          <text
            x="50%"
            y="41%"
            textAnchor="middle"
            className="fill-slate-800"
            style={{ fontSize: "25px", fontWeight: 700 }}
          >
            {totalUsers}
          </text>

          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            className="fill-slate-400"
            style={{ fontSize: "11px" }}
          >
            {t("totalUsers")}
          </text>
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function ActivityTrendChart({ data, t }) {
  return (
    <ChartCard
      title={t("quizAttemptActivity")}
      description={t("monthlyPlatformActivity")}
      icon={Activity}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 8, left: -15, bottom: 0 }}
        >
          <defs>
            <linearGradient
              id="quizGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={COLORS.teal}
                stopOpacity={0.18}
              />
              <stop
                offset="95%"
                stopColor={COLORS.teal}
                stopOpacity={0.01}
              />
            </linearGradient>

            <linearGradient
              id="attemptGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={COLORS.blue}
                stopOpacity={0.16}
              />
              <stop
                offset="95%"
                stopColor={COLORS.blue}
                stopOpacity={0.01}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />

          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: COLORS.slate }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            yAxisId="left"
            tick={{ fontSize: 10, fill: COLORS.teal }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />

          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 10, fill: COLORS.blue }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />

          <Tooltip contentStyle={tooltipStyle} />

          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px" }}
            formatter={(value) =>
              value === "Quizzes"
                ? t("quizzesLabel")
                : value === "Attempts"
                  ? t("attemptsLabel")
                  : value
            }
          />

          <Area
            yAxisId="left"
            type="monotone"
            dataKey="quizzes"
            fill="url(#quizGradient)"
            stroke="none"
            legendType="none"
            tooltipType="none"
            isAnimationActive={false}
          />

          <Area
            yAxisId="right"
            type="monotone"
            dataKey="attempts"
            fill="url(#attemptGradient)"
            stroke="none"
            legendType="none"
            tooltipType="none"
            isAnimationActive={false}
          />

          <Line
            yAxisId="left"
            type="monotone"
            dataKey="quizzes"
            name="Quizzes"
            stroke={COLORS.teal}
            strokeWidth={2.5}
            dot={{ r: 3, fill: COLORS.teal }}
            activeDot={{ r: 5 }}
            animationDuration={700}
          />

          <Line
            yAxisId="right"
            type="monotone"
            dataKey="attempts"
            name="Attempts"
            stroke={COLORS.blue}
            strokeWidth={2.5}
            dot={{ r: 3, fill: COLORS.blue }}
            activeDot={{ r: 5 }}
            animationDuration={700}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function QuizPerformanceChart({ data, t }) {
  return (
    <ChartCard
      title={t("quizPerformance")}
      description={t("averageScoresAcrossQuizzes")}
      icon={ChartColumnIncreasing}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -22, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />

          <XAxis dataKey="quiz" hide />

          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: COLORS.slate }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(label, payload) =>
              payload?.[0]?.payload?.quiz || label
            }
            formatter={(value, name, props) => [
              `${value}%`,
              t("totalScoreAttempts", {
                count: props.payload.total_attempts,
              }),
            ]}
          />

          <Bar
            dataKey="average_score"
            name="Average Score"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
            animationDuration={700}
          >
            {data.map((entry, index) => (
              <Cell
                key={`performance-${index}`}
                fill={getPerformanceColor(entry.average_score)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function StudentPerformanceChart({ data, t }) {
  return (
    <ChartCard
      title={t("studentPerformance")}
      description={t("averageStudentPerformance")}
      icon={GraduationCap}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -22, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />

          <XAxis
            dataKey="student"
            tick={{ fontSize: 10, fill: COLORS.slate }}
            axisLine={false}
            tickLine={false}
            interval={0}
          />

          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: COLORS.slate }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value, name, props) => [
              `${value}%`,
              t("totalScoreAttempts", {
                count: props.payload.total_attempts,
              }),
            ]}
          />

          <Bar
            dataKey="average_score"
            name="Average Score"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
            animationDuration={700}
          >
            {data.map((entry, index) => (
              <Cell
                key={`student-performance-${index}`}
                fill={getPerformanceColor(entry.average_score)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function StudentScoreChart({ data, t }) {
  const chartData = data.map((item, index) => ({
    ...item,
    name: `Quiz ${index + 1}`,
  }));

  return (
    <ChartCard
      title={t("myPerformance")}
      description={t("recentQuizScoreHistory")}
      icon={TrendingUp}
      large
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 12, right: 20, left: -12, bottom: 5 }}
        >
          <defs>
            <linearGradient
              id="studentScoreGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={COLORS.emerald}
                stopOpacity={0.25}
              />
              <stop
                offset="95%"
                stopColor={COLORS.emerald}
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />

          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: COLORS.slate }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: COLORS.slate }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [`${value}%`, t("score")]}
            labelFormatter={(label, payload) =>
              payload?.[0]?.payload?.quiz || label
            }
          />

          <Area
            type="monotone"
            dataKey="score"
            stroke="none"
            fill="url(#studentScoreGradient)"
            isAnimationActive={false}
          />

          <Line
            type="monotone"
            dataKey="score"
            name="Score"
            stroke={COLORS.emerald}
            strokeWidth={3}
            dot={{ r: 5, fill: COLORS.emerald }}
            activeDot={{ r: 7 }}
            animationDuration={700}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function DashboardCharts({ role, charts = {} }) {
  const { t } = useLanguage();

  const configs = chartConfig[role] || [];

  const [activeChart, setActiveChart] = useState(0);

  if (!configs.length) return null;

  const renderChart = (config) => {
    const data = charts[config.key] || [];

    if (!data.length) {
      return (
        <ChartCard
          title={t(config.title)}
          description={t(config.description)}
          icon={config.icon}
          large={role === "student"}
        >
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">
              {t("noChartData")}
            </p>
          </div>
        </ChartCard>
      );
    }

    switch (config.key) {
      case "user_distribution":
        return <UserDistributionChart data={data} t={t} />;

      case "activity_trend":
        return <ActivityTrendChart data={data} t={t} />;

      case "quiz_performance":
        return <QuizPerformanceChart data={data} t={t} />;

      case "student_performance":
        return <StudentPerformanceChart data={data} t={t} />;

      case "score_trend":
        return <StudentScoreChart data={data} t={t} />;

      default:
        return null;
    }
  };

  const visibleOnTablet = (index) => {
    if (configs.length <= 2) return true;

    return (
      index === activeChart ||
      index === (activeChart + 1) % configs.length
    );
  };

  return (
    <section className="space-y-4">
      {configs.length > 1 && (
        <div className="grid grid-flow-col auto-cols-fr gap-1.5 xl:hidden sm:flex sm:flex-wrap sm:gap-2">
          {configs.map((config, index) => {
            const buttonStyle = chartButtonStyles[config.key];
            const Icon = buttonStyle.icon;

            return (
              <button
                key={config.key}
                type="button"
                onClick={() => setActiveChart(index)}
                title={t(config.title)}
                aria-label={t(config.title)}
                aria-pressed={activeChart === index}
                className={`flex min-w-0 items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-[10px] font-semibold transition-colors sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs ${
                  activeChart === index
                    ? buttonStyle.active
                    : `bg-white ${buttonStyle.inactive}`
                }`}
              >
                <Icon size={14} className="shrink-0" />

                <span className="truncate">
                  {t(config.title)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-4 ${
          role === "student"
            ? "md:grid-cols-1"
            : "md:grid-cols-2 xl:grid-cols-3"
        }`}
      >
        {configs.map((config, index) => {
          const isActive = index === activeChart;
          const tabletVisible = visibleOnTablet(index);

          return (
            <div
              key={config.key}
              className={
                role === "student"
                  ? "mx-auto w-full max-w-5xl"
                  : `${isActive ? "block" : "hidden"} ${
                      tabletVisible ? "md:block" : "md:hidden"
                    } xl:block`
              }
            >
              {renderChart(config)}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default DashboardCharts;