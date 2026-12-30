bus.connect(ctx.destination);
musicBus.current = bus;
const chords = [
  [261.63, 329.63, 392, 523.25],
  [220, 261.63, 329.63, 440],
  [174.61, 220, 261.63, 349.23],
  [196, 246.94, 293.66, 392],
];
let bar = 0;
const phrase = () => {
  const now = ctx.currentTime;
  const notes = chords[bar++ % chords.length];
  for (let i = 0; i < 8; i++) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + i * 0.6;
    oscillator.type = 'sine';
    oscillator.frequency.value = notes[i % 4] * (i > 3 ? 2 : 1);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.5, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 3.5);
    oscillator.connect(gain);
    gain.connect(bus);
    oscillator.start(start);
    oscillator.stop(start + 3.6);
