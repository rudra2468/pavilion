import { ListOrdered, Radio, User } from 'lucide-react'

const tabs = [['match', 'Matches', ListOrdered], ['live', 'Live', Radio], ['you', 'You', User]]

export default function TabBar({ tab, onChange }) {
  return (
    <nav aria-label="Sections" className="z-20 mx-auto grid w-full max-w-md shrink-0 grid-cols-3 border-t border-white/10 bg-[#0B1120] pb-[env(safe-area-inset-bottom)]">
      {tabs.map(([id, label, Icon]) => (
        <button key={id} onClick={() => onChange(id)} aria-current={tab === id ? 'page' : undefined}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs ${tab === id ? 'text-white' : 'text-gray-500'}`}>
          <Icon size={20} className={tab === id ? 'text-rose-500' : ''} />{label}
        </button>
      ))}
    </nav>
  )
}
