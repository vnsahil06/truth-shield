/**
 * TruthShield Detection Service
 * 
 * API Contract for Custom ML Backend:
 * 
 * POST /detect
 * Content-Type: multipart/form-data
 * Body: { file: File, media_type: "image" | "video" | "audio" }
 * 
 * Expected Response:
 * {
 *   ensemble_score: number,        // 1-10 final authenticity score
 *   ai_probability: number,        // 0-100 percentage
 *   models: {
 *     xceptionnet:  { score: number, confidence: number, label: string },
 *     efficientnet: { score: number, confidence: number, label: string },
 *     vit:          { score: number, confidence: number, label: string }
 *   },
 *   agreement: "high" | "moderate" | "low",
 *   explanation: string,
 *   details: { label: string, value: string, flag: "safe" | "warning" | "danger" }[]
 * }
 */

export type MediaType = "image" | "video" | "audio";

export interface ModelResult {
  score: number;       // 1-10
  confidence: number;  // 0-100
  label: string;
}

export interface EnsembleResult {
  ensemble_score: number;
  ai_probability: number;
  models: {
    xceptionnet: ModelResult;
    efficientnet: ModelResult;
    vit: ModelResult;
  };
  agreement: "high" | "moderate" | "low";
  explanation: string;
  verdict: string;
  details: { label: string; value: string; flag: "safe" | "warning" | "danger" }[];
  fileName: string;
  fileType: string;
  mediaType: MediaType;
}

// Detection runs through Lovable Cloud edge function (proxies to Hive Moderation)

// Edge function endpoint (Lovable Cloud) — proxies to the ML backend (Hive Moderation)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const API_ENDPOINT = "http://127.0.0.1:8000/detect";

export async function analyzeMedia(
  file: File,
  mediaType: MediaType,
  onProgress?: (pct: number) => void
): Promise<EnsembleResult> {
  // If a custom API endpoint is configured, use it
  if (API_ENDPOINT) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("media_type", mediaType);

    const xhr = new XMLHttpRequest();
    
    return new Promise((resolve, reject) => {
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            resolve({ ...data, fileName: file.name, fileType: file.type, mediaType });
          } catch {
            reject(new Error("Invalid response from detection API"));
          }
        } else {
          reject(new Error(`Detection API error: ${xhr.status}`));
        }
      });

      xhr.addEventListener("error", () => reject(new Error("Network error connecting to detection API")));
      xhr.open("POST", API_ENDPOINT);
      const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
      if (anonKey) {
        xhr.setRequestHeader("Authorization", `Bearer ${anonKey}`);
        xhr.setRequestHeader("apikey", anonKey);
      }
      xhr.send(formData);
    });
  }
}
