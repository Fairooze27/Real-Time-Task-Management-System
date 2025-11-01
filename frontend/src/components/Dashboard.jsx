import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { Bar, Pie } from "react-chartjs-2";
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

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white p-6 transition-colors duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 bg-indigo-600 text-white p-4 rounded-lg shadow-md">
        <h1 className="text-2xl font-semibold">
          Dashboard Overview ({user.role})
        </h1>
        <div className="flex gap-3 mt-4 sm:mt-0">
          <Link
            to="/projects"
            className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Projects
          </Link>
          <Link
            to="/tasks"
            className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Tasks
          </Link>
          <Link
            to="/chatbot"
            className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Chatbot
          </Link>
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-medium text-white transition"
          >
            Logout
          </button>
          <button
            onClick={toggleTheme}
            className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-medium text-white transition dark:bg-gray-200 dark:hover:bg-gray-300 dark:text-black"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Link
          to="/projects"
          className="p-6 bg-indigo-100 dark:bg-indigo-800 rounded-xl shadow-md hover:scale-105 transition-transform"
        >
          <h2 className="text-lg font-medium mb-2">Projects</h2>
          <p className="text-3xl font-bold">{data.projects}</p>
        </Link>
        <div className="cursor-pointer p-6 bg-green-100 dark:bg-green-800 rounded-xl shadow-md hover:scale-105 transition-transform">
          <h2 className="text-lg font-medium mb-2">Completed Tasks</h2>
          <p className="text-3xl font-bold">{data.completed_tasks}</p>
        </div>
        <div className="cursor-pointer p-6 bg-yellow-100 dark:bg-yellow-700 rounded-xl shadow-md hover:scale-105 transition-transform">
          <h2 className="text-lg font-medium mb-2">Total Tasks</h2>
          <p className="text-3xl font-bold">{data.total_tasks}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-semibold mb-4">Task Completion Chart</h2>
          <Bar
            data={barData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  labels: { color: theme === "dark" ? "white" : "black" },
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
                    labels: { color: theme === "dark" ? "white" : "black" },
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
