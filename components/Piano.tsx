"use client";

import { useEffect, useRef, useState } from "react";
import { Synth, getFrequency } from "../scripts/keyboard";

const getFrequency19 = (index: number, root: number = 440) =>
  getFrequency(index, 19, root);

type NoteData = { freq: number; label: string };

const KEY_MAP_19: Record<string, NoteData> = {
  // === C Natural Group (3 Steps to D) ===
  KeyZ: { freq: getFrequency19(0), label: "C4" }, // Natural
  KeyS: { freq: getFrequency19(1), label: "C#4" }, // Sharp
  KeyW: { freq: getFrequency19(2), label: "Db4" }, // Flat (Higher than Sharp)

  // === D Natural Group (3 Steps to E) ===
  KeyX: { freq: getFrequency19(3), label: "D4" },
  KeyD: { freq: getFrequency19(4), label: "D#4" },
  KeyE: { freq: getFrequency19(5), label: "Eb4" },

  // === E Natural Group (2 Steps to F) ===
  // E -> F is a semitone, so it only has one intermediate note (E# aka Fb)
  KeyC: { freq: getFrequency19(6), label: "E4" },
  KeyF: { freq: getFrequency19(7), label: "E#4" }, // Only 2 keys in this column

  // === F Natural Group (3 Steps to G) ===
  KeyV: { freq: getFrequency19(8), label: "F4" },
  KeyG: { freq: getFrequency19(9), label: "F#4" },
  KeyT: { freq: getFrequency19(10), label: "Gb4" },

  // === G Natural Group (3 Steps to A) ===
  KeyB: { freq: getFrequency19(11), label: "G4" },
  KeyH: { freq: getFrequency19(12), label: "G#4" },
  KeyY: { freq: getFrequency19(13), label: "Ab4" },

  // === A Natural Group (3 Steps to B) ===
  KeyN: { freq: getFrequency19(14), label: "A4" }, // 440 Hz
  KeyJ: { freq: getFrequency19(15), label: "A#4" },
  KeyU: { freq: getFrequency19(16), label: "Bb4" },

  // === B Natural Group (2 Steps to C) ===
  // B -> C is a semitone, so only one intermediate note (B# aka Cb)
  KeyM: { freq: getFrequency19(17), label: "B4" },
  KeyK: { freq: getFrequency19(18), label: "B#4" }, // Only 2 keys in this column

  // === High C (Start of Next Octave) ===
  Comma: { freq: getFrequency19(19), label: "C5" },
  KeyL: { freq: getFrequency19(20), label: "C#5" },
  KeyO: { freq: getFrequency19(21), label: "Db5" },

  // === High D ===
  Period: { freq: getFrequency19(22), label: "D5" },
  Semicolon: { freq: getFrequency19(23), label: "D#5" },
  KeyP: { freq: getFrequency19(24), label: "Ezb5" },

  Slash: { freq: getFrequency19(25), label: "E5" },
  Quote: { freq: getFrequency19(26), label: "E#5" },
};

export default function Piano() {
  const synthRef = useRef<Synth>(null);
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [chorderOn, setChorderOn] = useState<boolean>(false);
  const chorderRef = useRef<boolean>(chorderOn);

  useEffect(() => {
    chorderRef.current = chorderOn;
  }, [chorderOn]);

  useEffect(() => {
    synthRef.current = new Synth();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) {
        return;
      }

      const noteData = KEY_MAP_19[e.code];
      console.log(e.code)
      if (e.code == "Digit1") {
        setChorderOn((prev) => !prev);
        console.log("Chorder", chorderOn);
        return;
      } else if (e.code == "Digit2") {
        if (!synthRef.current) {
          return;
        }

        const playingNotes = Array.from(synthRef.current?.activeVoices.keys());
        playingNotes.forEach((key) => synthRef.current?.noteOff(key));
        setActiveKeys([]);
        return;
      }

      if (!noteData || !synthRef.current) {
        return;
      }

      const playFreq = noteData.freq * (e.shiftKey ? 0.5 : 1);
      const noteCode = e.code + e.shiftKey;
      const isChorderMode = chorderRef.current;
      const isAlreadyPlaying = synthRef.current.activeVoices.has(noteCode);

      if (isChorderMode && isAlreadyPlaying) {
        synthRef.current.noteOff(noteCode);
        setActiveKeys((prev) => prev.filter((key) => key !== noteCode));
      } else if ((isChorderMode && !isAlreadyPlaying) || !isChorderMode) {
        synthRef.current.noteOn(noteCode, playFreq);
        setActiveKeys((prev) => [...prev, noteCode]);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const noteData = KEY_MAP_19[e.code];
      if (!noteData || !synthRef.current) {
        return;
      }

      const isChorderMode = chorderRef.current;
      const noteCode = e.code + e.shiftKey;
      
      if (!isChorderMode) {
        synthRef.current?.noteOff(noteCode);
        setActiveKeys((prev) => prev.filter((key) => key !== noteCode));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  return (
    <div className="p-12 text-center">
      <h1 className="text02xl font-bold mb-2">19EDO Keyboard</h1>
      <p className="text-gray-600">Press Z, X, C, ... on your keyboard</p>
      <div className="flex justify-center mt-5 mb-2 gap-2.5">
        <div
          className={`py-2 px-2.5 rounded-b-[5px] ${
            chorderOn ? "bg-blue-500 text-white" : "bg-white text-black"
          }`}
        >
          <span className="text-md leading-tight">
            Chorder <br />
            <span className="text-xs opacity-60">(1)</span>
          </span>
        </div>
        <div className={`py-2 px-2.5 rounded-b-[5px] bg-white text-black`}>
          <span className="text-md leading-tight">
            Clear Notes <br />
            <span className="text-xs opacity-60">(2)</span>
          </span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center">
        {Object.entries(KEY_MAP_19).map(([code, { label }]) => {
          const isActive = activeKeys.some(key => key.startsWith(code));

          return (
            <div
              key={code}
              className={`
                            w-[60px] h-[200px]
                            border border-black rounded-b-[5px]
                            flex items-end justify-center pd-2.5
                            
                            shadow-md transition-colors duration-100
                            select-none cursor-pointer
                            
                            ${
                              isActive
                                ? "bg-blue-500 text-white"
                                : "bg-white text-black"
                            }`}
            >
              <span className="text-sm leading-tight">
                {label} <br />
                <span className="text-xs opacity-60">
                  ({code.replace("Key", "")})
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
