import { useState, useRef, useEffect } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface AudioPlayerProps {
  businessName: string;
  businessType: string;
  initials: string;
  waveformImage: string;
  audioSrc?: string;
}

export default function AudioPlayer({
  businessName,
  businessType,
  initials,
  waveformImage,
  audioSrc
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const waveformRef = useRef<HTMLDivElement>(null);
  const waveSurferRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!audioSrc || !waveformRef.current) return;

    // Initialize WaveSurfer instance
    waveSurferRef.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#E0E0E0',
      progressColor: '#0089DC',
      cursorColor: 'transparent',
      barWidth: 2,
      barRadius: 2,
      height: 30,
      // responsive: true,
      normalize: true,
      // partialRender: true,
      backend: 'MediaElement',
      // crossOrigin: 'anonymous'
    });


    waveSurferRef.current.load(audioSrc);

    const ws = waveSurferRef.current;

    const onReady = () => {
      setDuration(ws.getDuration());
    };

    const onAudioprocess = () => {
      setCurrentTime(ws.getCurrentTime());
    };

    const onFinish = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    ws.on('ready', onReady);
    ws.on('audioprocess', onAudioprocess);
    ws.on('finish', onFinish);

    return () => {
      ws.destroy();
    };
  }, [audioSrc]);

  const togglePlayPause = () => {
    const ws = waveSurferRef.current;
    if (!ws) return;

    ws.playPause();
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="bg-white rounded-[18px] border border-[#A8DEFF] p-6 h-[156px] flex flex-col justify-between hover:shadow-lg transition-shadow">

      {/* Business Info */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full border border-[#E5E5E5] bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center overflow-hidden">
          <span className="text-xs font-semibold text-blue-700">{initials}</span>
        </div>
        <div>
          <h3 className="text-[#171918] font-poppins text-[14px] font-[600] leading-[130%] text-left">
            {businessName}
          </h3>
          <p className="text-[#535353] font-poppins text-[12px] font-[400] leading-[140%] text-left">
            {businessType}
          </p>
        </div>
      </div>

      {/* Audio Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={togglePlayPause}
          className="w-8 h-8 bg-[#0089DC] rounded-full flex items-center justify-center hover:bg-[#0089DC]/90 transition-colors group"
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
        >
          {isPlaying ? (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="2" y="1" width="3" height="10" fill="white" />
              <rect x="7" y="1" width="3" height="10" fill="white" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 1L10 6L2 11V1Z" fill="white" />
            </svg>
          )}
        </button>

        {/* Waveform container */}
        <div className="flex-1 h-8 flex items-center relative">
          <div
            ref={waveformRef}
            className="w-full h-full"
          />
        </div>

        {/* Time */}
        {duration > 0 && (
          <span className="text-xs text-[#535353] font-poppins min-w-[30px]">
            {Math.floor(currentTime)}s
          </span>
        )}
      </div>
    </div>
  );
}
