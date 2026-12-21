"use client"

import { useEffect, useRef, useState } from "react"
import { sections } from "./spanishAdultQuestions"

let offset = 0
const groups = sections.map(section => {
  const group = { ...section, offset }
  offset += section.questions.length
  return group
})
const pages = [groups.slice(0,1), groups.slice(1,2), groups.slice(2,5), groups.slice(5)]
const titles = ["Gramática", "Vocabulario", "Comprensión lectora", "Comprensión auditiva"]
const positions = "0212101202012011022100212010211020120210"
const button = "rounded-full bg-[#315fa9] px-6 py-3 font-bold text-white disabled:opacity-60"

export default function SpanishAdultTest({ onComplete }) {
  const [deadline, setDeadline] = useState(null)
  const [left, setLeft] = useState(1500)
  const [page, setPage] = useState(0)
  const [answers, setAnswers] = useState({})
  const [status, setStatus] = useState("idle")
  const busy = useRef(false)
  async function finish() {
    if (busy.current) return
    busy.current = true
    setStatus("saving")
    try {
      await onComplete({ answers: Array.from({ length: 40 }, (_, i) => answers[i] ?? null) })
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

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }) }, [page, deadline, status])

  return <div lang="fr" dir="ltr" className="mx-auto max-w-3xl space-y-6 px-5 pt-32 pb-20 min-h-[65vh] text-[#22345a]">
    <h1 className="text-2xl font-bold">Test de niveau d’espagnol</h1>
    {!deadline ? <>
      <p>40 questions · 25 minutes · 4 enregistrements</p>
      <p>Choisissez une seule réponse par question. Vérifiez le son avant de commencer. Vos réponses seront envoyées automatiquement à la fin des 25 minutes.</p>
      <button className={button} onClick={() => setDeadline(Date.now() + 1500000)}>Commencer</button>
    </> : status === "done" ? <p role="status">Merci ! Vos réponses ont bien été enregistrées. Notre équipe vous contactera pour la suite de votre inscription.</p>
      : status === "error" ? <div role="alert">Impossible d’enregistrer vos réponses. <button className={button} onClick={finish}>Réessayer</button></div>
      : status === "saving" ? <p>Enregistrement en cours…</p> : <>
        <div className="sticky top-20 z-10 flex justify-between rounded-xl bg-blue-50 p-4 font-bold">
          <h2>{titles[page]} · {page + 1}/4</h2>
          <span role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
        </div>
        {pages[page].map(section => <section lang="es" key={section.offset} className="space-y-9 pt-4">
        {page >= 2 && <h3 className="text-xl font-bold">{section.title || "Audio " + section.audio}</h3>}
        {section.text && <p className="rounded-xl bg-blue-50 p-5 leading-7">{section.text}</p>}
        {section.audio && <audio key={section.audio} controls preload="metadata" className="w-full" src={`/audio/spanish-adults/${section.audio}.mp3`} />}
        {section.questions.map(([prompt, correct, ...options], index) => {
          const id = section.offset + index
          options.splice(Number(positions[id]), 0, correct)
          return <fieldset key={id}>
            <legend className="mb-4 font-semibold">{id + 1}. {prompt}</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {options.map(value => <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border p-3 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50">
                <input type="radio" name={String(id)} checked={answers[id] === value}
                  onChange={() => Date.now() < deadline && setAnswers({ ...answers, [id]: value })} />
                {value}
              </label>)}
            </div>
          </fieldset>
        })}
        </section>)}
        <div className="flex justify-between pt-6">
          <button disabled={!page} className="disabled:invisible" onClick={() => setPage(page - 1)}>Précédent</button>
          {page === pages.length - 1 ? <button className={button} onClick={finish}>Envoyer mes réponses</button>
            : <button className={button} onClick={() => setPage(page + 1)}>Suivant</button>}
        </div>
      </>}
  </div>
}
