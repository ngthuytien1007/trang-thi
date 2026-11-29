import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Check,
  X,
  RotateCcw,
  Send,
  Award,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { QuizItem, UserAccount } from '../types';
import { playPronunciation } from '../utils/audio';
import { submitLessonScore } from '../utils/api';

interface AudioQuizProps {
  user: UserAccount;
  courseId: string;
  lessonId: string;
  quizzes: QuizItem[];
  isChineseTarget: boolean;
  speechLang: string;
  labels: Record<string, string>;
  onCompleteQuiz: (score: number, total: number, wrongSummary: string) => void;
}

export const AudioQuiz: React.FC<AudioQuizProps> = ({
  user,
  courseId,
  lessonId,
  quizzes,
  isChineseTarget,
  speechLang,
  labels,
  onCompleteQuiz,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrongList, setWrongList] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'ok' | 'err'>('idle');

  useEffect(() => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setWrongList([]);
    setFinished(false);
    setSyncState('idle');
  }, [quizzes, lessonId]);

  const currentQ = quizzes[currentIdx];

  const handlePlayAudio = (rate = 1.0) => {
    if (!currentQ) return;
    const textToSpeak = currentQ.speechText || currentQ.promptText || '';
    if (!currentQ.audioClip && !textToSpeak) return;

    playPronunciation({
      audioUrl: currentQ.audioClip,
      fallbackText: textToSpeak,
      lang: speechLang,
      rate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
    });
  };

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIndex);
    if (optionIndex === currentQ.answerIndex) {
      setScore((prev) => prev + 1);
    } else {
      const chosenText = currentQ.options[optionIndex] || '';
      const correctText = currentQ.options[currentQ.answerIndex] || '';
      const detail = `Câu ${currentIdx + 1} (${currentQ.question}): Chọn nhầm "${chosenText}" -> Đúng: "${correctText}"`;
      setWrongList((prev) => [...prev, detail]);
    }
  };

  const handleSyncScore = async (finalScore: number, wrongDetailsStr: string) => {
    setSyncState('syncing');
    try {
      const res = await submitLessonScore({
        username: user.username,
        studentName: user.fullName,
        courseId,
        lessonId,
        score: `${finalScore}/${quizzes.length}`,
        wrongDetails: wrongDetailsStr,
      });
      setSyncState(res.ok ? 'ok' : 'err');
    } catch {
      setSyncState('err');
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < quizzes.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const wrongSummary =
        wrongList.length > 0
          ? wrongList.join(' | ')
          : 'Đạt điểm tuyệt đối — không có câu sai.';
      setFinished(true);
      onCompleteQuiz(score, quizzes.length, wrongSummary);
      handleSyncScore(score, wrongSummary);
    }
  };

  const handleRetry = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setWrongList([]);
    setFinished(false);
    setSyncState('idle');
  };

  if (!currentQ) return null;

  if (finished) {
    const percentage = Math.round((score / quizzes.length) * 100);
    const wrongSummary =
      wrongList.length > 0
        ? wrongList.join(' | ')
        : 'Đạt điểm tuyệt đối — không có câu sai.';

    return (
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-6 text-center space-y-5">
        <div className="w-12 h-12 rounded-lg bg-[#F8F7F4] border border-[#E6E2DA] mx-auto flex items-center justify-center">
          <Award className="w-6 h-6 text-[#B83B33]" strokeWidth={1.5} />
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-[#1C1B19]">
            {labels.quizResultTitle}
          </h3>
          <p className="text-xs text-[#6E6A63]">{labels.quizScoreText}</p>
        </div>

        <div className="py-3 px-6 bg-[#F8F7F4] rounded-md border border-[#E6E2DA] inline-block">
          <span className="text-3xl font-bold text-[#B83B33]">
            {score}/{quizzes.length}
          </span>
          <span className="block text-xs text-[#6E6A63] mt-0.5">
            ({percentage}%)
          </span>
        </div>

        {/* Hiển thị các câu làm sai để học viên tự rút kinh nghiệm */}
        {wrongList.length > 0 && (
          <div className="text-left bg-[#C93B3B]/[0.06] border border-[#C93B3B]/25 rounded-md p-4 space-y-1.5 max-w-lg mx-auto">
            <p className="text-xs font-semibold text-[#C93B3B]">
              Các câu cần ôn lại ({wrongList.length} câu sai):
            </p>
            <ul className="text-xs text-[#1C1B19] space-y-1 list-disc pl-4">
              {wrongList.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="max-w-sm mx-auto">
          {syncState === 'syncing' && (
            <p className="text-xs text-[#6E6A63]">{labels.syncingScoreBtn}</p>
          )}
          {syncState === 'ok' && (
            <div className="p-2.5 rounded-md bg-[#2A6F5E]/10 border border-[#2A6F5E]/30 text-[#2A6F5E] text-xs flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{labels.syncScoreSuccess}</span>
            </div>
          )}
          {syncState === 'err' && (
            <div className="p-2.5 rounded-md bg-[#C93B3B]/10 border border-[#C93B3B]/30 text-[#C93B3B] text-xs flex items-center justify-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{labels.syncScoreError}</span>
            </div>
          )}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 max-w-sm mx-auto">
          <button
            type="button"
            onClick={() => handleSyncScore(score, wrongSummary)}
            disabled={syncState === 'syncing'}
            className="btn-tactile flex-1 bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{labels.syncScoreBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleRetry}
            className="btn-tactile flex-1 bg-white text-[#1C1B19] py-2.5 px-4 rounded-md text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
            <span>{labels.quizRetry}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E6E2DA] rounded-lg p-6 space-y-5">
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-[#6E6A63]">
          <span>
            {labels.quizProgress} {currentIdx + 1} / {quizzes.length}
          </span>
          <span>
            {score} / {quizzes.length}
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#E6E2DA] rounded-sm overflow-hidden">
          <div
            className="h-full bg-[#B83B33] transition-all duration-300"
            style={{
              width: `${((currentIdx + 1) / quizzes.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-[#1C1B19] leading-snug">
          {currentQ.question}
        </h3>

        {currentQ.type === 'listening' && (
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handlePlayAudio(1.0)}
              className={`btn-tactile px-4 py-2.5 rounded-md text-sm font-medium flex items-center gap-2 ${
                isPlaying
                  ? 'bg-[#B83B33] text-white border-[#962D26]'
                  : 'bg-[#F8F7F4] text-[#1C1B19]'
              }`}
            >
              <Volume2 className="w-4 h-4" strokeWidth={1.5} />
              <span>{labels.listenNormal}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePlayAudio(0.75)}
              className="btn-tactile bg-[#F8F7F4] text-[#1C1B19] px-3 py-2.5 rounded-md text-xs font-medium"
            >
              {labels.listenSlow}
            </button>
          </div>
        )}

        {currentQ.promptText && (
          <div
            className={`p-4 bg-[#F8F7F4] border border-[#E6E2DA] rounded-md text-center font-semibold text-[#1C1B19] ${
              isChineseTarget ? 'font-hanzi text-3xl' : 'text-2xl'
            }`}
          >
            {currentQ.promptText}
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        {currentQ.options.map((option, idx) => {
          const isAnswered = selectedOption !== null;
          const isCorrect = idx === currentQ.answerIndex;
          const isChosen = idx === selectedOption;

          let cardStyle = 'bg-white text-[#1C1B19] hover:border-[#B83B33]';
          if (isAnswered) {
            if (isCorrect) {
              cardStyle =
                'bg-[#2A6F5E]/10 border-[#2A6F5E] text-[#2A6F5E] font-medium';
            } else if (isChosen && !isCorrect) {
              cardStyle =
                'bg-[#C93B3B]/10 border-[#C93B3B] text-[#C93B3B] font-medium';
            } else {
              cardStyle = 'bg-[#F8F7F4] text-[#6E6A63] opacity-75';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`btn-tactile w-full text-left px-4 py-3 rounded-md text-sm flex items-center justify-between ${cardStyle}`}
            >
              <span>{option}</span>
              {isAnswered && isCorrect && (
                <Check className="w-4 h-4 text-[#2A6F5E]" strokeWidth={2} />
              )}
              {isAnswered && isChosen && !isCorrect && (
                <X className="w-4 h-4 text-[#C93B3B]" strokeWidth={2} />
              )}
            </button>
          );
        })}
      </div>

      {selectedOption !== null && currentQ.explanation && (
        <div className="p-3.5 rounded-md bg-[#F8F7F4] border border-[#E6E2DA] text-xs text-[#1C1B19] leading-relaxed">
          <strong className="text-[#B83B33]">{labels.explanationLabel}</strong>{' '}
          {currentQ.explanation}
        </div>
      )}

      {selectedOption !== null && (
        <div className="pt-1">
          <button
            type="button"
            onClick={handleNext}
            className="btn-tactile w-full bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-sm font-medium"
          >
            {currentIdx + 1 < quizzes.length ? labels.quizNext : labels.quizFinish}
          </button>
        </div>
      )}
    </div>
  );
};
