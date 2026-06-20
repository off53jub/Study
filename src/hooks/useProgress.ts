import { useCallback, useEffect, useState } from 'react'
import type { Progress, ExamResult } from '../types'
import {
  loadProgress,
  saveProgress,
  loadExams,
  saveExams,
  emptyProgress,
} from '../lib/storage'
import { todayStr } from '../lib/utils'

const WRONG_QUEUE_MAX = 200

/** 学習進捗・模擬試験履歴を管理するフック */
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [exams, setExams] = useState<ExamResult[]>(() => loadExams())

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    saveExams(exams)
  }, [exams])

  /** 1問の解答を記録 */
  const recordAnswer = useCallback(
    (questionId: string, correct: boolean) => {
      setProgress((prev) => {
        const prevEntry = prev.history[questionId]
        const history = {
          ...prev.history,
          [questionId]: {
            attempts: (prevEntry?.attempts ?? 0) + 1,
            correct: (prevEntry?.correct ?? 0) + (correct ? 1 : 0),
            lastCorrect: correct,
            lastAnsweredAt: Date.now(),
          },
        }

        // 間違えた問題のキュー（重複排除・先頭に追加）
        let wrongQueue = prev.wrongQueue
        if (correct) {
          // 正解したらキューから除去
          wrongQueue = wrongQueue.filter((id) => id !== questionId)
        } else {
          wrongQueue = [questionId, ...wrongQueue.filter((id) => id !== questionId)].slice(
            0,
            WRONG_QUEUE_MAX,
          )
        }

        const day = todayStr()
        const studyDays = prev.studyDays.includes(day)
          ? prev.studyDays
          : [...prev.studyDays, day]

        return {
          ...prev,
          history,
          wrongQueue,
          studyDays,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
        }
      })
    },
    [],
  )

  const toggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.includes(questionId)
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== questionId)
          : [...prev.bookmarks, questionId],
      }
    })
  }, [])

  const isBookmarked = useCallback(
    (questionId: string) => progress.bookmarks.includes(questionId),
    [progress.bookmarks],
  )

  const addExamResult = useCallback((result: ExamResult) => {
    setExams((prev) => [result, ...prev].slice(0, 50))
  }, [])

  const resetAll = useCallback(() => {
    setProgress(emptyProgress())
    setExams([])
  }, [])

  return {
    progress,
    exams,
    recordAnswer,
    toggleBookmark,
    isBookmarked,
    addExamResult,
    resetAll,
  }
}

export type ProgressApi = ReturnType<typeof useProgress>
