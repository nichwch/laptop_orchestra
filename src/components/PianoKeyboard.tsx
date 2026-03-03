"use client";

import { useEffect, useState, useCallback } from "react";
import { KEY_MAP } from "@/lib/keymap";

const NOTES = [
  "C3", "C#3", "D3", "D#3", "E3", "F3", "F#3", "G3", "G#3", "A3", "A#3", "B3",
  "C4", "C#4", "D4", "D#4", "E4", "F4", "F#4", "G4", "G#4", "A4", "A#4", "B4",
];

function isBlack(note: string) {
  return note.includes("#");
}

interface PianoKeyboardProps {
  onNoteOn: (note: string) => void;
  onNoteOff: (note: string) => void;
}

export function PianoKeyboard({ onNoteOn, onNoteOff }: PianoKeyboardProps) {
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set());

  const press = useCallback(
    (note: string) => {
      setActiveNotes((prev) => {
        if (prev.has(note)) return prev;
        const next = new Set(prev);
        next.add(note);
        return next;
      });
      onNoteOn(note);
    },
    [onNoteOn]
  );

  const release = useCallback(
    (note: string) => {
      setActiveNotes((prev) => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
      onNoteOff(note);
    },
    [onNoteOff]
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const note = KEY_MAP[e.key.toLowerCase()];
      if (note) press(note);
    };
    const up = (e: KeyboardEvent) => {
      const note = KEY_MAP[e.key.toLowerCase()];
      if (note) release(note);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [press, release]);

  // Find the keyboard shortcut for a note, if any
  const keyLabel = (note: string) => {
    const entry = Object.entries(KEY_MAP).find(([, n]) => n === note);
    return entry ? entry[0].toUpperCase() : "";
  };

  const whiteNotes = NOTES.filter((n) => !isBlack(n));
  const whiteWidth = 48;
  const whiteHeight = 160;
  const blackWidth = 30;
  const blackHeight = 100;

  // Map each white note to its x position
  const whitePositions: Record<string, number> = {};
  whiteNotes.forEach((note, i) => {
    whitePositions[note] = i * whiteWidth;
  });

  // For each black note, figure out position between its neighbors
  function blackX(note: string): number {
    const idx = NOTES.indexOf(note);
    const prevWhite = NOTES[idx - 1];
    const px = whitePositions[prevWhite] ?? 0;
    return px + whiteWidth - blackWidth / 2;
  }

  const totalWidth = whiteNotes.length * whiteWidth;

  return (
    <div>
      <div
        style={{ position: "relative", width: totalWidth, height: whiteHeight, userSelect: "none" }}
      >
        {/* White keys */}
        {whiteNotes.map((note) => {
          const x = whitePositions[note];
          const active = activeNotes.has(note);
          return (
            <div
              key={note}
              onMouseDown={() => press(note)}
              onMouseUp={() => release(note)}
              onMouseLeave={() => { if (activeNotes.has(note)) release(note); }}
              style={{
                position: "absolute",
                left: x,
                top: 0,
                width: whiteWidth - 2,
                height: whiteHeight,
                border: "1px solid #000",
                background: active ? "#ccc" : "#fff",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
                paddingBottom: 6,
                fontSize: 10,
                color: "#666",
              }}
            >
              <span>{keyLabel(note)}</span>
              <span style={{ fontSize: 9, color: "#999" }}>{note}</span>
            </div>
          );
        })}
        {/* Black keys */}
        {NOTES.filter(isBlack).map((note) => {
          const x = blackX(note);
          const active = activeNotes.has(note);
          return (
            <div
              key={note}
              onMouseDown={() => press(note)}
              onMouseUp={() => release(note)}
              onMouseLeave={() => { if (activeNotes.has(note)) release(note); }}
              style={{
                position: "absolute",
                left: x,
                top: 0,
                width: blackWidth,
                height: blackHeight,
                background: active ? "#555" : "#000",
                border: "1px solid #000",
                cursor: "pointer",
                zIndex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
                paddingBottom: 4,
                fontSize: 9,
                color: "#aaa",
              }}
            >
              <span>{keyLabel(note)}</span>
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: 12, color: "#888", marginTop: 8 }}>
        Play with your keyboard: A-J (white keys, lower octave), K-; (upper octave). W,E,T,Y,U,O,P for sharps.
      </p>
    </div>
  );
}
