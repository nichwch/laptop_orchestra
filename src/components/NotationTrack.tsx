"use client";

import { useRef, useEffect, useMemo, useCallback } from "react";
import { Voice, noteToMidi } from "@/lib/songs";
import { noteToKey } from "@/lib/keymap";

const LANE_HEIGHT = 40;

interface NotationTrackProps {
  voice: Voice;
  currentBeatRef: { current: number };
  isPlaying: boolean;
  color?: string;
}

export function NotationTrack({
  voice,
  currentBeatRef,
  isPlaying,
  color = "#4477cc",
}: NotationTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const uniquePitches = useMemo(
    () =>
      [...new Set(voice.notes.map((n) => n.pitch))].sort(
        (a, b) => noteToMidi(a) - noteToMidi(b)
      ),
    [voice.notes]
  );

  const canvasHeight = Math.max(120, uniquePitches.length * LANE_HEIGHT);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const w = rect.width;
    const h = rect.height;
    const currentBeat = currentBeatRef.current;

    const leftMargin = 40;
    const playLineX = leftMargin + (w - leftMargin) * 0.15;
    const beatsAhead = 10;
    const pxPerBeat = (w - playLineX) / beatsAhead;
    const laneCount = uniquePitches.length;
    const laneH = h / laneCount;
    const pad = 2;

    // Draw lanes and labels
    for (let i = 0; i < laneCount; i++) {
      const y = i * laneH;
      const pitchIdx = laneCount - 1 - i; // higher pitches at top

      ctx.fillStyle = i % 2 === 0 ? "#fafafa" : "#f3f3f3";
      ctx.fillRect(leftMargin, y, w - leftMargin, laneH);

      ctx.strokeStyle = "#e8e8e8";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(leftMargin, y + laneH);
      ctx.lineTo(w, y + laneH);
      ctx.stroke();

      // Key label (show keyboard key, fall back to pitch name)
      const pitch = uniquePitches[pitchIdx];
      const keyLabel = noteToKey(pitch) ?? pitch;
      ctx.fillStyle = "#888";
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(keyLabel, leftMargin - 6, y + laneH / 2);
    }

    // Draw notes
    for (const note of voice.notes) {
      const pitchIdx = uniquePitches.indexOf(note.pitch);
      if (pitchIdx === -1) continue;

      const x = playLineX + (note.startBeat - currentBeat) * pxPerBeat;
      const noteW = note.duration * pxPerBeat - 2;
      const y = (laneCount - 1 - pitchIdx) * laneH;

      // Skip if off-screen
      if (x + noteW < leftMargin || x > w) continue;

      const isActive =
        currentBeat >= note.startBeat &&
        currentBeat < note.startBeat + note.duration;

      // Note rectangle
      ctx.fillStyle = isActive ? color : color + "bb";
      ctx.fillRect(x, y + pad, noteW, laneH - pad * 2);

      // Highlight border for active notes
      if (isActive) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y + pad, noteW, laneH - pad * 2);
      }

      // Key label inside note
      const key = noteToKey(note.pitch) ?? note.pitch;
      if (noteW > 20) {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(key, x + 5, y + laneH / 2);
      }
    }

    // Playback line
    ctx.strokeStyle = "#cc2222";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playLineX, 0);
    ctx.lineTo(playLineX, h);
    ctx.stroke();
  }, [voice, uniquePitches, currentBeatRef, color]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      draw();
      return;
    }

    let animId: number;
    const animate = () => {
      draw();
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, draw]);

  // Redraw on resize
  useEffect(() => {
    const el = canvasRef.current?.parentElement;
    if (!el) return;
    const observer = new ResizeObserver(() => draw());
    observer.observe(el);
    return () => observer.disconnect();
  }, [draw]);

  return (
    <div className="border rounded overflow-hidden">
      <div className="px-3 py-1 border-b">
        <span className="text-sm font-medium">{voice.name}</span>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full block"
        style={{ height: canvasHeight }}
      />
    </div>
  );
}
