import React, { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { Play, PenTool, RotateCcw, CheckCircle2 } from 'lucide-react';
import { VocabItem } from '../types';

interface HanziPadProps {
  vocabList: VocabItem[];
  labels: Record<string, string>;
}

export const HanziPad: React.FC<HanziPadProps> = ({ vocabList, labels }) => {
  const characters = Array.from(
    new Set(
      vocabList
        .filter((v) => v.enableWriting)
        .flatMap((v) => Array.from(v.target))
        .filter((ch) => /[\u4e00-\u9fa5]/.test(ch))
    )
  );

  const [selectedChar, setSelectedChar] = useState<string>(characters[0] || '你');
  const [completed, setCompleted] = useState(false);
  const targetRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  useEffect(() => {
    if (characters.length > 0 && !characters.includes(selectedChar)) {
      setSelectedChar(characters[0]);
    }
  }, [vocabList]);

  useEffect(() => {
    if (!targetRef.current || !selectedChar) return;
    targetRef.current.innerHTML = '';
    setCompleted(false);

    const writer = HanziWriter.create(targetRef.current, selectedChar, {
      width: 240,
      height: 240,
      padding: 12,
      showOutline: true,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 250,
      strokeColor: '#1C1B19',
      radicalColor: '#B83B33',
      outlineColor: '#E6E2DA',
      drawingColor: '#B83B33',
      drawingWidth: 5,
      showHintAfterMisses: 2,
    });

    writerRef.current = writer;
    writer.quiz({
      onComplete: () => {
        setCompleted(true);
      },
    });
  }, [selectedChar]);

  const handleAnimate = () => {
    if (!writerRef.current) return;
    setCompleted(false);
    writerRef.current.animateCharacter({
      onComplete: () => {
        writerRef.current?.quiz({
          onComplete: () => setCompleted(true),
        });
      },
    });
  };

  const handleResetQuiz = () => {
    if (!writerRef.current) return;
    setCompleted(false);
    writerRef.current.quiz({
      onComplete: () => setCompleted(true),
    });
  };

  if (characters.length === 0) return null;

  return (
    <div className="bg-white border border-[#E6E2DA] rounded-lg p-6 space-y-5">
      <div>
        <p className="text-xs font-medium text-[#6E6A63] mb-2.5">
          {labels.hanziSelectChar}
        </p>
        <div className="flex flex-wrap gap-2">
          {characters.map((char) => {
            const active = char === selectedChar;
            return (
              <button
                key={char}
                type="button"
                onClick={() => setSelectedChar(char)}
                className={`btn-tactile w-11 h-11 rounded-md font-hanzi text-xl font-semibold flex items-center justify-center ${
                  active
                    ? 'bg-[#B83B33] text-white border-[#B83B33]'
                    : 'bg-[#F8F7F4] text-[#1C1B19]'
                }`}
              >
                {char}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative w-[242px] h-[242px] border border-[#DCD7CD] rounded-md bg-[#F8F7F4] flex items-center justify-center overflow-hidden">
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 240 240"
          >
            <line
              x1="0"
              y1="0"
              x2="240"
              y2="240"
              stroke="#E6E2DA"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <line
              x1="240"
              y1="0"
              x2="0"
              y2="240"
              stroke="#E6E2DA"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <line
              x1="120"
              y1="0"
              x2="120"
              y2="240"
              stroke="#E6E2DA"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="120"
              x2="240"
              y2="120"
              stroke="#E6E2DA"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          </svg>
          <div ref={targetRef} className="relative z-10 cursor-crosshair" />
        </div>

        {completed ? (
          <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#2A6F5E]">
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
            <span>{labels.hanziSuccess}</span>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#6E6A63] text-center">
            {labels.hanziHint}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={handleAnimate}
          className="btn-tactile bg-[#F8F7F4] py-2 px-3 rounded-md text-xs font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
          <span>{labels.hanziAnimate}</span>
        </button>

        <button
          type="button"
          onClick={handleResetQuiz}
          className="btn-tactile bg-[#F8F7F4] py-2 px-3 rounded-md text-xs font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
        >
          {completed ? (
            <RotateCcw className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
          ) : (
            <PenTool className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
          )}
          <span>{labels.hanziReset}</span>
        </button>
      </div>
    </div>
  );
};
