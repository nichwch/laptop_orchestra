import * as Tone from "tone";

export interface SynthParams {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  oscillator: "sine" | "square" | "sawtooth" | "triangle" | "fatsawtooth";
  detune: number;
  filterFrequency: number;
  filterQ: number;
  reverbMix: number;
}

export const DEFAULT_PARAMS: SynthParams = {
  attack: 0.8,
  decay: 0.3,
  sustain: 0.8,
  release: 2.0,
  oscillator: "fatsawtooth",
  detune: 0,
  filterFrequency: 2000,
  filterQ: 1,
  reverbMix: 0.3,
};

export class PadSynth {
  private synth: Tone.PolySynth | null = null;
  private filter: Tone.Filter | null = null;
  private reverb: Tone.Reverb | null = null;
  private activeNotes = new Set<string>();
  private _started = false;
  private _params: SynthParams;

  constructor(params: SynthParams = DEFAULT_PARAMS) {
    this._params = { ...params };
  }

  get started() {
    return this._started;
  }

  get params() {
    return this._params;
  }

  async ensureAudio() {
    if (Tone.getContext().state !== "running") {
      await Tone.start();
    }
    if (!this.synth) {
      this.reverb = new Tone.Reverb({ decay: 3, wet: this._params.reverbMix }).toDestination();
      this.filter = new Tone.Filter({
        frequency: this._params.filterFrequency,
        type: "lowpass",
        Q: this._params.filterQ,
      }).connect(this.reverb);
      this.synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: this._params.oscillator },
        envelope: {
          attack: this._params.attack,
          decay: this._params.decay,
          sustain: this._params.sustain,
          release: this._params.release,
        },
        detune: this._params.detune,
      }).connect(this.filter);
      this._started = true;
    }
  }

  setParams(params: SynthParams) {
    this._params = { ...params };
    if (!this.synth || !this.filter || !this.reverb) return;

    this.synth.set({
      oscillator: { type: params.oscillator },
      envelope: {
        attack: params.attack,
        decay: params.decay,
        sustain: params.sustain,
        release: params.release,
      },
      detune: params.detune,
    });
    this.filter.frequency.value = params.filterFrequency;
    this.filter.Q.value = params.filterQ;
    this.reverb.wet.value = params.reverbMix;
  }

  async noteOn(note: string) {
    await this.ensureAudio();
    if (this.activeNotes.has(note)) return;
    this.activeNotes.add(note);
    this.synth?.triggerAttack(note, Tone.now());
  }

  noteOff(note: string) {
    if (!this.activeNotes.has(note)) return;
    this.activeNotes.delete(note);
    this.synth?.triggerRelease(note, Tone.now());
  }

  dispose() {
    this.synth?.dispose();
    this.filter?.dispose();
    this.reverb?.dispose();
    this.synth = null;
    this.filter = null;
    this.reverb = null;
    this.activeNotes.clear();
    this._started = false;
  }
}
