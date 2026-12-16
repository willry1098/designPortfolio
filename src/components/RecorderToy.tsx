import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX, Wind } from 'lucide-react';

/*
 * A small web version of the Alto Recorder Trainer's "Wait for me" mode, for the
 * workbench. Visitors cover the holes, blow, and the tune moves on only when the
 * note is right. The fingerings are the ones the app shows for these five notes.
 */

interface RecorderNote {
  letter: string;
  frequency: number;
  /** Which holes are covered: the thumb, then holes 1 to 7. */
  covered: number[];
  /** Height on the staff: 0 is the top line (F5), and each step down is 1. */
  staffStep: number;
}

interface MelodyNote {
  letter: string;
  beats: number;
}

const THUMB = 0;

const NOTES: Record<string, RecorderNote> = {
  C: { letter: 'C', frequency: 523.25, covered: [THUMB, 1, 2, 3], staffStep: 3 },
  D: { letter: 'D', frequency: 587.33, covered: [THUMB, 1, 2], staffStep: 2 },
  E: { letter: 'E', frequency: 659.26, covered: [THUMB, 1], staffStep: 1 },
  F: { letter: 'F', frequency: 698.46, covered: [THUMB, 2], staffStep: 0 },
  G: { letter: 'G', frequency: 783.99, covered: [2], staffStep: -1 },
};

// Ode to Joy, first line. Visitors play the first eight notes and hear the rest.
const MELODY: MelodyNote[] = [
  ...['E', 'E', 'F', 'G', 'G', 'F', 'E', 'D', 'C', 'C', 'D', 'E'].map((letter) => ({ letter, beats: 1 })),
  { letter: 'E', beats: 1.5 },
  { letter: 'D', beats: 0.5 },
  { letter: 'D', beats: 2 },
];
const PLAYABLE = 8;
const BEAT_SECONDS = 0.5;

// Positions in the 200x430 drawing
const HOLES = [
  { x: 42, y: 128, label: 'Thumb hole, on the back' },
  { x: 120, y: 140, label: 'Hole 1' },
  { x: 120, y: 182, label: 'Hole 2' },
  { x: 120, y: 224, label: 'Hole 3' },
  { x: 120, y: 272, label: 'Hole 4' },
  { x: 120, y: 314, label: 'Hole 5' },
  { x: 120, y: 354, label: 'Hole 6' },
  { x: 120, y: 394, label: 'Hole 7' },
];

const findNote = (covered: number[]): RecorderNote | undefined =>
  Object.values(NOTES).find(
    (note) => note.covered.length === covered.length && note.covered.every((hole) => covered.includes(hole))
  );

