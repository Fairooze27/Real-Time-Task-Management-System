import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../contexts/AuthContext";
import { SunIcon, MoonIcon } from "@heroicons/react/24/outline"; // Optional icons


const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");
  const [newTask, setNewTask] = useState({
    title: "",
    status: "pending",
    assigned_to: "",
  });
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetchTasks();
    // if manager/admin, fetch users for assignment
    if (user && (user.role === "manager" || user.role === "admin")) {
      axiosInstance
        .get("users/")
        .then((res) => setUsers(res.data))
        .catch(() => setUsers([]));
    }
  }, [user]);
  console.log(users);

  const handleAssign = async (taskId, userId) => {
    if (!userId) return; // ignore empty selection
    try {
      await axiosInstance.patch(`tasks/${taskId}/`, { assigned_to: userId });
      fetchTasks();
    } catch (err) {
      console.error("Assign failed:", err);
      alert("Failed to assign task");
    }
  };

  const fetchTasks = () => {
    axiosInstance
      .get("tasks/")
      .then((res) => setTasks(res.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  };

  const handleChange = (e) => {
    setNewTask({ ...newTask, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return alert("Task title is required!");

    try {
      await axiosInstance.post("tasks/", newTask);
      setNewTask({ title: "", status: "pending", assigned_to: "" });
      fetchTasks(); // refresh list
    } catch (err) {
      console.error("Error creating task:", err);
      alert("Failed to create task");
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  if (loading)
    return (
      <p className="text-center mt-10 text-gray-600 dark:text-gray-300 animate-pulse">
        Loading Tasks...
      </p>
    );

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-500 via-purple-600 to-pink-500 dark:from-gray-900 dark:via-gray-800 dark:to-black transition-colors duration-500 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white dark:text-indigo-400 drop-shadow-md">
          Tasks Overview
        </h1>
        <button
          onClick={toggleTheme}
          className="bg-white dark:bg-gray-800 text-indigo-600 dark:text-white px-4 py-2 rounded-lg text-sm font-medium shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === "light" ? "Dark Mode" : "Light Mode"}
        </button>
      </div>

      {/* Task Create Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg mb-8 border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 mb-4">
          Create New Task
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          <input
            type="text"
            name="title"
            value={newTask.title}
            onChange={handleChange}
            placeholder="Task Title"
            className="p-2 rounded-lg border dark:bg-gray-800 dark:text-white dark:border-gray-700"
          />
          <select
            name="status"
            value={newTask.status}
            onChange={handleChange}
            className="p-2 rounded-lg border dark:bg-gray-800 dark:text-white dark:border-gray-700"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          {user && (user.role === "manager" || user.role === "admin") ? (
            <select
              name="assigned_to"
              value={newTask.assigned_to}
              onChange={handleChange}
              className="p-2 rounded-lg border dark:bg-gray-800 dark:text-white dark:border-gray-700"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.role})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              name="assigned_to"
              value={newTask.assigned_to}
              onChange={handleChange}
              placeholder="Assigned User ID (managers only)"
              disabled
              className="p-2 rounded-lg border dark:bg-gray-800 dark:text-white dark:border-gray-700 opacity-50 cursor-not-allowed"
            />
          )}
        </div>
        <button
          type="submit"
          className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition"
        >
          Add Task
        </button>
      </form>

      {/* Tasks List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <h2 className="text-xl font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
                {task.title}
              </h2>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  Status:
                </span>{" "}
                {task.status}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium">Assigned to:</span>{" "}
                {task.assigned_to?.username || "Unassigned"}
              </p>
              {user && (user.role === "manager" || user.role === "admin") && (
                <div className="mt-3">
                  <label className="text-sm text-gray-500 mr-2">
                    Reassign:
                  </label>
                  <select
                    onChange={(e) => handleAssign(task.id, e.target.value)}
                    defaultValue={task.assigned_to ? task.assigned_to.id : ""}
                    className="p-2 rounded-lg border dark:bg-gray-800 dark:text-white dark:border-gray-700"
                  >
                    <option value="">-- Select user --</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.username} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))
        ) : (
          <p className="text-center text-gray-200 dark:text-gray-400 col-span-full">
            No tasks available.
          </p>
        )}
      </div>
    </div>
  );
};

export default Tasks;
