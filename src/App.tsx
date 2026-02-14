import { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  CloudRain,
  Volume2,
  Volume1,
  VolumeX,
  Heart,
  Sun,
  Moon,
  Sunset,
  Coffee,
  Send,
  Bot,
  User,
  Sparkles,
} from "lucide-react";
import "./App.css";
import { tracks } from "./data/tracks";

// Chat message interface
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

// Gemini API configuration - Replace with your API key
const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY || "YOUR_GEMINI_API_KEY_HERE";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// Time of day types
type TimeOfDay = "morning" | "day" | "evening" | "night";

interface TimeBackground {
  image: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

const timeBackgrounds: Record<TimeOfDay, TimeBackground> = {
  morning: {
    image: "/room-morning.png",
    label: "Morning",
    icon: <Coffee size={16} />,
    color: "#F5A623",
  },
  day: {
    image: "/room-day.png",
    label: "Day",
    icon: <Sun size={16} />,
    color: "#4B9DFF",
  },
  evening: {
    image: "/room-evening.png",
    label: "Evening",
    icon: <Sunset size={16} />,
    color: "#E85D4E",
  },
  night: {
    image: "/room-night.png",
    label: "Night",
    icon: <Moon size={16} />,
    color: "#7B68EE",
  },
};

// Gradient backgrounds for each time of day
const gradientBackgrounds: Record<TimeOfDay, string> = {
  morning: "/gradient-morning.png",
  day: "/gradient-day.png",
  evening: "/gradient-evening.png",
  night: "/gradient-night.png",
};

// Format time helper
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Get time of day based on hour
const getTimeOfDay = (hour: number): TimeOfDay => {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
};

// Retro Digital Clock Component
const RetroClock = () => {
  const [time, setTime] = useState(new Date());
  const [showColon, setShowColon] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      setShowColon((prev) => !prev);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const seconds = time.getSeconds().toString().padStart(2, "0");

  const Digit = ({ value }: { value: string }) => (
    <div className="digit-container">
      <span className="digit">{value}</span>
      <span className="digit-shadow">{value}</span>
    </div>
  );

  return (
    <div className="retro-clock">
      <div className="clock-frame">
        <div className="clock-display">
          <Digit value={hours[0]} />
          <Digit value={hours[1]} />
          <span className={`colon ${showColon ? "active" : ""}`}>:</span>
          <Digit value={minutes[0]} />
          <Digit value={minutes[1]} />
          <span className={`colon ${showColon ? "active" : ""}`}>:</span>
          <Digit value={seconds[0]} />
          <Digit value={seconds[1]} />
        </div>
        <div className="clock-label">LOCAL TIME</div>
      </div>
    </div>
  );
};

// Rain animation component
const RainCanvas = ({ enabled }: { enabled: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const drops: {
      x: number;
      y: number;
      speed: number;
      length: number;
      opacity: number;
    }[] = [];
    const dropCount = 150;

    for (let i = 0; i < dropCount; i++) {
      drops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: Math.random() * 15 + 10,
        length: Math.random() * 20 + 10,
        opacity: Math.random() * 0.3 + 0.1,
      });
    }

