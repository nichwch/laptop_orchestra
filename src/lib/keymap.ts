// Computer keyboard -> note mapping (shared between keyboard and notation)
export const KEY_MAP: Record<string, string> = {
  a: "C3", w: "C#3", s: "D3", e: "D#3", d: "E3", f: "F3",
  t: "F#3", g: "G3", y: "G#3", h: "A3", u: "A#3", j: "B3",
  k: "C4", o: "C#4", l: "D4", p: "D#4", ";": "E4", "'": "F4",
};

// Reverse map: note -> keyboard key
const reverseMap: Record<string, string> = {};
for (const [key, note] of Object.entries(KEY_MAP)) {
  reverseMap[note] = key.toUpperCase();
}

export function noteToKey(note: string): string | null {
  return reverseMap[note] ?? null;
}
