import React, { useState, useEffect } from 'react';
import { Volume2, RotateCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { VocabItem, CourseId } from '../types';
import { playPronunciation } from '../utils/audio';

interface FlashcardProps {
  vocabList: VocabItem[];
  courseId: CourseId;
  speechLang: string;
  labels: Record<string, string>;
}

export const Flashcard: React.FC<FlashcardProps> = ({
  vocabList,
  courseId,
  speechLang,
  labels,
}) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [vocabList]);

  const current = vocabList[index];
  if (!current) return null;

  const handlePlay = (e: React.MouseEvent, rate = 1.0) => {
    e.stopPropagation();
    playPronunciation({
      audioUrl: current.audioUrl,
      fallbackText: current.target,
      lang: speechLang,
      rate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
    });
  };

  const handlePrev = () => {
    setFlipped(false);
    setIndex((prev) => (prev > 0 ? prev - 1 : vocabList.length - 1));
  };

  const handleNext = () => {
    setFlipped(false);
    setIndex((prev) => (prev < vocabList.length - 1 ? prev + 1 : 0));
  };

  const isChineseTarget = courseId === 'zh-for-vi';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6E6A63]">
        <span>
          {labels.cardCounter} {index + 1} / {vocabList.length}
        </span>
        <span className="flex items-center gap-1">
          <RotateCw className="w-3.5 h-3.5" strokeWidth={1.5} />
          {labels.tapToFlip}
        </span>
      </div>

      <div
        onClick={() => setFlipped(!flipped)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setFlipped(!flipped);
        }}
        className="bg-white border border-[#E6E2DA] rounded-lg p-6 min-h-[260px] flex flex-col justify-between cursor-pointer select-none transition-colors hover:border-[#DCD7CD]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-[#6E6A63] font-medium">
            {flipped ? 'Nghĩa & Ví dụ / 释义' : 'Từ vựng / 词汇'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => handlePlay(e, 1.0)}
              className={`btn-tactile px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 ${
                isPlaying
                  ? 'bg-[#B83B33] text-white border-[#B83B33]'
                  : 'bg-[#F8F7F4] text-[#1C1B19]'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{labels.listenNormal}</span>
            </button>

            <button
              type="button"
              onClick={(e) => handlePlay(e, 0.75)}
              className="btn-tactile bg-[#F8F7F4] text-[#1C1B19] px-2.5 py-1.5 rounded-md text-xs font-medium"
            >
              0.75x
            </button>
          </div>
        </div>

        <div className="my-6 text-center space-y-2.5">
          {!flipped ? (
            <>
              <div
                className={
                  isChineseTarget
                    ? 'font-hanzi text-5xl font-semibold text-[#1C1B19] tracking-wide'
                    : 'text-3xl font-bold text-[#1C1B19]'
                }
              >
                {current.target}
              </div>
              <div className="text-sm text-[#6E6A63] font-medium">
                {current.phonetic}
              </div>
            </>
          ) : (
            <>
              <div className="text-2xl font-semibold text-[#B83B33]">
                {current.meaning}
              </div>
              <div className="text-sm text-[#6E6A63]">
                {current.target} ({current.phonetic})
              </div>
              {current.example && (
                <div className="mt-4 pt-4 border-t border-[#E6E2DA] text-left bg-[#F8F7F4] p-3.5 rounded-md space-y-1">
                  <p
                    className={`text-sm font-medium text-[#1C1B19] ${
                      isChineseTarget ? 'font-hanzi text-base' : ''
                    }`}
                  >
                    {current.example}
                  </p>
                  {current.examplePhonetic && (
                    <p className="text-xs text-[#6E6A63]">
                      {current.examplePhonetic}
                    </p>
                  )}
                  {current.exampleMeaning && (
                    <p className="text-xs text-[#1C1B19]/80 pt-0.5">
                      {current.exampleMeaning}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-center gap-1.5">
          {vocabList.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-sm transition-all ${
                idx === index ? 'w-5 bg-[#B83B33]' : 'w-1.5 bg-[#E6E2DA]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="btn-tactile bg-white py-2.5 px-4 rounded-md text-sm font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4 text-[#6E6A63]" strokeWidth={1.5} />
          <span>{labels.prevCard}</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="btn-tactile bg-white py-2.5 px-4 rounded-md text-sm font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
        >
          <span>{labels.nextCard}</span>
          <ChevronRight className="w-4 h-4 text-[#6E6A63]" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};
