🧠 TaskFlow – Real-Time Task Management System

TaskFlow is a real-time task management platform built with Django, React, and PostgreSQL, designed to streamline collaboration and improve team productivity.
It allows users to create, assign, and monitor tasks with real-time updates, role-based access control, and a clean, responsive UI.

🚀 Features

🔐 JWT Authentication – Secure login, signup, and session handling

⚡ Real-Time Updates – Powered by Django Channels, WebSockets, and Redis

🧩 Role-Based Access Control – Separate permissions for Admins, Managers, and Interns

🧮 Analytics Dashboard – View completed tasks, workload distribution, and project stats

💬 Integrated Chatbot – Context-aware AI assistant for project-related queries

🎨 Responsive UI – Built with React and Tailwind CSS for a modern interface

🗂️ RESTful API Design – Structured endpoints using Django REST Framework (DRF)

🧱 Static File Handling – Optimized with WhiteNoise for production

🧰 Scalable Architecture – Powered by ASGI (Daphne) and PostgreSQL

🏗️ Tech Stack
Layer	Technologies
Frontend	React, Tailwind CSS, Axios
Backend	Django, Django REST Framework
Realtime	Django Channels, Daphne, Redis
Database	PostgreSQL
Auth	JWT (via djangorestframework-simplejwt)
Misc	Django CORS Headers, WhiteNoise

⚙️ Installation & Setup
1️⃣ Clone the Repository
git clone https://github.com/your-username/taskflow.git
cd taskflow

2️⃣ Backend Setup
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use venv\Scripts\activate
pip install -r requirements.txt


Create the database and apply migrations:

python manage.py makemigrations
python manage.py migrate


Run the development server via Daphne:

daphne backend.asgi:application --port 8000


⚠️ Make sure Redis is running locally at port 6379.

3️⃣ Frontend Setup
cd frontend
npm install
npm run dev


This will start the frontend on http://localhost:5173.

🔐 Environment Variables

Create a .env file in your backend root with the following configuration:

SECRET_KEY=your_secret_key
DEBUG=True
DATABASE_URL=postgres://user:password@localhost:5432/taskflow
REDIS_URL=redis://127.0.0.1:6379

🔗 API Endpoints
Endpoint	Method	Description
/api/login/	POST	Authenticate user and get JWT
/api/profile/	GET	Retrieve logged-in user profile
/api/projects/	GET, POST	List or create projects
/api/projects/<id>/	PUT, DELETE	Update or delete project
/api/tasks/	GET, POST	List or create tasks
/api/tasks/<id>/	PUT, DELETE	Update or delete task
/api/chat/	POST	Interact with integrated chatbot
/api/dashboard/	GET	Retrieve analytics summary
🧩 Frontend Highlights
Component	Description
AuthContext.jsx	Manages user authentication state and JWT tokens
Login.jsx	Login page with form validation and API integration
Dashboard.jsx	Displays project/task statistics and workload
Tasks.jsx	Allows viewing and creation of new tasks
Projects.jsx	Handles project listing and management
Chatbot.jsx	Connects to the backend AI chatbot endpoint
Navbar / Sidebar	Responsive UI with theme toggle and navigation
🧠 Real-Time Communication

TaskFlow uses Django Channels and Redis to handle real-time task updates and chatbot interactions.
This enables instant communication and updates across connected clients through WebSockets.

To start Redis:

redis-server


To run the ASGI server:

daphne backend.asgi:application --port 8000

🌗 Theme Support

Supports Dark and Light modes

Uses Tailwind CSS’s dark: variant for automatic theme switching

Controlled via toggle in React components (saved in state)
