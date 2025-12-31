"use client";

import { useEffect, useRef, useState } from "react";
import { Synth, getFrequency } from "../scripts/keyboard";
import { generateNoteMap, NoteData } from "../scripts/xenharmony";

export default function Piano() {
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [chorderOn, setChorderOn] = useState<boolean>(false);
  const [keyMap, setKeyMap] = useState<Record<string, NoteData>>(
    generateNoteMap(12)
  );

  const synthRef = useRef<Synth>(null);
  const chorderRef = useRef<boolean>(chorderOn);
  const keyMapRef = useRef<Record<string, NoteData>>(keyMap);

  useEffect(() => {
    chorderRef.current = chorderOn;
  }, [chorderOn]);

  useEffect(() => {
    keyMapRef.current = keyMap;
  }, [keyMap]);

  useEffect(() => {
    synthRef.current = new Synth();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) {
        return;
      }

      const noteData = keyMapRef.current[e.code];
      console.log(e.code);
      if (e.code == "Digit2") {
        return;
      } else if (e.code == "Digit3") {
        console.log(generateNoteMap(19));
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
      const noteData = keyMapRef.current[e.code];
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
      <h1 className="text02xl font-bold mb-2">
        Equal Divisions of the Octave Keyboard
      </h1>
      <p className="text-gray-600">Press Z, X, C, ... on your keyboard</p>
      <input
        className="bg-white text-black mt-2"
        type="number"
        onChange={(e) => setKeyMap(generateNoteMap(parseInt(e.target.value)))}
      />
      <div className="flex justify-center mt-5 mb-2 gap-2.5">
        <button
          className={`py-2 px-2.5 rounded-b-[5px] ${
            chorderOn
              ? "bg-blue-500 text-white"
              : "bg-white text-black hover:bg-blue-200"
          }`}
          onClick={() => setChorderOn((prev) => !prev)}
        >
          <span className="text-md leading-tight">
            Chorder <br />
            <span className="text-xs opacity-60">(1)</span>
          </span>
        </button>
        <button
          className={`py-2 px-2.5 rounded-b-[5px] bg-white text-black hover:bg-blue-200`}
          onClick={() => {

            if (!synthRef.current) {
              return;
            }

            const playingNotes = Array.from(
              synthRef.current?.activeVoices.keys()
            );
            playingNotes.forEach((key) => synthRef.current?.noteOff(key));
            setActiveKeys([]);
          }}
        >
          <span className="text-md leading-tight">
            Clear Notes <br />
            <span className="text-xs opacity-60">(2)</span>
          </span>
        </button>
      </div>
      <div className="flex flex-wrap justify-center">
        {Object.entries(keyMap).map(([code, { label }]) => {
          const isActive = activeKeys.some((key) => key.startsWith(code));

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
