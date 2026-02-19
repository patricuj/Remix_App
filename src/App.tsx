import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";

export default function App() {
  return (
    <div
      className="min-h-screen bg-cover bg-center relative"
      style={{ backgroundImage: "url('/background_city.jpg')" }}
    >
      {/* overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* content */}
      <div className="relative z-10 min-h-screen flex flex-col text-white">
        {/* TOPP: Navbar + overskrift */}
        <header className="px-6 py-4">
          <Navbar />
          <h1 className="mt-6 text-5xl font-bold text-center">
            AI Travel Planer
          </h1>
        </header>

        {/* MIDT: Her sentreres det som ligger i routes */}
        <main className="flex-1 flex items-center justify-center px-6 pb-10">
          <div className="w-full max-w-lg bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
