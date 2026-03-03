"use client";

import { PianoKeyboard } from "@/components/PianoKeyboard";
import { SynthControls } from "@/components/SynthControls";
import { usePadSynth } from "@/hooks/usePadSynth";

export default function Home() {
  const { noteOn, noteOff, params, setParams, started } = usePadSynth();

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold mb-6">Pad Synth</h1>

      {!started && (
        <p className="text-sm text-muted-foreground mb-4">
          Click a key or press a keyboard key to start audio.
        </p>
      )}

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
        <div className="flex-1">
          <PianoKeyboard onNoteOn={noteOn} onNoteOff={noteOff} />
        </div>
        <SynthControls params={params} onChange={setParams} />
      </div>
    </main>
  );
}
