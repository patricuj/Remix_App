const API = "https://en.wikivoyage.org/w/api.php";

type OpenSearchResponse = [string, string[], string[], string[]];

export type WikiSection = {
  index: string; // MediaWiki sender index som string
  line: string;  // overskriften som vises
  level: string;
};

function apiUrl(params: Record<string, string>) {
  const url = new URL(API);
  url.search = new URLSearchParams({
    format: "json",
    origin: "*", // CORS fra frontend
    ...params,
  }).toString();
  return url.toString();
}

export async function searchPlaceTitle(query: string) {
  const res = await fetch(
    apiUrl({
      action: "opensearch",
      search: query,
      limit: "1",
      namespace: "0",
    })
  );
  if (!res.ok) throw new Error(`OpenSearch failed: ${res.status}`);
  const data = (await res.json()) as OpenSearchResponse;
  return data[1]?.[0] ?? null;
}

export async function getSections(title: string): Promise<WikiSection[]> {
  const res = await fetch(
    apiUrl({
      action: "parse",
      page: title,
      prop: "sections",
      redirects: "1",
    })
  );
  if (!res.ok) throw new Error(`Sections failed: ${res.status}`);
  const json = await res.json();
  return (json?.parse?.sections ?? []) as WikiSection[];
}

export async function getSectionHtml(title: string, sectionIndex: string) {
  const res = await fetch(
    apiUrl({
      action: "parse",
      page: title,
      prop: "text",
      section: sectionIndex,
      redirects: "1",
    })
  );
  if (!res.ok) throw new Error(`Section HTML failed: ${res.status}`);
  const json = await res.json();
  // parse.text["*"] inneholder HTML-string
  return (json?.parse?.text?.["*"] as string) ?? "";
}

// Plukker ut "bullet points" fra HTML (enkelt MVP)
export function extractListItemsFromHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");


  const listingNames = Array.from(doc.querySelectorAll(".listing-name"))
    .map((el) => el.textContent?.trim() ?? "")
    .filter(Boolean);

  const listingContents = Array.from(doc.querySelectorAll(".listing-content"))
    .map((el) => el.textContent?.trim() ?? "")
    .filter((t) => t.length > 20);

  const combined: string[] = [];
  const n = Math.max(listingNames.length, listingContents.length);

  for (let i = 0; i < n; i++) {
    const name = listingNames[i];
    const desc = listingContents[i];
    const text = [name, desc].filter(Boolean).join(" ");
    if (text) combined.push(text);
  }

  if (combined.length > 0) return combined.slice(0, 20);

  const raw = Array.from(doc.querySelectorAll("li"))
    .map((li) => li.textContent?.trim() ?? "")
    .filter((t) => t.length >= 30)
    .filter((t) => !t.includes(".mw-parser-output"))
    .filter((t) => !t.includes("{") && !t.includes("}"))
    .filter((t) => !t.includes("display:none"))
    .slice(0, 20);

  return raw;
}


// Finn indeks for typiske overskrifter (Wikivoyage er engelsk: See/Do/Eat/Sleep)
export function findSectionIndex(sections: WikiSection[], wanted: string[]) {
  const lowerWanted = wanted.map((w) => w.toLowerCase());
  const hit = sections.find((s) => lowerWanted.includes(s.line.toLowerCase()));
  return hit?.index ?? null;
}
