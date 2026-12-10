import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakText } from '../lib/audio';

interface BilingualQuestionHeaderProps {
  indexLabel?: string;
  questionVi: string;
  questionEn: string;
  highlightWords?: string[];
  large?: boolean;
}

/**
 * Enforces the mandatory bilingual layout:
 * Vietnamese question prominently on top, corresponding English question immediately underneath
 * with keyword emphasis and a child-friendly slow English TTS pronunciation button.
 */
export function BilingualQuestionHeader({
  indexLabel,
  questionVi,
  questionEn,
  highlightWords = [],
  large = false,
}: BilingualQuestionHeaderProps) {
  const renderHighlightedEnglish = () => {
    if (!highlightWords.length) return questionEn;
    const escaped = highlightWords
      .filter(Boolean)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!escaped.length) return questionEn;
    const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
    const parts = questionEn.split(regex);
    return parts.map((part, idx) => {
      const isMatch = highlightWords.some((w) => w.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span key={idx} className="font-semibold text-sky-800 underline decoration-sky-300 decoration-2 underline-offset-2">
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      );
    });
  };

  return (
    <div className="space-y-2">
      {/* Vietnamese prompt (Primary) */}
      <div className="flex items-start justify-between gap-3">
        <p
          className={`font-semibold text-slate-900 leading-snug ${
            large ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
          }`}
        >
          <span className="mr-2 select-none" aria-label="Tiếng Việt">
            🇻🇳
          </span>
          {indexLabel && <span className="text-sky-700 mr-1.5">{indexLabel}</span>}
          {questionVi}
        </p>
        <button
          type="button"
          onClick={() => speakText(questionVi, 'vi-VN')}
          title="Nghe câu hỏi tiếng Việt"
          aria-label="Nghe câu hỏi tiếng Việt"
          className="shrink-0 w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* English prompt immediately underneath */}
      <div className="flex items-start justify-between gap-3 pl-1">
        <p
          className={`italic text-sky-800/90 leading-relaxed ${
            large ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
          }`}
        >
          <span className="mr-2 not-italic select-none" aria-label="English">
            🇬🇧
          </span>
          {renderHighlightedEnglish()}
        </p>
        <button
          type="button"
          onClick={() => speakText(questionEn, 'en-US')}
          title="Listen to English question (slow)"
          aria-label="Listen to English question"
          className="shrink-0 px-3 h-10 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4" />
          <span>Listen</span>
        </button>
      </div>
    </div>
  );
}

interface BilingualLabelProps {
  vi: string;
  en: string;
  className?: string;
  enClassName?: string;
}

export function BilingualLabel({ vi, en, className = '', enClassName = '' }: BilingualLabelProps) {
  return (
    <span className={`block ${className}`}>
      <span className="block">{vi}</span>
      <span className={`block text-xs italic font-normal opacity-80 ${enClassName}`}>{en}</span>
    </span>
  );
}