    let animationId: number;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drops.forEach((drop) => {
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 1, drop.y + drop.length);
        ctx.strokeStyle = `rgba(167, 179, 211, ${drop.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        drop.y += drop.speed;
        drop.x -= 0.5;

        if (drop.y > canvas.height) {
          drop.y = -drop.length;
          drop.x = Math.random() * canvas.width;
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="rain-canvas" />;
};

// Dynamic Background Component
const DynamicBackground = ({
  timeOfDay,
  useGradient,
}: {
  timeOfDay: TimeOfDay;
  useGradient: boolean;
}) => {
  const [prevImage, setPrevImage] = useState<string | null>(null);
  const getInitialImage = () =>
    useGradient
      ? gradientBackgrounds[timeOfDay]
      : timeBackgrounds[timeOfDay].image;
  const [currentImage, setCurrentImage] = useState(getInitialImage());
  const [showTransition, setShowTransition] = useState(false);

  // Get current background image based on mode and time
  const getBackgroundImage = (gradient: boolean, tod: TimeOfDay): string => {
    return gradient ? gradientBackgrounds[tod] : timeBackgrounds[tod].image;
  };

  useEffect(() => {
    const newImage = getBackgroundImage(useGradient, timeOfDay);
    if (newImage !== currentImage) {
      setPrevImage(currentImage);
      setCurrentImage(newImage);
      setShowTransition(true);

      const timer = setTimeout(() => {
        setShowTransition(false);
        setPrevImage(null);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [timeOfDay, currentImage, useGradient]);

  // Update current image when switching modes
  useEffect(() => {
    setCurrentImage(getBackgroundImage(useGradient, timeOfDay));
  }, [useGradient, timeOfDay]);

  return (
    <div className="dynamic-background">
      {/* Previous image (fading out) */}
      {prevImage && showTransition && (
        <div
          className="bg-layer bg-fade-out"
          style={{ backgroundImage: `url(${prevImage})` }}
        />
      )}

      {/* Current image (fading in) */}
      <div
        className={`bg-layer ${useGradient ? "gradient-bg-mode" : ""} ${showTransition ? "bg-fade-in" : ""}`}
        style={{ backgroundImage: `url(${currentImage})` }}
      />

      {/* Time-based overlay (only for room mode) */}
      {!useGradient && <div className={`time-overlay ${timeOfDay}`} />}

      {/* Vignette */}
      <div className={`time-overlay ${timeOfDay}`} />

      {/* Vignette */}
      <div className="bg-vignette" />
    </div>
  );
};

// Main App Component
function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [rainEnabled, setRainEnabled] = useState(true);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [likedTracks, setLikedTracks] = useState<Set<number>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [showVinyl, setShowVinyl] = useState(false);
  const [useGradientBg, setUseGradientBg] = useState(false);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hey there! I'm Jesse, your lo-fi companion. What are you working on today?",
      timestamp: new Date(),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Time-based background state
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("night");
  const [currentHour, setCurrentHour] = useState(new Date().getHours());

  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = tracks[currentTrackIndex];
  const timeData = timeBackgrounds[timeOfDay];

  // Initialize time of day
  useEffect(() => {
    const hour = new Date().getHours();
    setCurrentHour(hour);
    setTimeOfDay(getTimeOfDay(hour));
  }, []);

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const hour = now.getHours();

      if (hour !== currentHour) {
        setCurrentHour(hour);
        const newTimeOfDay = getTimeOfDay(hour);

        if (newTimeOfDay !== timeOfDay) {
          setTimeOfDay(newTimeOfDay);
        }
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [currentHour, timeOfDay]);

  // Load animation
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Audio control
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  // Volume control
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Progress tracking
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      if (repeatEnabled) {
        audio.currentTime = 0;
        audio.play();
      } else {
        handleNext();
      }
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [repeatEnabled]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = useCallback(() => {
    if (shuffleEnabled) {
      const nextIndex = Math.floor(Math.random() * tracks.length);
      setCurrentTrackIndex(nextIndex);
    } else {
      setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    }
    setCurrentTime(0);
  }, [shuffleEnabled]);

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setCurrentTime(0);
  };

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * currentTrack.duration;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const toggleLike = (trackId: number) => {
    setLikedTracks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(trackId)) {
        newSet.delete(trackId);
      } else {
        newSet.add(trackId);
      }
      return newSet;
    });
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;

      switch (e.code) {
        case "Space":
          e.preventDefault();
          handlePlayPause();
          break;
        case "ArrowRight":
          handleNext();
          break;
        case "ArrowLeft":
          handlePrev();
          break;
        case "KeyR":
          setRainEnabled((prev) => !prev);
          break;
        case "KeyM":
          setIsMuted((prev) => !prev);
          break;
        case "KeyL":
          toggleLike(currentTrack.id);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentTrack.id]);

  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  // Send message to Jesse (Gemini API)
  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: chatInput.trim(),
      timestamp: new Date(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      // Check if API key is configured
      if (GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
        // Demo mode - simulate response
        setTimeout(() => {
          const demoResponses = [
            "That's interesting! What kind of music are you in the mood for?",
            "I love that! The lo-fi vibes are perfect for focusing.",
            "Tell me more about what you're working on!",
            "Have you tried the rain sounds? They really help with concentration.",
            "That's awesome! Keep going, you're doing great!",
          ];
          const randomResponse =
            demoResponses[Math.floor(Math.random() * demoResponses.length)];

          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: randomResponse,
            timestamp: new Date(),
          };
          setChatMessages((prev) => [...prev, assistantMessage]);
          setIsChatLoading(false);
        }, 1500);
        return;
      }

      // Real Gemini API call
      console.log("Sending request to Gemini API...");
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are Jesse, a friendly lo-fi music companion. You're chatting with someone who's listening to lo-fi music. Be casual, supportive, and keep responses brief (1-2 sentences). The user says: ${userMessage.content}`,
                },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(
          "Gemini API Error:",
          response.status,
          response.statusText,
          errorData,
        );
        throw new Error(
          `API request failed: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();
      console.log("Gemini API Response:", data);

      const assistantContent =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "I'm here to keep you company!";

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: assistantContent,
        timestamp: new Date(),
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error details:", error);
      let errorMessageContent =
        "Oops, I'm having trouble connecting. Try again in a moment!";

      if (error instanceof Error) {
        // Check for common issues
        if (error.message.includes("400")) {
          errorMessageContent =
            "It seems like there's an issue with the request (400).";
        } else if (error.message.includes("403")) {
          errorMessageContent =
            "Access denied (403). Please check your API Key.";
        }
      }
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: errorMessageContent,
        timestamp: new Date(),
      };
      setChatMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Grain overlay */}
      <div className="grain-overlay" />

      {/* Dynamic Background */}
      <DynamicBackground timeOfDay={timeOfDay} useGradient={useGradientBg} />

      {/* Rain animation */}
      <RainCanvas enabled={rainEnabled} />

      {/* Audio element */}
      <audio ref={audioRef} src={currentTrack.audioUrl} preload="metadata" />

      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-6 py-5 flex justify-between items-center transition-all duration-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}
      >
        <div className="font-display text-xl font-bold tracking-widest text-white">
          <span className="glow-text">LOFI</span> RADIO
        </div>
        <div className="flex items-center gap-4">
          {/* Time of Day Indicator */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all"
              style={{
                background: `rgba(${parseInt(timeData.color.slice(1, 3), 16)}, ${parseInt(timeData.color.slice(3, 5), 16)}, ${parseInt(timeData.color.slice(5, 7), 16)}, 0.2)`,
                border: `1px solid ${timeData.color}40`,
                color: timeData.color,
              }}
            >
              {timeData.icon}
              <span className="hidden sm:inline">{timeData.label}</span>
            </div>

            {/* Background Toggle Button */}
            <button
              onClick={() => setUseGradientBg(!useGradientBg)}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                useGradientBg
                  ? "bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 shadow-lg shadow-purple-500/30"
                  : "bg-[rgba(75,157,255,0.15)] border border-[rgba(75,157,255,0.3)] hover:bg-[rgba(75,157,255,0.25)]"
              }`}
              title={
                useGradientBg
                  ? "Switch to room view"
                  : "Switch to gradient view"
              }
            >
              <div
                className={`w-3 h-3 rounded-full transition-all ${
                  useGradientBg ? "bg-white/80" : "bg-[#4B9DFF]"
                }`}
              />
            </button>
          </div>

