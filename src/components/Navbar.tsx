import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="w-full flex justify-center py-6">
      <div className="flex gap-10 text-2xl font-semibold">
        <Link
          to="/"
          className="hover:text-blue-400 transition"
        >
          Home
        </Link>

        <Link
          to="/notes"
          className="hover:text-blue-400 transition"
        >
          My plans
        </Link>
      </div>
    </nav>
  );
}
