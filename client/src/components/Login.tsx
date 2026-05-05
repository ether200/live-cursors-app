import { useState } from 'react'
import config from '../constants/config'

type LoginProps = {
  onSubmit: (username: string) => void
}

export function Login({ onSubmit }: LoginProps) {
  const [name, setName] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value.slice(0, config.MAX_USERNAME_LENGTH).trimStart())
  }

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit(name)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-white">Live cursors</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Elige un nombre para que otros te reconozcan.</p>
        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor="username">
            Nombre
          </label>
          <input
            id="username"
            type="text"
            maxLength={config.MAX_USERNAME_LENGTH}
            value={name}
            placeholder="Tu nombre"
            autoComplete="username"
            className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 outline-none ring-neutral-400/30 transition placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:ring-2 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:border-neutral-500 dark:focus:bg-neutral-900"
            onChange={handleChange}
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  )
}
