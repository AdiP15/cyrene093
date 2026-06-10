import React, { useState, useEffect, useRef } from 'react';
import YouTube from 'react-youtube';

const morseAlphabet = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
  'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
  'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
  'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
  'Y': '-.--', 'Z': '--..'
};

const savedLyricsData = [
  { time: 59, text: "♪ (Intro Musik)" },
  { time: 65, text: "Once upon a time" },
  { time: 69, text: "Morning glow, scattered light" },
  { time: 72, text: "Shone on you and I" },
  { time: 76, text: "In fading poems, frozen rhymes" },
  { time: 79, text: "Our traces on the breeze" },
  { time: 83, text: "Whispers of past revelry" },
  { time: 87, text: "Please let me linger for now" },
  { time: 90, text: "Enveloped in your sound" },
  { time: 96, text: "Love on the page" },
  { time: 99, text: "It's the ink our story's penned" },
  { time: 102, text: "No matter how it ends, I'd do it all again" },
  { time: 109, text: "Oh, stay true" },
  { time: 111, text: "Blossom as spring renews" },
  { time: 114, text: "Dream in colors, every hue" },
  { time: 117, text: "Tomorrow's heights, to tomorrow's life" },
  { time: 119, text: "I'll walk in step beside you" },
  { time: 123, text: "So, stay true" },
  { time: 126, text: "Thaw wintеr's rime anew" },
  { time: 129, text: "Woven mеmories your boon" },
  { time: 134, text: "And like a melody, sing a song of reverie" },
  { time: 153, text: "(Ha, ha, ha-ah)" },
  { time: 156, text: "(Ha, ha, ha-ah, ah)" },
  { time: 169, text: "Please, stay true" },
  { time: 172, text: "Cherish our memory" },
  { time: 175, text: "Go with love, your heart's your key" },
  { time: 178, text: "As rivers flow, oh, as gardens grow" },
  { time: 180, text: "I hope you bloom in beauty" },
  { time: 184, text: "See you soon, after the end of time" },
  { time: 189, text: "In the melted frost and rime" },
  { time: 198, text: "Oh, stay true" },
  { time: 200, text: "Blossom as spring renews" },
  { time: 203, text: "Dream in colors, every hue" },
  { time: 206, text: "Tomorrow's heights, to tomorrow's life" },
  { time: 208, text: "I'll walk in step beside you" },
  { time: 212, text: "Now, stay true" },
  { time: 214, text: "Thaw winter's rime anew" },
  { time: 218, text: "Woven memories your boon" },
  { time: 223, text: "And like a melody, sing our reverie" },
  { time: 230, text: "And in our memory" },
  { time: 232, text: "Pen the end of our journey" },
  { time: 235, text: "♪ (Outro)" }
];

function Typewriter({ text, delay = 50 }) {
  const [currentText, setCurrentText] = useState('');

  useEffect(() => {
    let i = 0;
    const intervalId = setInterval(() => {
      setCurrentText(text.slice(0, i + 1));
      i++;
      if (i === text.length) {
        clearInterval(intervalId);
      }
    }, delay);
    return () => clearInterval(intervalId);
  }, [text, delay]);

  return <span>{currentText}</span>;
}

