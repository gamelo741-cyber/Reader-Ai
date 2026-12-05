import { useEffect, useId, useRef, useState } from 'react'

import { ApiError } from '../api'
import { strings } from '../strings'

type ProgressControlProps = {
  bookTitle: string
  value: number
  pending: boolean
  onSave: (newValue: number) => Promise<void>
}

function clampProgress(progress: number): number {
  return Math.min(100, Math.max(0, progress))
}

function ProgressControl({
  bookTitle,
  value,
  pending,
  onSave,
}: ProgressControlProps) {
  const [draft, setDraft] = useState(String(value))
  const previousValue = useRef(value)
  const inputId = useId()
  const progressLabel = strings.dashboard.progressFor.replace(
    '{title}',
    bookTitle
  )
  const progressSliderLabel = strings.dashboard.progressSliderFor.replace(
    '{title}',
    bookTitle
  )
  const progressPercentageLabel =
    strings.dashboard.progressPercentageFor.replace('{title}', bookTitle)

  useEffect(() => {
    if (previousValue.current !== value) {
      const previousDraft = String(previousValue.current)
      setDraft(currentDraft =>
        currentDraft === previousDraft ? String(value) : currentDraft
      )
      previousValue.current = value
    }
  }, [value])

  const parsedDraft = draft === '' ? Number.NaN : Number(draft)
  const isValidDraft =
    Number.isInteger(parsedDraft) && parsedDraft >= 0 && parsedDraft <= 100
  const canSave = isValidDraft && parsedDraft !== value && !pending
  const rangeValue = isValidDraft ? parsedDraft : value

  async function saveDraft() {
    if (!canSave) return

    try {
      await onSave(parsedDraft)
      setDraft(String(parsedDraft))
    } catch (saveError) {
      if (!(saveError instanceof ApiError)) {
        throw saveError
      }
    }
  }

  function handleNumberChange(nextValue: string) {
    if (/^-?\d+$/.test(nextValue)) {
      setDraft(String(clampProgress(Number(nextValue))))
      return
    }

    setDraft(nextValue)
  }

  return (
    <form
      className="progress-control"
      onSubmit={event => {
        event.preventDefault()
        void saveDraft()
      }}
    >
      <label className="progress-control-label" htmlFor={`${inputId}-number`}>
        {progressLabel}
      </label>
      <div className="progress-control-inputs">
        <input
          aria-label={progressSliderLabel}
          aria-valuetext={strings.dashboard.progressValueText.replace(
            '{value}',
            String(rangeValue)
          )}
          disabled={pending}
          max={100}
          min={0}
          onChange={event => setDraft(event.currentTarget.value)}
          step={1}
          type="range"
          value={rangeValue}
        />
        <input
          aria-label={progressPercentageLabel}
          disabled={pending}
          id={`${inputId}-number`}
          max={100}
          min={0}
          onChange={event => handleNumberChange(event.currentTarget.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void saveDraft()
            }
          }}
          step={1}
          type="number"
          value={draft}
        />
        <button disabled={!canSave} type="submit">
          {strings.dashboard.saveProgress}
        </button>
      </div>
    </form>
  )
}

export default ProgressControl
