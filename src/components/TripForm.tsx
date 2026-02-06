import { useState } from "react";

export default function TripForm() {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(3);

  function handleSubmit() {
    console.log({ destination, days });
    alert(`Reiseplan: ${destination} i ${days} dager!`);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        placeholder="Hvor vil du reise?"
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        className="p-3 rounded w-full text-lg bg-white/80 text-black placeholder-gray-500 shadow-md"
      />

      <input
        type="number"
        value={days}
        onChange={(e) => setDays(Number(e.target.value))}
        className="p-3 rounded w-full text-lg bg-white/80 text-black placeholder-gray-500 shadow-md"
      />

      <button
        onClick={handleSubmit}
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded mt-2 w-full"
      >
        Lag reiseplan
      </button>
    </div>
  );
}
