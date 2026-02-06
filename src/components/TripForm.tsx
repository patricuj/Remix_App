import { useState } from "react";
import locations from "../data/locations.json";

export default function TripForm() {
  const [destination, setDestination] = useState("");

  const isKnownLocation = locations.some(
    (l) => l.label.toLowerCase() === destination.trim().toLowerCase()
  );

  return (
    <div className="flex flex-col gap-4">
      <input
        list="destinations"
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        placeholder="By og land (f.eks. Oslo, Norge)"
        className="p-3 rounded bg-white/80 text-black"
      />

      <datalist id="destinations">
        {locations.map((loc) => (
          <option key={loc.label} value={loc.label} />
        ))}
      </datalist>

      {!isKnownLocation && destination && (
        <p className="text-sm text-black/80">
          Fant ikke stedet i listen. Du kan fortsatt prøve, eller velg et forslag.
        </p>
      )}
    </div>
  );
}
