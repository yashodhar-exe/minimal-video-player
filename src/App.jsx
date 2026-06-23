import { useEffect, useState, useRef } from 'react';
import './App.css';
import exitIcon from './assets/exit.png';

function App() {
  const [videoSrc, setVideoSrc] = useState(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const videoRef = useRef(null);

  const [isIdle, setIsIdle] = useState(false);
  const [isOverVideo, setIsOverVideo] = useState(false);
  const timerRef = useRef(null);

  const showControls = isOverVideo && !isIdle;

  // Custom Cursor and Idle Logic
  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
      
      setIsIdle(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setIsIdle(true);
      }, 1000);
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, []);

  // Initial timer to hide cursor
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setIsIdle(true);
    }, 1000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Video playback initialization
  useEffect(() => {
    if (videoRef.current && videoSrc) {
      // Trying to play automatically, muted usually works better for autoplay
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.log("Autoplay prevented", err);
      });
    }
  }, [videoSrc]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleProgressClick = (e) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pos * videoRef.current.duration;
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`canvas ${isIdle ? 'hide-cursor' : ''}`}>
      {/* The Cursor Ball */}
      <div
        className={`cursor-ball ${isIdle ? 'hidden' : ''}`}
        style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      />

      {/* Video Container */}
      <div 
        className="video-container"
        onMouseEnter={() => setIsOverVideo(true)}
        onMouseLeave={() => setIsOverVideo(false)}
      >
        {!videoSrc ? (
          <label className="control-btn" style={{ cursor: 'pointer' }}>
            Upload Video
            <input
              type="file"
              accept="video/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setVideoSrc(URL.createObjectURL(file));
                }
              }}
            />
          </label>
        ) : (
          <>
            <video
              ref={videoRef}
              src={videoSrc}
              className="video-element"
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onClick={togglePlay}
              loop
            />

            {/* Controls Overlay */}
            <div className={`video-overlay ${!showControls ? 'hidden' : ''}`}>

              <button
                className="control-btn close-btn"
                onClick={() => setVideoSrc(null)}
              >
                <img src={exitIcon} alt="Close" className="close-icon" />
              </button>

              {/* Center Progress Bar and Buttons */}
              <div className="center-controls">
                <button className="control-btn" onClick={togglePlay}>{isPlaying ? 'Pause' : 'Play'}</button>
                <button className="control-btn" onClick={toggleMute}>{isMuted ? 'Unmute' : 'Mute'}</button>

                <div className="progress-container" onClick={handleProgressClick}>
                  <div className="progress-bar" style={{ width: `${progress}%` }}>
                    <span className="current-time">{formatTime(currentTime)}</span>
                  </div>
                </div>

                <span className="total-time">{formatTime(duration)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
