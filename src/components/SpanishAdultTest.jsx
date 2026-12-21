"use client"

import { useEffect, useRef, useState } from "react"
import { sections } from "./spanishAdultQuestions"

const questions = sections.flatMap(section => section.questions)
const positions = "0212101202012011022100212010211020120210"
const button = "rounded-full bg-[#315fa9] px-6 py-3 font-bold text-white disabled:opacity-60"

export default function SpanishAdultTest({ onComplete }) {
  const [deadline, setDeadline] = useState(null)
  const [left, setLeft] = useState(1500)
  const [page, setPage] = useState(0)
  const [answers, setAnswers] = useState({})
  const [status, setStatus] = useState("idle")
  const busy = useRef(false)
  const section = sections[page]
  const offset = sections.slice(0, page).reduce((n, s) => n + s.questions.length, 0)
  const score = questions.filter((q, i) => answers[i] === q[1]).length
  const band = score >= 32 ? "Intermediate" : score >= 20 ? "Pre-intermediate" : "Beginner"

  async function finish() {
    if (busy.current) return
    busy.current = true
    setStatus("saving")
    try {
      await onComplete({ score, level: band + " 1" })
      setStatus("done")
    } catch {
      busy.current = false
      setStatus("error")
    }
  }

  useEffect(() => {
    if (!deadline || status !== "idle") return
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 250)
    return () => clearInterval(timer)
  }, [deadline, status])

  useEffect(() => {
    if (!left && status === "idle") finish()
  }, [left, status])

  useEffect(() => { window.scrollTo(0, 0) }, [page, deadline, status])

  return <div lang="es" dir="ltr" className="mx-auto max-w-3xl space-y-6 px-5 py-16 text-[#22345a]">
    <h1 className="text-2xl font-bold">Prueba de nivel de español</h1>
    {!deadline ? <>
      <p>40 preguntas · 25 minutos · 4 audios</p>
      <p>Elige una respuesta por pregunta. Comprueba el sonido antes de empezar. Al terminar el tiempo se enviarán tus respuestas automáticamente.</p>
      <button className={button} onClick={() => setDeadline(Date.now() + 1500000)}>Empezar</button>
    </> : status === "done" ? <p role="status">Resultado guardado. Has acertado {score} de 40. Nivel orientativo: {band}.</p>
      : status === "error" ? <div role="alert">No se ha podido guardar el resultado. <button className={button} onClick={finish}>Reintentar</button></div>
      : status === "saving" ? <p>Guardando…</p> : <>
        <div className="sticky top-0 z-10 flex justify-between rounded-xl bg-blue-50 p-4 font-bold">
          <h2>{section.title || "Audio " + section.audio}</h2>
          <span role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
        </div>
        {section.text && <p className="rounded-xl bg-blue-50 p-5 leading-7">{section.text}</p>}
        {section.audio && <audio key={section.audio} controls preload="metadata" className="w-full" src={`/audio/spanish-adults/${section.audio}.mp3`} />}
        {section.questions.map(([prompt, correct, ...options], index) => {
          const id = offset + index
          options.splice(Number(positions[id]), 0, correct)
          return <fieldset key={id}>
            <legend className="mb-3 font-semibold">{id + 1}. {prompt}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {options.map(value => <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border p-3 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50">
                <input type="radio" name={String(id)} checked={answers[id] === value}
                  onChange={() => Date.now() < deadline && setAnswers({ ...answers, [id]: value })} />
                {value}
              </label>)}
            </div>
          </fieldset>
        })}
        <div className="flex justify-between">
          <button disabled={!page} className="disabled:invisible" onClick={() => setPage(page - 1)}>Anterior</button>
          {page === sections.length - 1 ? <button className={button} onClick={finish}>Enviar respuestas</button>
            : <button className={button} onClick={() => setPage(page + 1)}>Siguiente</button>}
        </div>
      </>}
  </div>
}
