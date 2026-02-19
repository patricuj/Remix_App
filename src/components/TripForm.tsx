import { useMemo, useState } from "react";
import locations from "../data/locations.json";

import {
  searchPlaceTitle,
  getSections,
  getSectionHtml,
  extractListItemsFromHtml,
  findSectionIndex,
} from "../services/wikivoyage";

type Location = {
  label: string;
  city: string;
  country: string;
};

type TripDay = {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
};

export default function TripForm() {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(3);

  const [error, setError] = useState<string | null>(null);

  // AI-plan (B-format)
  const [plan, setPlan] = useState<TripDay[] | null>(null);

  // loading når jeg henter wikivoyage + ai
  const [loading, setLoading] = useState(false);

  const normalized = destination.trim().toLowerCase();

  const match = useMemo(() => {
    const list = locations as Location[];
    if (!normalized) return null;
    return list.find((l) => l.label.toLowerCase() === normalized) ?? null;
  }, [normalized]);

  const isKnown = Boolean(match);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!destination.trim()) {
      setError("Skriv inn et sted først.");
      setPlan(null);
      return;
    }

    if (!isKnown) {
      setError("🌌💥🤖 Error, unknown place not from this universe detected 🤖💥🌌");
      setPlan(null);
      return;
    }

    if (days < 1 || Number.isNaN(days)) {
      setError("Antall dager må være 1 eller mer.");
      setPlan(null);
      return;
    }

    setError(null);
    setLoading(true);
    setPlan(null);

    try {
      // Henter See/Do/Eat/Sleep fra Wikivoyage
      const title = await searchPlaceTitle(match!.city);
      if (!title) {
        setError("Fant ingen Wikivoyage-side for dette stedet.");
        return;
      }

      const sections = await getSections(title);
      const seeIdx = findSectionIndex(sections, ["See"]);
      const doIdx = findSectionIndex(sections, ["Do"]);
      const eatIdx = findSectionIndex(sections, ["Eat"]);
      const sleepIdx = findSectionIndex(sections, ["Sleep"]);

      const [seeHtml, doHtml, eatHtml, sleepHtml] = await Promise.all([
        seeIdx ? getSectionHtml(title, seeIdx) : Promise.resolve(""),
        doIdx ? getSectionHtml(title, doIdx) : Promise.resolve(""),
        eatIdx ? getSectionHtml(title, eatIdx) : Promise.resolve(""),
        sleepIdx ? getSectionHtml(title, sleepIdx) : Promise.resolve(""),
      ]);

      const see = extractListItemsFromHtml(seeHtml);
      const todo = extractListItemsFromHtml(doHtml);
      const eat = extractListItemsFromHtml(eatHtml);
      const sleep = extractListItemsFromHtml(sleepHtml);

      // Sender til backend som kaller Gemini
      const resp = await fetch("http://localhost:5050/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: match!.city,
          country: match!.country,
          days,
          sections: {
            see,
            do: todo,
            eat,
            sleep,
          },
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        throw new Error(data?.error ?? "AI request failed");
      }

      if (!data?.plan || !Array.isArray(data.plan)) {
        throw new Error("Invalid AI response (missing plan)");
      }

      setPlan(data.plan as TripDay[]);
    } catch (err) {
      setError("AI klarte ikke lage plan akkurat nå.");
      setPlan(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Destinasjon */}
        <div>
          <input
            list="destinations"
            placeholder="By og land (f.eks. Oslo, Norge)"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              setError(null);
            }}
            className="w-full h-14 px-4 rounded-xl bg-white/80 text-black placeholder-gray-600 text-xl shadow-lg outline-none focus:ring-2 focus:ring-blue-500"
          />

          <datalist id="destinations">
            {(locations as Location[]).map((loc) => (
              <option key={loc.label} value={loc.label} />
            ))}
          </datalist>

          {/* Status under input */}
          {destination.trim().length > 0 && (
            <p
              className={`mt-2 text-sm font-medium ${
                isKnown ? "text-green-300" : "text-red-300"
              }`}
            >
              {isKnown ? `` : "🌍This place does not exist on earth🌏"}
            </p>
          )}
        </div>

        {/* Antall dager */}
        <input
          type="number"
          min={1}
          value={days}
          onChange={(e) => {
            setDays(Number(e.target.value));
            setError(null);
          }}
          className="w-full h-14 px-4 rounded-xl bg-white/80 text-black text-xl shadow-lg outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Antall dager"
        />

        {/* Knapp */}
        <button
          type="submit"
          disabled={loading}
          className="mt-2 h-14 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xl font-semibold shadow-lg transition"
        >
          {loading ? "Henter..." : "Lag reiseplan"}
        </button>

        {/* Feilmelding */}
        {error && (
          <p className="mt-1 text-sm text-red-200 font-medium text-center">
            ❌ {error}
          </p>
        )}

        {/* Loader */}
        {loading && (
          <p className="text-sm text-white/80 font-medium text-center">
            Henter forslag fra Wikivoyage + lager AI-plan…
          </p>
        )}
      </form>

      {/* Resultat */}
      {plan && match && (
        <div className="rounded-2xl bg-black/30 border border-white/15 p-4">
          <h2 className="text-xl font-semibold mb-3 text-white">
            Reiseplan for {match.label} ({days} dager)
          </h2>

          <div className="flex flex-col gap-4">
            {plan.map((d) => (
              <div key={d.day} className="rounded-xl bg-white/10 p-4">
                <div className="font-bold text-lg text-white mb-2">
                  Dag {d.day}: {d.title}
                </div>

                <div className="space-y-2 text-white/90">
                  <div>
                    <span className="font-semibold">🌅 Morgen:</span> {d.morning}
                  </div>
                  <div>
                    <span className="font-semibold">🌇 Ettermiddag:</span>{" "}
                    {d.afternoon}
                  </div>
                  <div>
                    <span className="font-semibold">🌙 Kveld:</span> {d.evening}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
