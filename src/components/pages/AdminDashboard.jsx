import ExamManagementPage from './ExamManagement.jsx'
import QuestionBankPage from './QuestionBank.jsx'
import ResultHistoryPage from './AdminResultHistory.jsx'

const tabs = [
  { key: 'exams', label: 'Exams', icon: 'M5 4h14v18H5z M9 2h6v5H9z M9 12h6M9 16h5' },
  { key: 'questions', label: 'Question Bank', icon: 'M3 4h6q3 0 3 3v14q0-3-3-3H3z M21 4h-6q-3 0-3 3v14q0-3 3-3h6z' },
  { key: 'results', label: 'Results', icon: 'M3 3v18h18 M8 16v-5 M13 16V5 M18 16V8' },
]

export default function Admin({
  activeAdminTab,
  changeResultPublication,
  examManagementProps,
  questionBankProps,
  results,
  setActiveAdminTab,
}) {
  return (
    <section>
      <nav className="tabs" aria-label="Administration">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={activeAdminTab === tab.key}
            onClick={() => setActiveAdminTab(tab.key)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={tab.icon}/></svg>
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="min-w-0">
        {activeAdminTab === 'exams' && (
          <ExamManagementPage {...examManagementProps} />
        )}
        {activeAdminTab === 'questions' && (
          <QuestionBankPage {...questionBankProps} />
        )}
        {activeAdminTab === 'results' && (
          <ResultHistoryPage
            changeResultPublication={changeResultPublication}
            results={results}
          />
        )}
      </div>
    </section>
  )
}
