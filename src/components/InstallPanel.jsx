import { Download } from 'lucide-react'
import { useInstall } from '../utils/useInstall.js'

export default function InstallPanel() {
  const { installed, ios, canPrompt, install } = useInstall()
  return (
    <section className="card">
      <h2 className="flex items-center gap-2 font-bold"><Download size={18} className="text-emerald-400" /> Get the app</h2>
      {installed ? (
        <p className="mt-2 text-sm text-gray-400">Pavilion is installed on this device.</p>
      ) : canPrompt ? (
        <button className="btn mt-3 w-full !bg-emerald-600" onClick={install}>Install Pavilion</button>
      ) : (
        <p className="mt-2 text-sm text-gray-400">
          {ios ? 'In Safari, tap Share, then "Add to Home Screen".' : 'Open your browser menu and choose "Install app" or "Add to Home screen". Some browsers don\'t support this.'}
        </p>
      )}
    </section>
  )
}
