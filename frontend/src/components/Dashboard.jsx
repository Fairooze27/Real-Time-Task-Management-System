import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { Bar, Pie } from "react-chartjs-2";
import { SunIcon, MoonIcon } from "@heroicons/react/24/outline"; // Optional icons

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({
    projects: 0,
    completed_tasks: 0,
    total_tasks: 0,
    workload: [],
  });
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    axiosInstance
      .get("/dashboard/")
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Initialize theme from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme") || "light";
      setTheme(saved);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  const barData = {
    labels: ["Completed", "Pending"],
    datasets: [
      {
        label: "Tasks",
        data: [data.completed_tasks, data.total_tasks - data.completed_tasks],
        backgroundColor: [
          "rgba(99, 102, 241, 0.7)", // Indigo for completed
          "rgba(239, 68, 68, 0.7)", // Red for pending
        ],
        borderColor: ["rgba(99, 102, 241, 1)", "rgba(239, 68, 68, 1)"],
        borderWidth: 1,
      },
    ],
  };

  const pieData =
    data.workload.length > 0
      ? {
          labels: data.workload.map((w) => w.assigned_to__username),
          datasets: [
            {
              data: data.workload.map((w) => w.count),
              backgroundColor: [
                "#6366F1", // Indigo
                "#10B981", // Green
                "#F59E0B", // Amber
                "#EF4444", // Red
              ],
            },
          ],
        }
      : null;

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
        <p className="text-lg animate-pulse">Loading Dashboard...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white p-8 transition-colors duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-linear-to-tr from-indigo-500 to-pink-500 shadow-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m2 0a2 2 0 002-2V7a2 2 0 00-2-2h-1l-2-2H8L6 5H5a2 2 0 00-2 2v3a2 2 0 002 2h14z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Overview & insights — Role:{" "}
              <span className="font-medium">{user.role}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/projects"
            className="hidden md:inline-block px-4 py-2 bg-white dark:bg-gray-900 rounded-lg shadow-sm text-indigo-600 dark:text-indigo-300"
          >
            Projects
          </Link>
          <Link
            to="/tasks"
            className="hidden md:inline-block px-4 py-2 bg-white dark:bg-gray-900 rounded-lg shadow-sm text-indigo-600 dark:text-indigo-300"
          >
            Tasks
          </Link>
          <Link
            to="/chatbot"
            className="hidden md:inline-block px-4 py-2 bg-white dark:bg-gray-900 rounded-lg shadow-sm text-indigo-600 dark:text-indigo-300"
          >
            Chatbot
          </Link>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
          >
            Logout
          </button>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg shadow-sm"
          >
            {theme === "light" ? (
              <MoonIcon className="h-5 w-5" />
            ) : (
              <SunIcon className="h-5 w-5 text-yellow-400" />
            )}
            <span className="text-sm">
              {theme === "light" ? "Dark" : "Light"}
            </span>
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link
          to="/projects"
          className="p-6 rounded-xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm text-gray-500">Projects</h3>
              <p className="text-2xl font-bold mt-2">{data.projects}</p>
            </div>
            <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-indigo-600 dark:text-indigo-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 7l6 6-6 6"
                />
              </svg>
            </div>
          </div>
        </Link>

        <div className="p-6 rounded-xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm text-gray-500">Completed Tasks</h3>
              <p className="text-2xl font-bold mt-2">{data.completed_tasks}</p>
            </div>
            <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-green-600 dark:text-green-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm text-gray-500">Total Tasks</h3>
              <p className="text-2xl font-bold mt-2">{data.total_tasks}</p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-yellow-600 dark:text-yellow-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-semibold mb-4">Task Completion</h2>
          <Bar
            data={barData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  labels: { color: theme === "dark" ? "#fff" : "#111" },
                },
              },
            }}
          />
        </div>

        {pieData && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-semibold mb-4">
              Workload Distribution
            </h2>
            <Pie
              data={pieData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    labels: { color: theme === "dark" ? "#fff" : "#111" },
                  },
                },
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
