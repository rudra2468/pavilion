// National flags from the MIT-licensed flag-icons package. Emoji flags don't show on Windows.
import au from 'flag-icons/flags/4x3/au.svg'
import eng from 'flag-icons/flags/4x3/gb-eng.svg'
import india from 'flag-icons/flags/4x3/in.svg'
import lk from 'flag-icons/flags/4x3/lk.svg'
import za from 'flag-icons/flags/4x3/za.svg'

const flags = { India: india, Australia: au, England: eng, 'South Africa': za, 'Sri Lanka': lk }

// Age-group sides use their country's flag. Teams without one (e.g. leagues, later) show nothing.
export default function Flag({ team, className = 'h-4' }) {
  const src = flags[team.replace(/ U19$/, '')]
  return src ? <img src={src} alt="" className={`${className} aspect-[4/3] shrink-0 rounded-[3px] ring-1 ring-white/25`} /> : null
}
