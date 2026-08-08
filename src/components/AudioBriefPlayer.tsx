import { useState, useEffect } from "react";
import { Play, Pause, Volume2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AudioBriefPlayerProps {
  toolName: string;
  shortDescription: string;
}

export function AudioBriefPlayer({ toolName, shortDescription }: AudioBriefPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechSynth, setSpeechSynth] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const textToRead = `${toolName}. ${shortDescription}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      setSpeechSynth(utterance);
    }

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [toolName, shortDescription]);

  const togglePlay = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsPlaying(!isPlaying);
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      window.speechSynthesis.cancel();
      if (speechSynth) {
        window.speechSynthesis.speak(speechSynth);
        setIsPlaying(true);
      } else {
        setIsPlaying(true);
        setTimeout(() => setIsPlaying(false), 5000);
      }
    }
  };

  return (
    <div className="glow-ring inline-flex w-full items-center justify-between gap-4 rounded-full border border-primary/40 bg-card/90 px-4 py-2.5 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          onClick={togglePlay}
          className="size-9 rounded-full bg-primary font-bold text-primary-foreground shadow transition-transform hover:scale-105"
          aria-label={isPlaying ? "Pause audio brief" : "Play audio brief"}
        >
          {isPlaying ? <Pause className="size-4" /> : <Play className="size-4 ml-0.5" />}
        </Button>

        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-primary" />
            <span className="text-xs font-bold text-foreground">30-Second AI Audio Brief</span>
          </div>
          <p className="text-[11px] text-muted-foreground">Listen to concise product summary</p>
        </div>
      </div>

      {/* Animated Waveform Bars */}
      <div className="flex items-center gap-1 px-2">
        {[40, 75, 30, 90, 60, 100, 45, 80, 50, 70, 35].map((height, idx) => (
          <span
            key={idx}
            className={`w-1 rounded-full bg-primary transition-all duration-300 ${
              isPlaying ? "animate-pulse" : "opacity-40"
            }`}
            style={{
              height: isPlaying ? `${Math.max(10, height * (idx % 2 === 0 ? 1 : 0.6))}px` : "8px",
              animationDelay: `${idx * 80}ms`,
            }}
          />
        ))}
      </div>

      <div className="hidden sm:flex items-center gap-1 text-xs text-primary font-semibold">
        <Volume2 className="size-4" />
        <span>0:30</span>
      </div>
    </div>
  );
}
