import { useState } from 'react'

// Square icon from public/brands/<id>.png beside the text. The text stays if the file is missing.
export default function PartnerButton({ id, name, href }) {
  const [missing, setMissing] = useState(false)
  return (
    <a className="btn !bg-white !px-2 text-gray-900" href={href} target="_blank" rel="noreferrer">
      {!missing && <img src={`/brands/${id}.png`} alt="" width="28" height="28" className="h-7 w-7 shrink-0 rounded-[22%] object-cover" onError={() => setMissing(true)} />}
      <span className="min-w-0 text-[13px] leading-tight">Order on {name}</span>
    </a>
  )
}
