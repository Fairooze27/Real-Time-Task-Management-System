import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { SunIcon, MoonIcon } from "@heroicons/react/24/outline"; // Optional icons


const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({ title: "", description: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const fetchProjects = () => {
    axiosInstance
      .get("/projects/")
      .then((res) => setProjects(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axiosInstance.put(`/projects/${editingId}/`, formData);
        setEditingId(null);
      } else {
        await axiosInstance.post("/projects/", formData);
      }
      setFormData({ title: "", description: "" });
      fetchProjects();
    } catch (err) {
      alert("Error saving project");
    }
  };

  const handleEdit = (project) => {
    setFormData({ title: project.title, description: project.description });
    setEditingId(project.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this project?")) {
      await axiosInstance.delete(`/projects/${id}/`);
      fetchProjects();
    }
  };

  if (loading)
    return (
      <p className="text-center mt-10 text-gray-600 dark:text-gray-300 animate-pulse">
        Loading Projects...
      </p>
    );

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-500 via-purple-600 to-pink-500 dark:from-gray-900 dark:via-gray-800 dark:to-black transition-colors duration-500 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white dark:text-indigo-400 drop-shadow-md">
          Projects <span className="text-sm font-medium">({user.role})</span>
        </h1>
        <div className="flex gap-3">
          <Link
            to="/"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-md transition"
          >
            Dashboard
          </Link>
          <button
            onClick={toggleTheme}
            className="bg-white dark:bg-gray-800 text-indigo-600 dark:text-white px-4 py-2 rounded-lg text-sm font-medium shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </button>
        </div>
      </div>

      {/* Form Section */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 mb-8"
      >
        <h2 className="text-xl font-semibold mb-4 text-indigo-600 dark:text-indigo-400">
          {editingId ? "Edit Project" : "Create a New Project"}
        </h2>
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Project Title"
            className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            required
          />
          <input
            type="text"
            placeholder="Description"
            className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {editingId ? "Update" : "Create"}
          </button>
        </div>
      </form>

      {/* Projects List */}
      <ul className="space-y-4">
        {projects.map((project) => (
          <li
            key={project.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex justify-between items-start"
          >
            <div>
              <h2 className="font-semibold text-lg text-indigo-600 dark:text-indigo-400">
                {project.title}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {project.description || "No description provided"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Created by:{" "}
                <span className="font-medium">
                  {project.created_by?.username || "Unknown"}
                </span>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(project)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(project.id)}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Projects;