function App() {
  const [appState, setAppState] = useState('boot'); // boot, morse, ready
  const [morseData, setMorseData] = useState({ morse: '', text: '' });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeLyricIndex, setActiveLyricIndex] = useState(0);

  const playerRef = useRef(null);

  const playMorseCodeSequence = async () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const dotDuration = 80;

    const playBeep = (duration) => {
      return new Promise(resolve => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 600;

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.01);
        gain.gain.setValueAtTime(0.5, ctx.currentTime + duration / 1000 - 0.01);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration / 1000);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + duration / 1000);

        setTimeout(resolve, duration);
      });
    };

    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const text = "SEE YOU TOMORROW";
    let displayedMorse = "";
    let displayedText = "";

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === ' ') {
        displayedMorse += "  ";
        displayedText += " ";
        setMorseData({ morse: displayedMorse, text: displayedText });
        await wait(dotDuration * 7);
        continue;
      }

      const code = morseAlphabet[char];
      displayedText += char;

      for (let j = 0; j < code.length; j++) {
        const symbol = code[j];
        displayedMorse += symbol;
        setMorseData({ morse: displayedMorse, text: displayedText });

        if (symbol === '.') {
          await playBeep(dotDuration);
        } else {
          await playBeep(dotDuration * 3);
        }

        await wait(dotDuration);
      }

      displayedMorse += " ";
      setMorseData({ morse: displayedMorse, text: displayedText });
      await wait(dotDuration * 3);
    }

    await wait(1500);
    setAppState('ready');
    if (playerRef.current) {
      playerRef.current.playVideo();
    }
  };

  useEffect(() => {
    const handleInteract = () => {
      if (appState === 'boot') {
        setAppState('morse');
        playMorseCodeSequence();
      }
    };

    if (appState === 'boot') {
      window.addEventListener('keydown', handleInteract);
      window.addEventListener('click', handleInteract);
    }
    return () => {
      window.removeEventListener('keydown', handleInteract);
      window.removeEventListener('click', handleInteract);
    };
  }, [appState]);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        if (playerRef.current) {
          const time = playerRef.current.getCurrentTime();
          setCurrentTime(time);

          // Find current lyric index
          const newIndex = savedLyricsData.findIndex((lyric, index) => {
            const nextLyric = savedLyricsData[index + 1];
            return time >= lyric.time && (!nextLyric || time < nextLyric.time);
          });

          if (newIndex !== -1 && newIndex !== activeLyricIndex) {
            setActiveLyricIndex(newIndex);
          }
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeLyricIndex]);

  const opts = {
    height: '200',
    width: '200',
    playerVars: {
      autoplay: 0,
      controls: 0,
      playsinline: 1,
      start: 59,
    },
  };

  const onReady = (event) => {
    playerRef.current = event.target;
  };

  const onStateChange = (event) => {
    if (event.data === YouTube.PlayerState.PLAYING) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePlay = () => {
    if (playerRef.current) {
      playerRef.current.playVideo();
    }
  };

  return (
    <div className="min-h-screen w-full overflow-hidden bg-black flex items-center justify-center p-4 md:p-8 font-sans text-slate-100 relative">
      <div className="fixed top-0 left-0 w-1 h-1 opacity-0 pointer-events-none -z-50 overflow-hidden">
        <YouTube
          videoId="LB_65-rOYYo"
          opts={opts}
          onReady={onReady}
          onStateChange={onStateChange}
        />
      </div>

      {appState === 'boot' && (
        <div className="text-green-500 font-mono w-full max-w-3xl text-left animate-fade-in p-4 md:p-8 border border-green-900/50 rounded bg-green-950/10 shadow-[0_0_30px_rgba(34,197,94,0.05)] cursor-pointer text-sm md:text-base">
          <p className="mb-1 md:mb-2">Booting system...</p>
          <p className="mb-1 md:mb-2">Memory test: 640K OK</p>
          <p className="mb-1 md:mb-2">Loading audio interface... OK</p>
          <p className="mb-6 md:mb-8">Establishing remote link...</p>
          <p className="text-base md:text-xl">
            <Typewriter text="Press any key or tap to continue" delay={50} />
            <span className="animate-pulse">_</span>
          </p>
        </div>
      )}

      {appState === 'morse' && (
        <div className="text-green-500 font-mono w-full max-w-5xl text-left p-4 md:p-8 border border-green-900/50 rounded bg-green-950/10 shadow-[0_0_30px_rgba(34,197,94,0.05)] overflow-hidden">
          <p className="text-base md:text-xl tracking-[0.1em] md:tracking-[0.2em] break-words whitespace-pre-wrap mb-4 font-bold min-h-[4rem] md:min-h-[3rem]">
            {morseData.morse}
            <span className="animate-pulse">_</span>
          </p>
          <p className="text-sm md:text-lg opacity-70 tracking-[0.1em] md:tracking-[0.3em] min-h-[2rem]">
            {morseData.text}
          </p>
        </div>
      )}

      {appState === 'ready' && (
        <div className="flex flex-col h-screen w-full justify-center items-center relative z-10 overflow-hidden">
          <div key={activeLyricIndex} className="animate-fade-in text-center px-4 w-full">
            <p className="text-2xl md:text-4xl lg:text-5xl font-light tracking-wide text-white leading-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] max-w-[90vw] mx-auto">
              {savedLyricsData[activeLyricIndex]?.text}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
