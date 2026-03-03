"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { NotationTrack } from "@/components/NotationTrack";
import { MARY_HAD_A_LITTLE_LAMB } from "@/lib/songs";

const VOICE_COLORS = ["#4477cc", "#cc7744", "#44aa66", "#aa44cc"];
const LEAD_IN_BEATS = 4;

export default function NotationPage() {
  const song = MARY_HAD_A_LITTLE_LAMB;
  const currentBeatRef = useRef(-LEAD_IN_BEATS);
  const startTimeRef = useRef(0);
  const startBeatRef = useRef(-LEAD_IN_BEATS);
  const [isPlaying, setIsPlaying] = useState(false);

  const songEndBeat = useMemo(
    () =>
      Math.max(
        ...song.voices.flatMap((v) =>
          v.notes.map((n) => n.startBeat + n.duration)
        )
      ),
    [song]
  );

  // Animation loop — advances currentBeatRef based on elapsed time
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    const animate = () => {
      const elapsed = (performance.now() - startTimeRef.current) / 1000;
      const beat = startBeatRef.current + elapsed * (song.bpm / 60);
      currentBeatRef.current = beat;

      if (beat > songEndBeat + 4) {
        setIsPlaying(false);
        return;
      }

      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, song.bpm, songEndBeat]);

  const play = useCallback(() => {
    startBeatRef.current = currentBeatRef.current;
    startTimeRef.current = performance.now();
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const restart = useCallback(() => {
    currentBeatRef.current = -LEAD_IN_BEATS;
    startBeatRef.current = -LEAD_IN_BEATS;
    startTimeRef.current = performance.now();
    setIsPlaying(true);
  }, []);

  // Space bar to toggle play/pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (isPlaying) pause();
        else play();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, play, pause]);

  return (
    <main className="p-8 max-w-6xl mx-auto">
      <h1 className="text-xl font-bold mb-1">{song.title}</h1>
      <p className="text-sm text-muted-foreground mb-4">
        {song.bpm} BPM &middot; {song.voices.length} voices &middot; Space to
        play/pause
      </p>

      <div className="flex gap-2 mb-6">
        {!isPlaying ? (
          <button onClick={play} className="px-3 py-1 border rounded text-sm">
            Play
          </button>
        ) : (
          <button onClick={pause} className="px-3 py-1 border rounded text-sm">
            Pause
          </button>
        )}
        <button onClick={restart} className="px-3 py-1 border rounded text-sm">
          Restart
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {song.voices.map((voice, i) => (
          <NotationTrack
            key={voice.name}
            voice={voice}
            currentBeatRef={currentBeatRef}
            isPlaying={isPlaying}
            color={VOICE_COLORS[i % VOICE_COLORS.length]}
          />
        ))}
      </div>
    </main>
  );
}
