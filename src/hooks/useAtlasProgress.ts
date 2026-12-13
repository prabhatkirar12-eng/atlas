import { useCallback, useEffect, useState } from 'react';
import { UserProgress } from '../types/geography';

const STORAGE_KEY = 'bhugol_atlas_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  bookmarks: {
    chapters: ['ind-03', 'ind-08'],
    locations: ['loc-devprayag', 'loc-nathula'],
    gallery: [],
    stories: [],
    realAtlas: [],
  },
  completedChapters: [],
  wrongQuestionIds: [],
  answeredCorrectIds: [],
  quizHistory: [],
  recentlyExplored: [
    {
      id: 'ind-03',
      type: 'chapter',
      titleHi: 'हिमालय पर्वत तंत्र एवं समस्त श्रेणियाँ',
      subtitleHi: 'भारत का भूगोल · अध्याय 3',
      timestamp: Date.now() - 3600000,
    },
    {
      id: 'story-monsoon',
      type: 'story',
      titleHi: 'भारतीय मानसून की क्रियाविधि',
      subtitleHi: 'विज़ुअल स्टोरीटेलिंग',
      timestamp: Date.now() - 7200000,
    },
  ],
};

export function useAtlasProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        bookmarks: {
          ...DEFAULT_PROGRESS.bookmarks,
          ...(parsed.bookmarks || {}),
        },
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  const toggleBookmark = useCallback(
    (bucket: keyof UserProgress['bookmarks'], id: string) => {
      setProgress((prev) => {
        const list = prev.bookmarks[bucket];
        const exists = list.includes(id);
        return {
          ...prev,
          bookmarks: {
            ...prev.bookmarks,
            [bucket]: exists ? list.filter((x) => x !== id) : [...list, id],
          },
        };
      });
    },
    []
  );

  const toggleChapterComplete = useCallback((chapterId: string) => {
    setProgress((prev) => {
      const exists = prev.completedChapters.includes(chapterId);
      return {
        ...prev,
        completedChapters: exists
          ? prev.completedChapters.filter((x) => x !== chapterId)
          : [...prev.completedChapters, chapterId],
      };
    });
  }, []);

  const recordAnswer = useCallback((questionId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      if (isCorrect) {
        return {
          ...prev,
          answeredCorrectIds: prev.answeredCorrectIds.includes(questionId)
            ? prev.answeredCorrectIds
            : [...prev.answeredCorrectIds, questionId],
          wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
        };
      }
      return {
        ...prev,
        wrongQuestionIds: prev.wrongQuestionIds.includes(questionId)
          ? prev.wrongQuestionIds
          : [...prev.wrongQuestionIds, questionId],
      };
    });
  }, []);

  const recordQuizSession = useCallback((mode: string, score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizHistory: [
        { dateIso: new Date().toISOString(), mode, score, total },
        ...prev.quizHistory.slice(0, 19),
      ],
    }));
  }, []);

  const addRecentItem = useCallback(
    (item: Omit<UserProgress['recentlyExplored'][number], 'timestamp'>) => {
      setProgress((prev) => {
        const filtered = prev.recentlyExplored.filter(
          (r) => !(r.id === item.id && r.type === item.type)
        );
        return {
          ...prev,
          recentlyExplored: [{ ...item, timestamp: Date.now() }, ...filtered].slice(0, 8),
        };
      });
    },
    []
  );

  const resetWrongAnswers = useCallback(() => {
    setProgress((prev) => ({ ...prev, wrongQuestionIds: [] }));
  }, []);

  return {
    progress,
    toggleBookmark,
    toggleChapterComplete,
    recordAnswer,
    recordQuizSession,
    addRecentItem,
    resetWrongAnswers,
  };
}
