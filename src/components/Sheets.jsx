import { useEffect, useRef } from 'react'

function Modal({ label, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose}
      className="m-auto max-h-[88vh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-6 text-gray-200 backdrop:bg-black/80">
      {children}
      <form method="dialog"><button className="btn mt-5 w-full !bg-gray-100 text-gray-900">{label === 'Welcome' ? 'Start watching' : 'Close'}</button></form>
    </dialog>
  )
}

export const Welcome = ({ onClose }) => (
  <Modal label="Welcome" onClose={onClose}>
    <img src="/icon.svg" alt="" className="h-12 w-12" />
    <h2 className="mt-4 text-2xl font-bold">Watch the match, not your phone</h2>
    <p className="mt-2 text-sm text-gray-400">Pavilion changes with the game, so what you need is already on screen.</p>
    <ul className="mt-4 space-y-3 text-sm">
      <li><b>Quiet overs:</b> crowd sound while the TV is muted.</li>
      <li><b>Ad breaks:</b> a 40-second eye rest and one question.</li>
      <li><b>Tight finishes:</b> a quick catch-up and one-tap reactions.</li>
    </ul>
    <p className="mt-4 text-xs text-gray-500">This preview uses simulated matches.</p>
  </Modal>
)

export const About = ({ onClose }) => (
  <Modal label="About and privacy" onClose={onClose}>
    <h2 className="text-xl font-bold">About and privacy</h2>
    <div className="mt-3 space-y-3 text-sm text-gray-300">
      <p>This is a preview. The matches, win chances and sponsor are simulated. Pavilion is not affiliated with any team, board, broadcaster or delivery app.</p>
      <p>Catch-ups, trivia and ritual verdicts send the match situation, and any ritual you type, to our server. When AI is switched on, they go on to Google's Gemini API. Don't type personal details. If you use the microphone, your browser sends your speech to its own speech service (Google, in Chrome) to turn it into text. Pavilion doesn't store the audio.</p>
      <p>If you sign in, your email, name and predictions are stored with Google Firebase, and your name and reactions are visible to others in your room. Otherwise they stay in your browser. The app keeps a copy of itself for offline use and has no ad trackers or analytics. Erase my data clears your name and predictions, not your login. The hosting provider may keep standard server logs.</p>
      <p>Delivery buttons open Swiggy or Zomato, which have their own privacy terms.</p>
    </div>
  </Modal>
)
