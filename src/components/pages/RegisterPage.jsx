import AuthScreen from '../layout/AuthScreen.jsx'

export default function Register({ authError, registerForm, onRegister, setRegisterForm }) {
  return <AuthScreen register form={registerForm} setForm={setRegisterForm} submit={onRegister} error={authError} />
}
