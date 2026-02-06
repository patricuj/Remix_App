export function generateFakeTrip(input: { destination: string; days: number }) {
  return Array.from({ length: input.days }, (_, i) => ({
    day: i + 1,
    title: `Dag ${i + 1} i ${input.destination}`,
    description: `Utforsk ${input.destination} dag ${i + 1}.`,
  }));
}
