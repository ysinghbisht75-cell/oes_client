import { useMemo, useState } from 'react'

export default function Results({ changeResultPublication, results }) {
  const [selectedExamKey, setSelectedExamKey] = useState('all')

  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const formatDate = (value) => {
    if (!value) return 'Recently'

    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString()
  }

  const groupedResults = useMemo(() => results.reduce((groups, result) => {
    const key = String(result.examId || result.examTitle || 'unknown')
    if (!groups[key]) {
      groups[key] = {
        key,
        examId: result.examId,
        examTitle: result.examTitle || 'Untitled exam',
        subject: result.subject || '',
        results: [],
      }
    }

    groups[key].results.push(result)
    return groups
  }, {}), [results])

  const allExamGroups = Object.values(groupedResults).sort((left, right) =>
    String(left.examTitle).localeCompare(String(right.examTitle)),
  )
  const examGroups = selectedExamKey === 'all'
    ? allExamGroups
    : allExamGroups.filter((group) => group.key === selectedExamKey)
  const filteredAttemptCount = examGroups.reduce((total, group) => total + group.results.length, 0)

  const hidden = examGroups.flatMap(group => group.results.filter(result => !result.published))

  async function publishAll() {
    const scope = selectedExamKey === 'all' ? 'all exams' : examGroups[0]?.examTitle
    if (busy || !hidden.length || !window.confirm(
      'Publish ' + hidden.length + ' hidden result(s) for ' + scope + '? Students will see their scores.',
    )) return

    setBusy(true)
    const queue = [...hidden]
    let completed = 0
    let published = 0
    setMessage('Publishing 0 of ' + hidden.length)
    async function worker() {
      while (queue.length) {
        const result = queue.shift()
        const response = await changeResultPublication(result.id, true)
        if (response.success) published++
        completed++
        setMessage('Publishing ' + completed + ' of ' + hidden.length)
      }
    }
    try {
      await Promise.all(Array.from({ length: Math.min(4, hidden.length) }, worker))
      const failed = hidden.length - published
      setMessage('Published ' + published + ' of ' + hidden.length + ' results.' +
        (failed ? ' Use Publish All again to retry the ' + failed + ' remaining.' : ''))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel">
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <h2 className="text-xl font-bold text-black">
          Student results
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center min-w-0">
          <label className="text-sm font-semibold text-slate-700" htmlFor="exam-result-filter">
            Exam
          </label>
          <select
            className="min-w-0 max-w-full sm:w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-500"
            id="exam-result-filter"
            disabled={busy}
            onChange={(event) => {
              setMessage('')
              setSelectedExamKey(event.target.value)
            }}
            value={selectedExamKey}
          >
            <option value="all">All exams</option>
            {allExamGroups.map((group) => (
              <option key={group.key} value={group.key}>
                {group.examTitle}
              </option>
            ))}
          </select>
          <span className="badge">{filteredAttemptCount} attempt{filteredAttemptCount === 1 ? '' : 's'}</span>
          <button
            type="button"
            className="btn disabled:cursor-not-allowed disabled:opacity-50"
            disabled={busy || !hidden.length}
            onClick={publishAll}
          >
            {busy ? 'Publishing...' : 'Publish All (' + hidden.length + ')'}
          </button>
        </div>
      </div>
      <p role="status" className="mb-4 text-sm font-semibold text-slate-700 empty:hidden">{message}</p>
      {results.length === 0 ? (
        <p className="empty-box">No results yet.</p>
      ) : examGroups.length === 0 ? (
        <p className="empty-box">No results found for this exam.</p>
      ) : (
        <div className="space-y-5">
          {examGroups.map((group) => (
            <details className="result-group" key={group.examId || group.examTitle}>
              <summary>
                <div>
                  <h3 className="text-lg font-bold text-slate-950">{group.examTitle}</h3>
                  {group.subject ? <p className="text-sm text-slate-600">{group.subject}</p> : null}
                </div>
                <span className="badge">{group.results.filter(item => item.published).length} of {group.results.length} published</span>
              </summary>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {group.results.map((result) => (
                  <div className="rounded-xl border border-slate-200 bg-white p-4" key={result.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">{result.student}</p>
                        <p className="text-sm text-slate-600">{formatDate(result.date)}</p>
                      </div>
                      <span className={result.published ? 'badge' : 'inline-flex min-h-7 items-center rounded-full bg-slate-100 px-3 text-xs font-bold text-slate-700'}>
                        {result.published ? 'Published' : 'Hidden'}
                      </span>
                    </div>

                    <div className="mt-3 rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Marks</p>
                      <p className="mt-1 text-lg font-bold text-slate-950">
                        {result.score}/{result.total}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        className="btn-light"
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true)
                          setMessage('')
                          try {
                            const response = await changeResultPublication(result.id, !result.published)
                            if (!response.success) setMessage(response.error || 'Could not update this result.')
                          } finally {
                            setBusy(false)
                          }
                        }}
                      >
                        {result.published ? 'Unpublish' : 'Publish'}
                      </button>
                    </div>

                    <BehaviorSummary result={result} />

                    {Array.isArray(result.answers) && result.answers.length > 0 ? (
                      <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <summary className="cursor-pointer text-sm font-semibold text-slate-800">
                          View attempted answers
                        </summary>
                        <div className="mt-3 space-y-3 text-sm text-slate-700">
                          {result.answers.map((answer) => (
                            <div className="rounded-md bg-white p-3" key={answer.questionId}>
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold">Question {answer.questionId}</span>
                                <span className={answer.isCorrect ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                                  {answer.isCorrect ? 'Correct' : 'Wrong'}
                                </span>
                              </div>
                              <p className="mt-2">
                                Attempted option: {answer.selectedOption ?? 'Not answered'}
                              </p>
                              <p>
                                Correct option: {answer.correctOption}
                              </p>
                            </div>
                          ))}
                        </div>
                      </details>
                    ) : null}
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  )
}

function BehaviorSummary({ result }) {
  const events = Array.isArray(result.proctorEvents) ? result.proctorEvents : []
  const summary = result.proctorSummary || ''
  const demo = summary.startsWith('Demo | ') || summary.startsWith('Simulated test attempt - ')
  const message = events.length
    ? 'Detected ' + events.length + ' proctoring event' + (events.length === 1 ? '' : 's') +
      ': ' + events.map(event => event.eventType).join(', ')
    : 'No suspicious behavior detected.'

  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Behavior Summary</p>
        {demo && <span className="rounded-md bg-blue-100 px-2 py-1 text-xs font-bold text-blue-900">Demo</span>}
      </div>
      <p className="mt-2 text-sm text-slate-700">{demo ? message : summary || message}</p>
      {events.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          {events.map((event, index) => {
            const details = demo ? event.details?.replace(/^Simulated example: /, '') : event.details
            return (
              <li key={index}>
                {event.eventType}{details ? ' — ' + details : ''}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
