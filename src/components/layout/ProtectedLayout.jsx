import Brand from './Brand.jsx'

export default function ProtectedLayout({ children, logout, title, user }) {
  return <main className="app-bg">
    <header className="topbar">
      <div>
        <h1><Brand />{title}</h1>
        <div className="profile">
          <b aria-hidden="true">{user?.name?.[0]}</b>
          <span>{user?.name}</span>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </div>
    </header>
    <div className="workspace">{children}</div>
  </main>
}
