// src/pages/Landing.jsx
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-orange-800 to-black flex flex-col">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-4 bg-black bg-opacity-40 shadow-md">
        <h1 className="text-2xl font-bold text-orange-300 tracking-wider">
          Student Portal
        </h1>
        <ul className="flex space-x-6 text-orange-200 font-medium">
          <li>
            <Link
              to="/students"
              className="hover:text-red-400 transition-colors"
            >
              Students
            </Link>
          </li>
          <li>
            <Link
              to="/subjects"
              className="hover:text-red-400 transition-colors"
            >
              Subjects
            </Link>
          </li>
          <li>
            <Link
              to="/grades"
              className="hover:text-red-400 transition-colors"
            >
              Grades
            </Link>
          </li>
        </ul>
      </nav>

      {/* Hero Section */}
      <main className="flex flex-1 items-center justify-center px-10">
        <div className="grid md:grid-cols-2 gap-8 w-full max-w-6xl bg-black bg-opacity-40 shadow-2xl p-8 border border-orange-700">
          {/* Left side - Image */}
          <div className="flex justify-center items-center">
  <img
    src="./public/profile.jpg" 
    alt="Profile"
    className="w-48 md:w-64 lg:w-72 h-auto object-cover shadow-lg"
  />
</div>

          {/* Right side - Text */}
          <div className="flex flex-col justify-center text-orange-100">
            <h2 className="text-4xl font-extrabold mb-4 text-orange-300">
                It's not your Kel, It's Michael!
            </h2>
            <p className="leading-relaxed text-lg text-gray-200">
              My IT journey started in my first year of college, where I was
              introduced to the basics of programming and problem-solving. At
              first, writing simple "Hello World" programs felt challenging, but
              it laid the foundation for my growth.  
              <br /> <br />
              As the semesters passed, I gained confidence exploring different
              languages, frameworks, and tools. From debugging endless errors to
              building my first working applications, every challenge taught me
              persistence and patience.  
              <br /> <br />
              Today, I continue to explore new technologies and push myself
              further. My passion for IT has grown into more than just a skill —
              it’s become a journey of constant learning and discovery.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