const RecorderToy: React.FC = () => {
  const [covered, setCovered] = useState<number[]>([]);
  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState('Tap the ringed holes, then blow.');
  const [soundOn, setSoundOn] = useState(true);
  const [listening, setListening] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const outputRef = useRef<GainNode | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      audioRef.current?.close();
      audioRef.current = null;
    };
  }, []);

  const finished = position >= PLAYABLE;
  const target = NOTES[MELODY[Math.min(position, MELODY.length - 1)].letter];
  const ready = !listening && !finished && findNote(covered) === target;

  const playTone = (frequency: number, seconds: number, delay = 0) => {
    if (!audioRef.current) {
      audioRef.current = new AudioContext();
      outputRef.current = audioRef.current.createGain();
      outputRef.current.connect(audioRef.current.destination);
    }
    const audio = audioRef.current;
    const output = outputRef.current;
    if (!output) return;
    audio.resume();
    output.gain.value = soundOn ? 1 : 0;

    // Mostly the fundamental plus a little of the next two harmonics: close enough to a recorder
    const start = audio.currentTime + 0.02 + delay;
    [0.16, 0.02, 0.012].forEach((level, index) => {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = frequency * (index + 1);
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(level, start + 0.04);
      volume.gain.setValueAtTime(level, start + seconds - 0.08);
      volume.gain.linearRampToValueAtTime(0, start + seconds);
      tone.connect(volume).connect(output);
      tone.start(start);
      tone.stop(start + seconds);
    });
  };

  const toggleSound = () => {
    if (outputRef.current) outputRef.current.gain.value = soundOn ? 0 : 1;
    setSoundOn(!soundOn);
  };

  const toggleHole = (hole: number) => {
    setCovered(covered.includes(hole) ? covered.filter((h) => h !== hole) : [...covered, hole]);
  };

  // Play the whole line, moving the fingers along with it
  const listen = (delaySeconds: number) => {
    setListening(true);
    let elapsed = delaySeconds;
    MELODY.forEach((melodyNote, index) => {
      const note = NOTES[melodyNote.letter];
      const seconds = melodyNote.beats * BEAT_SECONDS;
      playTone(note.frequency, seconds * 0.94, elapsed);
      timersRef.current.push(
        window.setTimeout(() => {
          setPosition(index);
          setCovered(note.covered);
        }, elapsed * 1000)
      );
      elapsed += seconds;
    });
    timersRef.current.push(
      window.setTimeout(() => {
        timersRef.current = [];
        setListening(false);
        setPosition(MELODY.length);
        setMessage('That\'s Ode to Joy. Want to play it yourself?');
      }, elapsed * 1000)
    );
  };

  const hearItFirst = () => {
    setMessage('Watch the fingers.');
    listen(0);
  };

  const restart = () => {
    setCovered([]);
    setPosition(0);
    setMessage('Tap the ringed holes, then blow.');
  };

  const blow = () => {
    const played = findNote(covered);
    if (played) playTone(played.frequency, 0.45);

    if (played !== target) {
      setMessage(
        played
          ? `You played ${played.letter}. This one is ${target.letter}.`
          : `That's not ${target.letter} yet. Tap the ringed holes.`
      );
      return;
    }

    const next = position + 1;
    if (next === PLAYABLE) {
      setPosition(next);
      setMessage('You\'ve got it. Here\'s the whole line.');
      listen(0.9);
      return;
    }
    setPosition(next);
    const nextNote = NOTES[MELODY[next].letter];
    setMessage(nextNote === target ? `Same again: ${nextNote.letter}.` : `Now ${nextNote.letter}.`);
  };

  return (
    <div className="grid grid-cols-[200px_minmax(0,1fr)] gap-x-4 md:gap-x-12 gap-y-4 md:grid-rows-[auto_1fr]">
      <div className="col-span-2 md:col-span-1 md:col-start-2">
        <Staff position={position} listening={listening} />
      </div>

      {/* The recorder */}
      <div className="relative w-[200px] h-[430px] md:col-start-1 md:row-start-1 md:row-span-2">
        <svg viewBox="0 0 200 430" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <path
            d="M106 12 Q120 0 134 12 L142 92 L147 108 L145 366 L149 376 L154 426 H86 L91 376 L95 366 L93 108 L98 92 Z"
            className="fill-warm-sand/50 stroke-deep-indigo"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path d="M111 52 h18 v12 l-9 7 l-9 -7 Z" className="fill-none stroke-deep-indigo/60" strokeWidth={2} />
          <path d="M64 128 H94" className="stroke-deep-indigo/50" strokeWidth={2} strokeDasharray="4 4" />
        </svg>
        {HOLES.map((hole, index) => {
          const isCovered = covered.includes(index);
          const needsChange = !listening && !finished && isCovered !== target.covered.includes(index);
          const isDouble = index >= 6;
          return (
            <button
              key={hole.label}
              type="button"
              disabled={listening || finished}
              aria-pressed={isCovered}
              aria-label={`${hole.label}${needsChange ? (isCovered ? ', uncover this one' : ', cover this one') : ''}`}
              onClick={() => toggleHole(index)}
              className="absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full"
              style={{ left: hole.x, top: hole.y }}
            >
              {needsChange && (
                <span className="absolute inset-0 rounded-full border-[3px] border-signal-blue motion-safe:animate-pulse" />
              )}
              <span
                className={`rounded-full border-2 border-deep-indigo transition-colors ${isDouble ? 'h-5 w-5' : 'h-7 w-7'} ${
                  isCovered ? 'bg-deep-indigo' : 'bg-white'
                }`}
              />
              {isDouble && (
                <span
                  className={`h-3 w-3 rounded-full border-2 border-deep-indigo transition-colors ${
                    isCovered ? 'bg-deep-indigo' : 'bg-white'
                  }`}
                />
              )}
            </button>
          );
        })}
        <span className="absolute left-0 top-[152px] w-[84px] text-center text-xs text-slate-gray">Thumb, on the back</span>
      </div>

      {/* Controls */}
      <div className="self-center md:self-start md:col-start-2">
        <p className="text-6xl md:text-7xl font-bold text-deep-indigo" aria-hidden="true">
          {finished && !listening ? '♪' : target.letter}
        </p>
        <p className="mt-2 min-h-[4.5rem] md:min-h-[3rem] text-slate-gray" aria-live="polite">{message}</p>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          {finished && !listening ? (
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-2 rounded-lg bg-signal-blue px-5 py-3 font-medium text-soft-white hover:bg-signal-blue/90"
            >
              <RotateCcw size={18} aria-hidden="true" />
              Play it
            </button>
          ) : (
            <button
              type="button"
              onClick={blow}
              disabled={listening}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-3 font-medium text-soft-white disabled:opacity-40 ${
                ready ? 'bg-signal-blue hover:bg-signal-blue/90' : 'bg-deep-indigo hover:bg-deep-indigo/90'
              }`}
            >
              <Wind size={18} aria-hidden="true" />
              Blow
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
            className="rounded-lg p-3 text-slate-gray hover:bg-slate-gray/10 hover:text-deep-indigo"
          >
            {soundOn ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
          </button>
        </div>
        {!listening && (position === 0 || finished) && (
          <button
            type="button"
            onClick={hearItFirst}
            className="mt-4 font-medium text-signal-blue hover:underline"
          >
            {finished ? 'Hear it again' : 'Hear it first'}
          </button>
        )}
      </div>
    </div>
  );
};

/** The tune on a staff. The current note gets a blue column, as it does in the app. */
const Staff: React.FC<{ position: number; listening: boolean }> = ({ position, listening }) => {
  const shown = listening ? MELODY : MELODY.slice(0, PLAYABLE);
  const spacing = 480 / shown.length;

  return (
    <svg
      viewBox="0 0 500 112"
      className="w-full max-w-xl"
      role="img"
      aria-label={`Ode to Joy: ${shown.map((note) => note.letter).join(' ')}`}
    >
      {position < shown.length && (
        <rect
          x={10 + position * spacing + spacing / 2 - 15}
          y={4}
          width={30}
          height={106}
          rx={6}
          className="fill-signal-blue/15"
        />
      )}
      {[0, 1, 2, 3, 4].map((line) => (
        <line key={line} x1={4} x2={496} y1={24 + line * 12} y2={24 + line * 12} className="stroke-deep-indigo/40" />
      ))}
      {shown.map((melodyNote, index) => {
        const x = 10 + index * spacing + spacing / 2;
        const y = 24 + NOTES[melodyNote.letter].staffStep * 6;
        const color = index < position ? 'tech-teal' : index === position ? 'signal-blue' : 'deep-indigo';
        const fill = { 'tech-teal': 'fill-tech-teal', 'signal-blue': 'fill-signal-blue', 'deep-indigo': 'fill-deep-indigo' }[color];
        const stroke = { 'tech-teal': 'stroke-tech-teal', 'signal-blue': 'stroke-signal-blue', 'deep-indigo': 'stroke-deep-indigo' }[color];
        const isHalf = melodyNote.beats === 2;
        return (
          <g key={index}>
            <line x1={x - 6.5} x2={x - 6.5} y1={y} y2={y + 38} strokeWidth={2} className={stroke} />
            {melodyNote.beats === 0.5 && (
              <path d={`M${x - 6.5} ${y + 38} q10 -8 7 -20`} strokeWidth={2} className={`fill-none ${stroke}`} />
            )}
            <ellipse
              cx={x}
              cy={y}
              rx={7.5}
              ry={5.5}
              strokeWidth={2}
              transform={`rotate(-18 ${x} ${y})`}
              className={isHalf ? `fill-white ${stroke}` : `${fill} ${stroke}`}
            />
            {melodyNote.beats === 1.5 && <circle cx={x + 13} cy={y - 3} r={2} className={fill} />}
            <text x={x} y={104} textAnchor="middle" className={`text-[14px] font-semibold ${fill}`}>
              {melodyNote.letter}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default RecorderToy;
