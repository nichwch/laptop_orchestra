export type Note = {
  pitch: string;
  startBeat: number;
  duration: number;
};

export type Voice = {
  name: string;
  notes: Note[];
};

export type Song = {
  title: string;
  bpm: number;
  voices: Voice[];
};

const NOTE_MAP: Record<string, number> = {
  C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11,
};

export function noteToMidi(note: string): number {
  const match = note.match(/^([A-G])(#|b)?(\d+)$/);
  if (!match) return 60;
  const [, letter, accidental, octave] = match;
  let midi = (parseInt(octave) + 1) * 12 + NOTE_MAP[letter];
  if (accidental === "#") midi++;
  if (accidental === "b") midi--;
  return midi;
}

export const MARY_HAD_A_LITTLE_LAMB: Song = {
  title: "Mary Had a Little Lamb",
  bpm: 120,
  voices: [
    {
      name: "Melody",
      notes: [
        // Phrase 1: E D C D
        { pitch: "E3", startBeat: 0, duration: 1 },
        { pitch: "D3", startBeat: 1, duration: 1 },
        { pitch: "C3", startBeat: 2, duration: 1 },
        { pitch: "D3", startBeat: 3, duration: 1 },
        // E E E —
        { pitch: "E3", startBeat: 4, duration: 1 },
        { pitch: "E3", startBeat: 5, duration: 1 },
        { pitch: "E3", startBeat: 6, duration: 2 },
        // Phrase 2: D D D —
        { pitch: "D3", startBeat: 8, duration: 1 },
        { pitch: "D3", startBeat: 9, duration: 1 },
        { pitch: "D3", startBeat: 10, duration: 2 },
        // Phrase 3: E G G —
        { pitch: "E3", startBeat: 12, duration: 1 },
        { pitch: "G3", startBeat: 13, duration: 1 },
        { pitch: "G3", startBeat: 14, duration: 2 },
        // Phrase 4: E D C D
        { pitch: "E3", startBeat: 16, duration: 1 },
        { pitch: "D3", startBeat: 17, duration: 1 },
        { pitch: "C3", startBeat: 18, duration: 1 },
        { pitch: "D3", startBeat: 19, duration: 1 },
        // E E E E
        { pitch: "E3", startBeat: 20, duration: 1 },
        { pitch: "E3", startBeat: 21, duration: 1 },
        { pitch: "E3", startBeat: 22, duration: 1 },
        { pitch: "E3", startBeat: 23, duration: 1 },
        // Phrase 5: D D E D | C — — —
        { pitch: "D3", startBeat: 24, duration: 1 },
        { pitch: "D3", startBeat: 25, duration: 1 },
        { pitch: "E3", startBeat: 26, duration: 1 },
        { pitch: "D3", startBeat: 27, duration: 1 },
        { pitch: "C3", startBeat: 28, duration: 4 },
      ],
    },
    {
      name: "Bass",
      notes: [
        { pitch: "C4", startBeat: 0, duration: 4 },
        { pitch: "C4", startBeat: 4, duration: 4 },
        { pitch: "G3", startBeat: 8, duration: 4 },
        { pitch: "C4", startBeat: 12, duration: 4 },
        { pitch: "C4", startBeat: 16, duration: 4 },
        { pitch: "C4", startBeat: 20, duration: 2 },
        { pitch: "G3", startBeat: 22, duration: 2 },
        { pitch: "G3", startBeat: 24, duration: 4 },
        { pitch: "C4", startBeat: 28, duration: 4 },
      ],
    },
  ],
};
