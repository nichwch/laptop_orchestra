"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { PadSynth, DEFAULT_PARAMS } from "@/audio/PadSynth";
import type { SynthParams } from "@/audio/PadSynth";

export type { SynthParams };
export { DEFAULT_PARAMS };

export function usePadSynth() {
  const synthRef = useRef<PadSynth | null>(null);
  const [params, setParams] = useState<SynthParams>(DEFAULT_PARAMS);
  const [started, setStarted] = useState(false);

  // Lazy init
  const getSynth = useCallback(() => {
    if (!synthRef.current) {
      synthRef.current = new PadSynth(params);
    }
    return synthRef.current;
  }, [params]);

  // Sync params to engine
  useEffect(() => {
    synthRef.current?.setParams(params);
  }, [params]);

  const noteOn = useCallback(
    async (note: string) => {
      const synth = getSynth();
      await synth.noteOn(note);
      if (!started) setStarted(true);
    },
    [getSynth, started]
  );

  const noteOff = useCallback((note: string) => {
    synthRef.current?.noteOff(note);
  }, []);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
    };
  }, []);

  return { noteOn, noteOff, params, setParams, started };
}
