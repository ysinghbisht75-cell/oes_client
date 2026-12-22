import AuthScreen from '../layout/AuthScreen.jsx'

export default function Login({ authError, loginForm, onLogin, setLoginForm }) {
  return <AuthScreen form={loginForm} setForm={setLoginForm} submit={onLogin} error={authError} />
}
