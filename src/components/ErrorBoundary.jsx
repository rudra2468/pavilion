import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { document.getElementById('preloader')?.remove() }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="mx-auto max-w-sm p-8 text-center">
        <p className="font-bold">Pavilion stopped working.</p>
        <button className="btn mt-4" onClick={() => location.reload()}>Reload</button>
      </div>
    )
  }
}