          <button
            onClick={() => setRainEnabled(!rainEnabled)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              rainEnabled
                ? "bg-[rgba(75,157,255,0.2)] text-[#4B9DFF] border border-[rgba(75,157,255,0.4)]"
                : "bg-[rgba(75,157,255,0.08)] text-[#A7B3D3] border border-[rgba(75,157,255,0.2)]"
            }`}
          >
            <CloudRain size={16} />
            <span className="hidden sm:inline">Rain</span>
          </button>
          <a
            href="https://www.paypal.com/donate/?business=treycwong@gmail.com&no_recurring=0&item_name=Support+Lofi+Radio&currency_code=USD"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all bg-[rgba(0,212,170,0.15)] text-[#00D4AA] border border-[rgba(0,212,170,0.3)] hover:bg-[rgba(0,212,170,0.25)] hover:border-[rgba(0,212,170,0.5)]"
          >
            <span>♥</span>
            <span className="hidden sm:inline">Donate</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-24">
        {/* Retro Digital Clock */}
        <div
          className={`mb-8 transition-all duration-700 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-8"
          }`}
          style={{ transitionDelay: "100ms" }}
        >
          <RetroClock />
        </div>

        {/* Device Frame */}
        <div
          className={`device-frame w-full max-w-4xl transition-all duration-1000 ${
            loaded
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-20 scale-95"
          }`}
          style={{ transitionDelay: "200ms" }}
        >
          {/* Display Panel */}
          <div
            className={`display-panel m-6 p-6 flex flex-col md:flex-row gap-6 transition-all duration-700 ${
              loaded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"
            }`}
            style={{ transitionDelay: "400ms" }}
          >
            {/* Album Art / Vinyl Toggle */}
            <div
              className={`relative flex-shrink-0 transition-all duration-700 ${
                loaded ? "opacity-100 scale-100" : "opacity-0 scale-90"
              }`}
              style={{ transitionDelay: "500ms" }}
            >
              <div
                className="relative cursor-pointer group"
                onClick={() => setShowVinyl(!showVinyl)}
                title={showVinyl ? "Show album art" : "Show vinyl record"}
              >
                {/* Album Art */}
                <img
                  src={currentTrack.cover}
                  alt={currentTrack.title}
                  className={`album-art w-48 h-48 md:w-56 md:h-56 object-cover transition-all duration-500 ${
                    showVinyl ? "opacity-0 scale-90" : "opacity-100 scale-100"
                  }`}
                />

                {/* Vinyl Record */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
                    showVinyl
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-110 pointer-events-none"
                  }`}
                >
                  <div
                    className={`vinyl-record-container ${isPlaying ? "spinning" : ""}`}
                  >
                    <img
                      src="/vinyl-record.png"
                      alt="Vinyl Record"
                      className="w-48 h-48 md:w-56 md:h-56 object-contain drop-shadow-2xl"
                    />
                  </div>
                </div>

                {/* Hover hint */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs text-white font-medium">
                    {showVinyl ? "Show Art" : "Show Vinyl"}
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLike(currentTrack.id);
                }}
                className={`absolute top-3 right-3 p-2 rounded-full transition-all z-10 ${
                  likedTracks.has(currentTrack.id)
                    ? "bg-[rgba(75,157,255,0.3)] text-[#4B9DFF]"
                    : "bg-[rgba(0,0,0,0.5)] text-[#A7B3D3] hover:text-white"
                }`}
              >
                <Heart
                  size={16}
                  fill={likedTracks.has(currentTrack.id) ? "#4B9DFF" : "none"}
                />
              </button>
            </div>

            {/* Track Info */}
            <div
              className={`flex-1 flex flex-col justify-center transition-all duration-700 ${
                loaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
              }`}
              style={{ transitionDelay: "600ms" }}
            >
              <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-wide mb-2">
                {currentTrack.title}
              </h1>
              <p className="text-[#A7B3D3] text-lg mb-1">
                {currentTrack.artist}
              </p>
              <p className="text-[#A7B3D3] text-sm opacity-70 mb-6">
                {currentTrack.album}
              </p>

              {/* Progress Bar */}
              <div className="mb-3">
                <div
                  className="progress-bar w-full"
                  onClick={handleProgressClick}
                >
                  <div
                    className="progress-fill"
                    style={{
                      width: `${(currentTime / currentTrack.duration) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Time */}
              <div className="flex justify-between text-xs font-mono text-[#A7B3D3] mb-6">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(currentTrack.duration)}</span>
              </div>

              {/* Volume Control */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-[#A7B3D3] hover:text-white transition-colors p-2 rounded-full hover:bg-[rgba(75,157,255,0.1)]"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX size={20} />
                  ) : volume < 0.5 ? (
                    <Volume1 size={20} />
                  ) : (
                    <Volume2 size={20} />
                  )}
                </button>
                <div className="volume-control flex-1 max-w-40">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      setIsMuted(false);
                    }}
                    className="volume-slider"
                  />
                  <div className="volume-levels">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#A7B3D3] w-8 text-right">
                  {Math.round((isMuted ? 0 : volume) * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div
            className={`px-6 pb-6 transition-all duration-700 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: "700ms" }}
          >
            <div className="flex items-center justify-center gap-4 md:gap-6">
              {/* Shuffle */}
              <button
                onClick={() => setShuffleEnabled(!shuffleEnabled)}
                className={`control-btn w-10 h-10 md:w-12 md:h-12 ${shuffleEnabled ? "text-[#4B9DFF]" : "text-[#A7B3D3]"}`}
                title="Shuffle"
              >
                <Shuffle size={18} />
              </button>

              {/* Previous */}
              <button
                onClick={handlePrev}
                className="control-btn w-12 h-12 md:w-14 md:h-14 text-white"
                title="Previous"
              >
                <SkipBack size={22} fill="currentColor" />
              </button>

              {/* Play/Pause */}
              <button
                onClick={handlePlayPause}
                className={`control-btn primary w-16 h-16 md:w-20 md:h-20 text-white ${isPlaying ? "" : "play-btn-pulse"}`}
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause size={28} fill="currentColor" />
                ) : (
                  <Play size={28} fill="currentColor" className="ml-1" />
                )}
              </button>

              {/* Next */}
              <button
                onClick={handleNext}
                className="control-btn w-12 h-12 md:w-14 md:h-14 text-white"
                title="Next"
              >
                <SkipForward size={22} fill="currentColor" />
              </button>

              {/* Repeat */}
              <button
                onClick={() => setRepeatEnabled(!repeatEnabled)}
                className={`control-btn w-10 h-10 md:w-12 md:h-12 ${repeatEnabled ? "text-[#4B9DFF]" : "text-[#A7B3D3]"}`}
                title="Repeat"
              >
                <Repeat size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Playlist - Now always visible below player */}
        <div
          className={`w-full max-w-4xl mt-6 transition-all duration-700 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{ transitionDelay: "800ms" }}
        >
          <div className="glass-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-white tracking-wide">
                PLAYLIST
              </h2>
              <span className="text-xs text-[#A7B3D3]">
                {tracks.length} tracks
              </span>
            </div>

            {/* Track List - Always show all 5 tracks */}
            <div className="space-y-1">
              {tracks.map((track, index) => (
                <div
                  key={track.id}
                  onClick={() => handleTrackSelect(index)}
                  className={`track-row ${index === currentTrackIndex ? "active" : ""}`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-xs font-mono text-[#A7B3D3] w-5 text-center">
                      {index + 1}
                    </span>
                    <img
                      src={track.cover}
                      alt={track.title}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${index === currentTrackIndex ? "text-[#4B9DFF]" : "text-white"}`}
                      >
                        {track.title}
                      </p>
                      <p className="text-xs text-[#A7B3D3] truncate">
                        {track.artist}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#A7B3D3]">
                      {formatTime(track.duration)}
                    </span>
                    {index === currentTrackIndex && isPlaying && (
                      <div className="flex items-end gap-0.5 h-4 w-6">
                        <span
                          className="w-1 bg-[#4B9DFF] animate-pulse"
                          style={{ height: "60%", animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1 bg-[#4B9DFF] animate-pulse"
                          style={{ height: "100%", animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1 bg-[#4B9DFF] animate-pulse"
                          style={{ height: "40%", animationDelay: "300ms" }}
                        />
                      </div>
                    )}
                    {index === currentTrackIndex && !isPlaying && (
                      <div className="w-6 flex justify-center">
                        <span className="w-2 h-2 rounded-full bg-[#4B9DFF]"></span>
                      </div>
                    )}
                    {index !== currentTrackIndex && <div className="w-6"></div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chatbox with Jesse */}
        <div
          className={`w-full max-w-4xl mt-6 transition-all duration-700 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{ transitionDelay: "850ms" }}
        >
          <div className="glass-card chat-card">
            {/* Chat Header */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[rgba(75,157,255,0.15)]">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4B9DFF] to-[#7B68EE] flex items-center justify-center">
                <Sparkles size={18} className="text-white" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-white tracking-wide">
                  Jesse
                </h2>
                <p className="text-xs text-[#A7B3D3]">
                  Your lo-fi AI companion
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                <span className="text-xs text-[#A7B3D3]">Online</span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="chat-messages space-y-3 mb-4 max-h-64 overflow-y-auto pr-2">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                      message.role === "assistant"
                        ? "bg-gradient-to-br from-[#4B9DFF] to-[#7B68EE]"
                        : "bg-[rgba(75,157,255,0.2)]"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <Bot size={14} className="text-white" />
                    ) : (
                      <User size={14} className="text-[#4B9DFF]" />
                    )}
                  </div>
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                      message.role === "assistant"
                        ? "bg-[rgba(75,157,255,0.1)] text-white rounded-tl-sm"
                        : "bg-[rgba(75,157,255,0.2)] text-white rounded-tr-sm"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4B9DFF] to-[#7B68EE] flex items-center justify-center">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="bg-[rgba(75,157,255,0.1)] px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                    <span
                      className="w-2 h-2 bg-[#4B9DFF] rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    ></span>
                    <span
                      className="w-2 h-2 bg-[#4B9DFF] rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    ></span>
                    <span
                      className="w-2 h-2 bg-[#4B9DFF] rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    ></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Talk to Jesse..."
                className="chat-input flex-1"
                disabled={isChatLoading}
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isChatLoading}
                className="chat-send-btn"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

        {/* Reflection */}
        <div
          className={`device-frame w-full max-w-4xl reflection mt-6 transition-all duration-1000 ${
            loaded ? "opacity-20" : "opacity-0"
          }`}
          style={{ transitionDelay: "900ms" }}
        >
          <div className="display-panel m-6 p-6 flex flex-col md:flex-row gap-6 opacity-50">
            <div className="w-48 h-48 md:w-56 md:h-56 bg-[rgba(75,157,255,0.1)] rounded-xl" />
            <div className="flex-1 space-y-4">
              <div className="h-8 bg-[rgba(75,157,255,0.1)] rounded w-3/4" />
              <div className="h-5 bg-[rgba(75,157,255,0.08)] rounded w-1/2" />
              <div className="h-4 bg-[rgba(75,157,255,0.06)] rounded w-1/3" />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center">
        <p className="text-xs text-[#A7B3D3] opacity-50">Tune out. Drop in.</p>
      </footer>
    </div>
  );
}

export default App;
