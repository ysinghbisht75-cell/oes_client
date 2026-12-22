import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from './Brand.jsx'

const paths = {
  admin: 'M12 2 3 6v6q1 7 9 10 8-3 9-10V6Z M8 12l3 3 5-6',
  student: 'M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v7',
  name: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 6 0 0 1 16 0v2',
  email: 'M3 5h18q1 0 1 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 1-2 M3 6l9 7 9-7',
  password: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2',
  eye: 'M2 12Q12-3 22 12 12 27 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
}

function Icon({ name }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export default function AuthScreen({ register, form, setForm, submit, error }) {
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const student = register || form.role === 'student'
  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      if (await submit(event)) navigate(student ? '/student' : '/admin')
    } finally {
      setBusy(false)
    }
  }

  return <main className="auth">
    <aside className="campus">
      <Brand />
      <div className="intro">
        <p>Online Examination<br/>System<span>.</span></p>
        <div>One place for exams, assessments and results.</div>
      </div>
    </aside>
    <section className="auth-body">
      <form onSubmit={handleSubmit}>
        <h1>{register ? 'Create account' : 'Welcome back'}</h1>
        <p>{register ? 'Register as a student to access your exams.' : 'Sign in to your examination portal.'}</p>
        <fieldset disabled={busy}>
          {!register && <div className="roles" role="group" aria-label="Sign in as">
            {['admin','student'].map(role => <button key={role} type="button" aria-pressed={role === form.role}
              onClick={() => setForm({ ...form, role, name: '' })}><Icon name={role}/>{role}</button>)}
          </div>}
          {[
            ['name','Full name','Enter your full name','text'],
            ['email','Email address','name@example.com','email'],
            ['password','Password',register ? 'Create a password' : 'Enter your password',visible ? 'text' : 'password'],
          ].filter(([key]) => key !== 'name' || student).map(([key,label,placeholder,type]) =>
            <div className="label" key={key}>
              <label htmlFor={key}>{label}</label>
              <div className="field">
                <Icon name={key}/>
                <input className="input" id={key} name={key} type={type} value={form[key]} required placeholder={placeholder}
                  autoComplete={key === 'password' ? (register ? 'new-password' : 'current-password') : key}
                  onChange={event => setForm({ ...form, [key]: event.target.value })}/>
                {key === 'password' && <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name="eye"/></button>}
              </div>
            </div>)}
          {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          <button className="btn" type="submit">{busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}<Icon name="arrow"/></button>
        </fieldset>
        <footer>{register ? 'Already have an account?' : 'New student?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></footer>
      </form>
    </section>
  </main>
}
