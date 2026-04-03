'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { MuseProfile } from '@/types'

interface Props {
  userId: string
  project: any
  questionRecord: any
  museProfile: MuseProfile | null
  totalQuestions: number
}

export function ProjectQuestionClient({ userId, project, questionRecord, museProfile, totalQuestions }: Props) {
  const router = useRouter()
  const qIndex = questionRecord.question_index

  const [initialResponse, setInitialResponse] = useState(questionRecord.initial_response ?? '')
  const [museQ1, setMuseQ1] = useState(questionRecord.muse_question_1 ?? '')
  const [response1, setResponse1] = useState(questionRecord.response_1 ?? '')
  const [museQ2, setMuseQ2] = useState(questionRecord.muse_question_2 ?? '')
  const [response2, setResponse2] = useState(questionRecord.response_2 ?? '')
  const [museCallCount, setMuseCallCount] = useState(
    (questionRecord.muse_question_1 ? 1 : 0) + (questionRecord.muse_question_2 ? 1 : 0)
  )

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [museLoading, setMuseLoading] = useState(false)
  const [museError, setMuseError] = useState('')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  async function saveQuestion(overrides: Partial<typeof questionRecord> = {}) {
    setSaveStatus('saving')
    await fetch('/api/projects/save-question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recordId: questionRecord.id,
        projectId: project.id,
        userId,
        questionIndex: qIndex,
        initial_response: overrides.initial_response ?? initialResponse,
        muse_question_1: overrides.muse_question_1 ?? museQ1,
        response_1: overrides.response_1 ?? response1,
        muse_question_2: overrides.muse_question_2 ?? museQ2,
        response_2: overrides.response_2 ?? response2,
      }),
    })
    setSaveStatus('saved')
    setTimeout(() => setSaveStatus('idle'), 2500)
  }

  function scheduleSave() {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => saveQuestion(), 2000)
  }

  async function callMuse(callNumber: 1 | 2) {
    if (museCallCount >= 2) return
    setMuseLoading(true)
    setMuseError('')

    const profileAnswers: Record<string, string | null> = {}
    if (museProfile) {
      for (let i = 1; i <= 10; i++) {
        const key = `q${i}` as keyof MuseProfile
        profileAnswers[`Question ${i}`] = museProfile[key] as string | null
      }
    }

    const writingBlocks = callNumber === 1
      ? [initialResponse]
      : [initialResponse, response1]

    try {
      const res = await fetch('/api/muse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          context: 'project',
          profileAnswers,
          todayPrompt: questionRecord.question_text,
          writingBlocks,
          callNumber,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Muse call failed')

      const newCount = museCallCount + 1
      setMuseCallCount(newCount)

      if (callNumber === 1) {
        setMuseQ1(data.question)
        await saveQuestion({ muse_question_1: data.question })
      } else {
        setMuseQ2(data.question)
        await saveQuestion({ muse_question_2: data.question })
      }
    } catch (err: any) {
      setMuseError(err.message)
    } finally {
      setMuseLoading(false)
    }
  }

  const pct = Math.round((qIndex / totalQuestions) * 100)
  const hasNext = qIndex < totalQuestions

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Top nav */}
      <div className="flex items-center justify-between mb-6">
        <Link href={`/projects/${project.id}`} className="text-sm text-[#7B5E3A] hover:underline">
          ← Back to Project
        </Link>
        <span className="text-sm text-[#7B5E3A]/60">
          {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? '✓ Saved' : ''}
        </span>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-[#7B5E3A]/60 mb-1">
          <span>{project.title}</span>
          <span>Question {qIndex} of {totalQuestions}</span>
        </div>
        <div className="h-1.5 bg-[#7B5E3A]/10 rounded-full">
          <div className="h-full bg-[#7B5E3A] rounded-full" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Question */}
      <h1 className="text-xl font-bold text-[#5A4228] mb-2">{questionRecord.question_text}</h1>
      <p className="text-sm text-[#7B5E3A]/60 italic mb-6">
        Write freely. When you're ready, call on The Muse to go deeper.
      </p>

      {/* Stage 1 — Initial Response */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-2">
          Your response
        </label>
        <textarea
          className="muse-textarea"
          rows={8}
          placeholder="Begin writing here..."
          value={initialResponse}
          onChange={e => { setInitialResponse(e.target.value); scheduleSave() }}
        />
        <div className="flex justify-between mt-3">
          <button
            onClick={async () => { await saveQuestion(); router.push(`/projects/${project.id}`) }}
            className="px-4 py-2 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl text-sm hover:bg-[#7B5E3A]/10 transition-colors"
          >
            Save and Exit
          </button>
          {museCallCount < 1 && (
            <button
              onClick={() => callMuse(1)}
              disabled={museLoading || !initialResponse.trim()}
              className="bg-[#7B5E3A] text-white font-semibold px-5 py-2 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-40 flex items-center gap-2 text-sm"
            >
              {museLoading ? <span className="animate-pulse">The Muse is reading...</span> : '✦ Call the Muse'}
            </button>
          )}
        </div>
      </div>

      {/* Muse Q1 */}
      {museQ1 && (
        <div className="mb-6">
          <div className="bg-[#F5F0E8] rounded-xl border-l-4 border-[#8B7340] p-4 mb-4">
            <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-2">The Muse asks:</p>
            <p className="font-serif italic text-[#7B5E3A] text-base">{museQ1}</p>
          </div>
          <label className="block text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-2">
            Your response
          </label>
          <textarea
            className="muse-textarea"
            rows={6}
            placeholder="Your response to the Muse..."
            value={response1}
            onChange={e => { setResponse1(e.target.value); scheduleSave() }}
          />
          <div className="flex justify-between mt-3">
            <button
              onClick={async () => { await saveQuestion(); router.push(`/projects/${project.id}`) }}
              className="px-4 py-2 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl text-sm hover:bg-[#7B5E3A]/10 transition-colors"
            >
              Save and Exit
            </button>
            {museCallCount < 2 && (
              <button
                onClick={() => callMuse(2)}
                disabled={museLoading || !response1.trim()}
                className="bg-[#7B5E3A] text-white font-semibold px-5 py-2 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-40 text-sm"
              >
                {museLoading ? <span className="animate-pulse">The Muse is reading...</span> : '✦ Call the Muse'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Muse Q2 */}
      {museQ2 && (
        <div className="mb-8">
          <div className="bg-[#F5F0E8] rounded-xl border-l-4 border-[#8B7340] p-4 mb-4">
            <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-2">The Muse asks:</p>
            <p className="font-serif italic text-[#7B5E3A] text-base">{museQ2}</p>
          </div>
          <label className="block text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-2">
            Your response
          </label>
          <textarea
            className="muse-textarea"
            rows={6}
            placeholder="Continue writing..."
            value={response2}
            onChange={e => { setResponse2(e.target.value); scheduleSave() }}
          />
        </div>
      )}

      {museError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-4">{museError}</p>
      )}

      {/* Bottom navigation */}
      {museQ2 && (
        <div className="flex flex-wrap gap-3 border-t border-[#7B5E3A]/10 pt-6">
          {hasNext && (
            <button
              onClick={async () => {
                await saveQuestion()
                router.push(`/projects/${project.id}/question/${qIndex + 1}`)
              }}
              className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
            >
              Continue to Question {qIndex + 1} →
            </button>
          )}
          <Link
            href={`/projects/${project.id}`}
            className="px-5 py-2.5 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-sm"
          >
            Return to Project Overview
          </Link>
          <Link
            href={`/projects/${project.id}/draft`}
            className="px-5 py-2.5 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-sm"
          >
            View Full Draft
          </Link>
        </div>
      )}
    </div>
  )
}
