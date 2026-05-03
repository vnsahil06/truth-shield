import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, X, AlertTriangle } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import AnalysisView from "@/components/AnalysisView";
import EnsembleResults from "@/components/EnsembleResults";
import CybercrimeReportModal from "@/components/CybercrimeReportModal";
import { analyzeMedia } from "@/lib/detection-service";
import type { MediaType, EnsembleResult } from "@/lib/detection-service";

type AppState = "upload" | "analyzing" | "result";

const Index = () => {
  const login = () => {
  window.location.href = "http://localhost:3000/login";
};
  const [state, setState] = useState<AppState>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<EnsembleResult | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [progress, setProgress] = useState(0);
  const [isBlurred, setIsBlurred] = useState(true);
  const [showReport, setShowReport] = useState(false);

  const handleFile = useCallback(async (f: File, type: MediaType) => {
    setFile(f);
    setMediaType(type);
    setProgress(0);
    setIsBlurred(true);

    const url = URL.createObjectURL(f);
    setPreview(url);
    setState("analyzing");

    try {
      const res = await analyzeMedia(f, type, (pct) => setProgress(pct));
      setResult(res);
      setState("result");
    } catch (err) {
      console.error("Analysis failed:", err);
      setState("upload");
    }
  }, []);

  const reset = () => {
    setState("upload");
    setFile(null);
    setPreview(null);
    setResult(null);
    setProgress(0);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: "linear-gradient(hsl(175 80% 50%) 1px, transparent 1px), linear-gradient(90deg, hsl(175 80% 50%) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
       <header className="border-b border-border/50 px-6 py-4">
  <div className="max-w-5xl mx-auto flex items-center justify-between">

    {/* LEFT */}
    <div className="flex items-center gap-3">
      <div className="relative">
        <Shield className="w-8 h-8 text-primary" />
        <div className="absolute inset-0 blur-lg bg-primary/30" />
      </div>
      <h1 className="font-display text-xl font-bold tracking-tight">
        <span className="text-primary">Truth </span>
        <span>Shield</span>
      </h1>
    </div>

    {/* RIGHT */}
    <button
      onClick={() => window.location.href = "http://localhost:3000/login"}
      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
    >
      Login
    </button>

  </div>
</header>

        {/* Main */}
        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-3xl">
            <AnimatePresence mode="wait">
              {state === "upload" && (
                <motion.div key="upload" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <div className="text-center mb-10">
                    <h2 className="font-display text-4xl font-bold mb-3">
                      Detect <span className="text-primary text-glow">AI-Generated</span> Media
                    </h2>
                    <p className="text-muted-foreground text-lg">
                      Upload a photo, video, or audio file to analyze its authenticity
                    </p>
                  </div>
                  <UploadZone onFile={handleFile} />
                </motion.div>
              )}
              {state === "analyzing" && (
                <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <AnalysisView
                    preview={preview}
                    fileName={file?.name || ""}
                    mediaType={mediaType}
                    progress={progress}
                  />
                </motion.div>
              )}
              {state === "result" && result && (
                <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <EnsembleResults
                    result={result}
                    isBlurred={isBlurred}
                    onToggleBlur={() => setIsBlurred((b) => !b)}
                  />
                  {/* Report Cybercrime */}
                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={() => setShowReport(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive hover:bg-destructive/20 transition-colors text-sm font-medium"
                    >
                      <Shield className="w-4 h-4" />
                      Report Cyber Crime
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        <footer className="border-t border-border/30 px-6 py-4 text-center">
          <p className="text-xs text-muted-foreground font-mono-code">
            Ensemble AI Detection • XceptionNet + EfficientNet-B4 + Vision Transformer
          </p>
        </footer>
      </div>

      <CybercrimeReportModal open={showReport} onClose={() => setShowReport(false)} />
    </div>
  );
};

export default Index;
