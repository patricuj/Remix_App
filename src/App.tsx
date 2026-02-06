import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";

export default function App() {
  return (
    <div
      className="min-h-screen bg-cover bg-center relative"
      style={{ backgroundImage: "url('/background_city.jpg')" }}
    >
      {/* Mørk overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Innhold */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8 text-white">
        <Navbar /> {/* hvis du har navbar */}
        <h1 className="text-6xl font-bold mb-12 text-center">
          AI Reiseplanlegger
        </h1>

        {/* TripForm */}
        <div className="bg-white/80 p-8 rounded-lg shadow-2xl w-full max-w-md">
          <Outlet /> {/* her kommer TripForm */}
        </div>
      </div>
    </div>
  );
}
