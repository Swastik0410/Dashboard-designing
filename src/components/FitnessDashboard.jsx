import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  RadialBarChart,
  RadialBar,
  Tooltip,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { MotionConfig, motion } from "framer-motion";
import { Activity, Heart, Clock, Star, Users } from "lucide-react";

const colors = {
  primary: "#a855f7", // purple
  accent: "#9333ea", // darker purple
  green: "#10b981",
  orange: "#f59e0b",
  red: "#ef4444",
  white: "#ffffff",
};

// --- Mock Data --------------------------------------------------------------
const generateMockTimeSeries = (days = 30) => {
  const arr = [];
  const start = new Date();
  start.setDate(start.getDate() - days + 1);
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    arr.push({
      date: label,
      steps: Math.floor(4000 + Math.random() * 9000),
      calories: Math.floor(1800 + Math.random() * 700),
      activeMinutes: Math.floor(10 + Math.random() * 90),
      heartRate: Math.floor(55 + Math.random() * 65),
      sleepHours: +(5 + Math.random() * 3).toFixed(1),
    });
  }
  return arr;
};

const timeSeries = generateMockTimeSeries(30);

const weeklySteps = [
  { day: "Mon", steps: 8500 },
  { day: "Tue", steps: 10200 },
  { day: "Wed", steps: 7300 },
  { day: "Thu", steps: 9200 },
  { day: "Fri", steps: 13400 },
  { day: "Sat", steps: 16000 },
  { day: "Sun", steps: 11700 },
];

const radarData = [
  { subject: "Endurance", A: 85, fullMark: 100 },
  { subject: "Strength", A: 70, fullMark: 100 },
  { subject: "Flexibility", A: 60, fullMark: 100 },
  { subject: "Balance", A: 75, fullMark: 100 },
  { subject: "Recovery", A: 80, fullMark: 100 },
];

const activityBreakdown = [
  { name: "Running", value: 40 },
  { name: "Cycling", value: 20 },
  { name: "Strength", value: 18 },
  { name: "Yoga", value: 10 },
  { name: "Other", value: 12 },
];

const gaugeData = [{ name: "Goal", value: 72 }];
const sleepScatter = timeSeries.map((d) => ({
  x: d.sleepHours,
  y: d.activeMinutes,
  label: d.date,
}));

// --- Small UI components ---------------------------------------------------
const MetricCard = ({ title, value, delta, icon }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-neutral-900 shadow-md rounded-2xl p-4 flex items-start gap-4 border border-neutral-800"
  >
    <div className="p-2 rounded-lg bg-purple-600/20">{icon}</div>
    <div className="flex-1 text-white">
      <div className="text-xs text-neutral-400">{title}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {delta != null && (
        <div
          className={`text-sm mt-1 ${
            delta >= 0 ? "text-green-400" : "text-red-400"
          }`}
        >
          {delta >= 0
            ? `+${delta}% vs last week`
            : `${delta}% vs last week`}
        </div>
      )}
    </div>
  </motion.div>
);

// --- Main Dashboard --------------------------------------------------------
export default function FitnessDashboard() {
  const [range, setRange] = useState(30);
  const [compare, setCompare] = useState(false);

  const sliced = useMemo(() => timeSeries.slice(-range), [range]);

  const totalSteps = useMemo(
    () => sliced.reduce((s, r) => s + r.steps, 0),
    [sliced]
  );
  const avgHR = useMemo(
    () =>
      Math.round(
        sliced.reduce((s, r) => s + r.heartRate, 0) / sliced.length
      ),
    [sliced]
  );
  const avgSleep = useMemo(
    () =>
      (
        sliced.reduce((s, r) => s + r.sleepHours, 0) / sliced.length
      ).toFixed(1),
    [sliced]
  );
  const activeMinutes = useMemo(
    () => sliced.reduce((s, r) => s + r.activeMinutes, 0),
    [sliced]
  );

  return (
    <MotionConfig transition={{ duration: 0.45 }}>
      <div className="p-6 md:p-8 lg:p-10 bg-black min-h-screen text-white">
        {/* Header */}
        <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-purple-500">
              Your Fitness Overview
            </h1>
            <p className="text-sm text-neutral-400">
              At-a-glance performance for the last{" "}
              <strong>{range} days</strong>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl p-1 bg-neutral-900 shadow-md flex items-center gap-2">
              {[7, 30, 90].map((d) => (
                <button
                  key={d}
                  onClick={() => setRange(d)}
                  className={`px-3 py-1 rounded-lg text-sm ${
                    range === d ? "bg-purple-600 text-white" : "text-neutral-300"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>

            <div className="bg-neutral-900 px-3 py-2 rounded-2xl shadow-md flex items-center gap-2 text-sm">
              <Clock size={16} />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-purple-500"
                  checked={compare}
                  onChange={() => setCompare(!compare)}
                />
                Compare
              </label>
            </div>
          </div>
        </header>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            title="Total steps"
            value={totalSteps.toLocaleString()}
            delta={Math.round(
              (totalSteps / (range * 7000) - 1) * 100
            )}
            icon={<Activity size={20} />}
          />
          <MetricCard
            title="Avg Heart Rate"
            value={`${avgHR} bpm`}
            delta={-2}
            icon={<Heart size={20} />}
          />
          <MetricCard
            title="Active minutes"
            value={`${activeMinutes} min`}
            delta={5}
            icon={<Users size={20} />}
          />
          <MetricCard
            title="Avg Sleep"
            value={`${avgSleep} hrs`}
            delta={1}
            icon={<Star size={20} />}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Line Chart */}
          <div className="col-span-2 bg-neutral-900 p-4 rounded-2xl shadow-md border border-neutral-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-purple-400">
                Activity & Calories
              </h3>
              <div className="text-sm text-neutral-400">
                Hover to inspect • Responsive
              </div>
            </div>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sliced}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="steps"
                    stroke={colors.primary}
                    strokeWidth={2}
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="calories"
                    stroke={colors.orange}
                    fill={colors.orange}
                    fillOpacity={0.2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="bg-neutral-900 p-4 rounded-2xl shadow-md border border-neutral-800">
            <h3 className="text-lg font-semibold text-purple-400 mb-3">
              Weekly Steps
            </h3>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklySteps}>
                  <XAxis dataKey="day" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip />
                  <Bar
                    dataKey="steps"
                    radius={[8, 8, 0, 0]}
                    fill={colors.primary}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        {/* rest of charts... */}
      </div>
    </MotionConfig>
  );
}
