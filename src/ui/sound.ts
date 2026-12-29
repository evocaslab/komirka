/** Three quiet sounds, made on the spot. Off until the player turns them on. */
let audio: AudioContext | null = null

function note(frequency: number, at: number, length: number, volume: number, type: OscillatorType): void {
  if (audio === null) return
  const start = audio.currentTime + at
  const tone = audio.createOscillator()
  const level = audio.createGain()
  tone.type = type
  tone.frequency.setValueAtTime(frequency, start)
  level.gain.setValueAtTime(0, start)
  level.gain.linearRampToValueAtTime(volume, start + 0.008)
  level.gain.exponentialRampToValueAtTime(0.0001, start + length)
  tone.connect(level).connect(audio.destination)
  tone.start(start)
  tone.stop(start + length)
}

export function play(what: 'put' | 'close' | 'done', enabled: boolean): void {
  if (!enabled) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  if (what === 'put') {
    note(170 + Math.random() * 25, 0, 0.09, 0.2, 'triangle')
    note(510, 0, 0.035, 0.05, 'sine')
  } else if (what === 'close') {
    note(392, 0.05, 0.5, 0.1, 'sine')
    note(587, 0.14, 0.7, 0.09, 'sine')
  } else {
    ;[392, 494, 587, 784].forEach((f, i) => note(f, 0.25 + i * 0.11, 0.9, 0.08, 'sine'))
  }
}
