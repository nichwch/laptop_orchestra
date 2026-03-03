"use client";

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SynthParams } from "@/audio/PadSynth";

interface SynthControlsProps {
  params: SynthParams;
  onChange: (params: SynthParams) => void;
}

function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between">
        <Label>{label}</Label>
        <span className="text-xs text-muted-foreground tabular-nums">
          {value.toFixed(step < 1 ? 2 : 0)}{unit ?? ""}
        </span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
      />
    </div>
  );
}

const OSCILLATORS = [
  { value: "sine", label: "Sine" },
  { value: "square", label: "Square" },
  { value: "sawtooth", label: "Sawtooth" },
  { value: "triangle", label: "Triangle" },
  { value: "fatsawtooth", label: "Fat Sawtooth" },
] as const;

export function SynthControls({ params, onChange }: SynthControlsProps) {
  const set = <K extends keyof SynthParams>(key: K, value: SynthParams[K]) =>
    onChange({ ...params, [key]: value });

  return (
    <div className="flex flex-col gap-4 w-72">
      <h2 className="font-medium">Synth Parameters</h2>

      {/* Envelope */}
      <fieldset className="border p-3 flex flex-col gap-3">
        <legend className="text-sm px-1">Envelope (ADSR)</legend>
        <ParamSlider label="Attack" value={params.attack} min={0.01} max={4} step={0.01} unit="s" onChange={(v) => set("attack", v)} />
        <ParamSlider label="Decay" value={params.decay} min={0.01} max={4} step={0.01} unit="s" onChange={(v) => set("decay", v)} />
        <ParamSlider label="Sustain" value={params.sustain} min={0} max={1} step={0.01} onChange={(v) => set("sustain", v)} />
        <ParamSlider label="Release" value={params.release} min={0.01} max={8} step={0.01} unit="s" onChange={(v) => set("release", v)} />
      </fieldset>

      {/* Oscillator */}
      <fieldset className="border p-3 flex flex-col gap-3">
        <legend className="text-sm px-1">Oscillator</legend>
        <div className="flex flex-col gap-1">
          <Label>Waveform</Label>
          <Select value={params.oscillator} onValueChange={(v) => set("oscillator", v as SynthParams["oscillator"])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OSCILLATORS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ParamSlider label="Detune" value={params.detune} min={-100} max={100} step={1} unit=" cents" onChange={(v) => set("detune", v)} />
      </fieldset>

      {/* Filter */}
      <fieldset className="border p-3 flex flex-col gap-3">
        <legend className="text-sm px-1">Filter</legend>
        <ParamSlider label="Cutoff" value={params.filterFrequency} min={100} max={10000} step={10} unit=" Hz" onChange={(v) => set("filterFrequency", v)} />
        <ParamSlider label="Resonance (Q)" value={params.filterQ} min={0.1} max={20} step={0.1} onChange={(v) => set("filterQ", v)} />
      </fieldset>

      {/* Reverb */}
      <fieldset className="border p-3 flex flex-col gap-3">
        <legend className="text-sm px-1">Reverb</legend>
        <ParamSlider label="Mix" value={params.reverbMix} min={0} max={1} step={0.01} onChange={(v) => set("reverbMix", v)} />
      </fieldset>
    </div>
  );
}
