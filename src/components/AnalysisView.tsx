import { motion } from "framer-motion";
import { Shield, Loader2 } from "lucide-react";
import type { MediaType } from "@/lib/detection-service";

interface AnalysisViewProps {
  preview: string | null;
  fileName: string;
  mediaType: MediaType;
  progress: number;
}

const IMAGE_STEPS = [
  "Preprocessing media…",
  "Running XceptionNet inference…",
  "Running EfficientNet-B4 inference…",
  "Running Vision Transformer inference…",
  "Aggregating ensemble predictions…",
  "Generating authenticity report…",
];

const AUDIO_STEPS = [
  "Extracting audio features…",
  "Analyzing spectrogram patterns…",
  "Detecting synthetic voice artifacts…",
  "Running ensemble inference…",
  "Aggregating predictions…",
  "Generating authenticity report…",
];

const AnalysisView = ({ preview, fileName, mediaType, progress }: AnalysisViewProps) => {
  const steps = mediaType === "audio" ? AUDIO_STEPS : IMAGE_STEPS;
  const activeStep = Math.min(Math.floor((progress / 100) * steps.length), steps.length - 1);

  return (
    <div className="flex flex-col items-center gap-8">
      {preview && mediaType !== "audio" && (
        <div className="relative w-48 h-48 rounded-xl overflow-hidden border border-border">
          <img src={preview} alt="Analyzing" className="w-full h-full object-cover blur-lg" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute inset-x-0 h-0.5 bg-primary/80 animate-scan-line" />
          </div>
        </div>
      )}

      {preview && mediaType === "audio" && (
        <div className="w-full max-w-xs">
          <audio src={preview} className="w-full opacity-50" />
        </div>
      )}

      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6 text-primary animate-pulse-glow" />
        <span className="font-display text-xl font-semibold text-foreground">Analyzing</span>
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>

      <div className="w-full max-w-sm space-y-2">
        <div className="relative h-2 w-full rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground font-mono-code">
          <span>{progress}%</span>
          <span>{fileName}</span>
        </div>
      </div>

      <div className="w-full max-w-sm space-y-2">
        {steps.map((step, i) => (
          <motion.div
            key={step}
            className="flex items-center gap-3 py-1.5"
            initial={{ opacity: 0.3 }}
            animate={{ opacity: i <= activeStep ? 1 : 0.3 }}
          >
            <div className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-300 ${
              i < activeStep ? "bg-success" : i === activeStep ? "bg-primary animate-pulse-glow" : "bg-muted"
            }`} />
            <span className={`text-sm font-mono-code ${
              i <= activeStep ? "text-foreground" : "text-muted-foreground"
            }`}>
              {step}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisView;
