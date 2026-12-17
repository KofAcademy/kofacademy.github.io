import { ArrowRight, Check, Code2, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { allCourseLessons, type FundamentalsChallenge } from '@/content/curriculum';

interface FundamentalsChallengeCardProps {
  challenge: FundamentalsChallenge;
  isLessonDone: boolean;
  onMarkLessonComplete: () => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

export function FundamentalsChallengeCard({
  challenge,
  isLessonDone,
  onMarkLessonComplete,
}: FundamentalsChallengeCardProps) {
  const { locale, messages } = useLocale();
  const { storage, snapshot, refreshSnapshot } = usePlatform();
  const navigate = useNavigate();

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const attempt = snapshot.exerciseAttempts[challenge.exerciseId];
  const isSolved = Boolean(attempt?.passed);
  const isCorrect = selectedIndex !== null && selectedIndex === challenge.answerIndex;

  const handleSelect = async (optionIdx: number) => {
    setSelectedIndex(optionIdx);
    const passed = optionIdx === challenge.answerIndex;
    await storage.recordPracticeActivity();
    await storage.recordExerciseAttempt({
      exerciseId: challenge.exerciseId,
      lessonId: challenge.lessonId,
      kind: 'quiz',
      passed,
      attemptsCount: 1,
      updatedAt: new Date().toISOString(),
    });
    await refreshSnapshot();
  };

  const handleAdvance = async () => {
    if (!isLessonDone) {
      await onMarkLessonComplete();
    }
    if (challenge.index === 8) {
      navigate('/progresso');
    } else {
      const nextLesson = allCourseLessons[challenge.index + 1];
      if (nextLesson) {
        navigate(`/curso/${nextLesson.id}`);
      }
    }
  };

  return (
    <section className="space-y-6 border-l-[3px] border-[var(--signal)] bg-[var(--paper-well)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="tabular-nums font-mono font-semibold text-[var(--ink-muted)]">
          Fundamentos {String(challenge.index + 1).padStart(2, '0')} / 09
        </span>
        {isSolved && (
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--ok-ink)]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{messages.reader.challengeSolvedLabel}</span>
          </span>
        )}
      </div>

      <div className="space-y-2">
        <h1 className="m-0 text-2xl font-extrabold sm:text-3xl">{challenge.goal[locale]}</h1>
        <p className="m-0 max-w-[62ch] text-sm text-[var(--ink-2)] sm:text-base">
          {challenge.concept[locale]}
        </p>
      </div>

      <pre className="m-0 overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] p-4 text-sm leading-relaxed text-[var(--bench-ink)]">
        <code>{challenge.snippet}</code>
      </pre>

      <div>
        <Link
          to={`/lab?sample=${challenge.index}`}
          className="pressable inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] no-underline hover:border-[var(--signal)]"
        >
          <Code2 className="h-3.5 w-3.5 text-[var(--signal)]" aria-hidden="true" />
          <span>{messages.reader.openInLab}</span>
        </Link>
      </div>

      <div className="space-y-3 border-t border-[var(--rule)] pt-5">
        <h2 className="m-0 text-lg font-bold text-[var(--ink)]">{challenge.question[locale]}</h2>

        <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)] bg-[var(--paper-raised)]">
          {challenge.options[locale].map((option, idx) => {
            const isPicked = selectedIndex === idx;
            const optionRight = isPicked && idx === challenge.answerIndex;
            const optionWrong = isPicked && idx !== challenge.answerIndex;

            let rowClass = 'text-[var(--ink)] hover:bg-[var(--paper-well)]';
            if (optionRight) {
              rowClass = 'bg-[var(--ok-bg)] text-[var(--ok-ink)]';
            } else if (optionWrong) {
              rowClass = 'bg-[var(--err-bg)] text-[var(--err-ink)]';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => void handleSelect(idx)}
                className={`pressable flex min-h-12 w-full items-center gap-3.5 px-4 py-3 text-left text-sm font-medium cursor-pointer ${rowClass}`}
              >
                <span className="font-mono text-xs font-bold text-[var(--ink-muted)]">
                  {OPTION_LETTERS[idx] ?? idx + 1}
                </span>
                <span className="flex-1">{option}</span>
                {optionRight && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                {optionWrong && <X className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {selectedIndex !== null && (
          <div
            role="status"
            className={`space-y-3 border-l-2 p-4 text-sm ${
              isCorrect
                ? 'border-[var(--ok-ink)] bg-[var(--ok-bg)] text-[var(--ok-ink)]'
                : 'border-[var(--err-ink)] bg-[var(--err-bg)] text-[var(--err-ink)]'
            }`}
          >
            <p className="m-0">
              <strong>
                {isCorrect ? messages.reader.correctFeedback : messages.reader.wrongFeedback}
              </strong>{' '}
              {challenge.explanation[locale]}
            </p>
            {isCorrect && (
              <button
                type="button"
                onClick={() => void handleAdvance()}
                className="pressable inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-xs)] bg-[var(--signal)] px-4 py-2 text-sm font-semibold text-[var(--signal-ink)] hover:bg-[var(--signal-hover)] cursor-pointer"
              >
                <span>
                  {challenge.index === 8
                    ? messages.reader.completeAndViewProgress
                    : messages.reader.completeAndAdvance}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
