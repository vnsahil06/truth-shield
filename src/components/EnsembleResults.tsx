import React from "react";
import { motion } from "framer-motion";

interface EnsembleResultsProps {
  result: any;
  preview: string | null;
  isBlurred: boolean;
  onToggleBlur: () => void;
}

export default function EnsembleResults({
  result,
  preview,
  isBlurred,
  onToggleBlur
}: EnsembleResultsProps) {

  if (!result) return null;

  const aiProbability = result?.ai_probability || 0;

  const isAI = aiProbability > 50;

  const agreementStyles: any = {
    high: {
      label: "High Agreement",
      color: "text-green-400",
      border: "border-green-500/30",
      bg: "bg-green-500/10",
    },

    medium: {
      label: "Medium Agreement",
      color: "text-yellow-400",
      border: "border-yellow-500/30",
      bg: "bg-yellow-500/10",
    },

    low: {
      label: "Low Agreement",
      color: "text-red-400",
      border: "border-red-500/30",
      bg: "bg-red-500/10",
    },

    error: {
      label: "Error",
      color: "text-gray-400",
      border: "border-gray-500/30",
      bg: "bg-gray-500/10",
    },
  };

  const agreement =
    agreementStyles[result?.agreement] ||
    agreementStyles.error;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 text-white"
    >

      {/* TOP SECTION */}
      <div className="flex flex-col lg:flex-row justify-between gap-8">

        {/* LEFT */}
        <div className="space-y-6 flex-1">

          {/* BADGE */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className={`inline-flex items-center px-5 py-2 rounded-full border ${agreement.bg} ${agreement.border} ${agreement.color}`}
          >
            <div className="w-2 h-2 rounded-full bg-current mr-3" />

            <span className="font-semibold">
              {agreement.label}
            </span>
          </motion.div>

          {/* EXPLANATION */}
          <div className="rounded-3xl border border-cyan-500/20 bg-black/40 backdrop-blur-xl p-8">

            <h2 className="text-3xl font-bold mb-4">
              Detection Explanation
            </h2>

            <p className="text-gray-300 text-lg leading-relaxed">
              {result?.explanation}
            </p>

          </div>
        </div>

        {/* RIGHT SCORE */}
        <motion.div
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center items-center"
        >

          <div className="relative w-52 h-52">

            {/* GLOW */}
            <div
              className={`absolute inset-0 rounded-full blur-3xl opacity-40 ${
                isAI
                  ? "bg-red-500"
                  : "bg-cyan-400"
              }`}
            />

            {/* CIRCLE */}
            <div
              className={`relative w-full h-full rounded-full border-[10px] flex flex-col items-center justify-center ${
                isAI
                  ? "border-red-400"
                  : "border-cyan-400"
              } bg-black/50 backdrop-blur-xl`}
            >

              <div
                className={`text-6xl font-extrabold ${
                  isAI
                    ? "text-red-400"
                    : "text-cyan-400"
                }`}
              >
                {result?.ensemble_score || 0}
              </div>

              <div className="text-gray-400 mt-2">
                / 10
              </div>

            </div>
          </div>
        </motion.div>
      </div>

      {/* MODEL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {Object.entries(result?.models || {}).map(
          ([key, model]: any, index) => (

            <motion.div
              key={key}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{
                scale: 1.03,
              }}
              className="rounded-3xl border border-cyan-500/20 bg-black/40 backdrop-blur-xl p-6 shadow-xl"
            >

              <h3 className="text-2xl font-bold capitalize mb-6">
                {key}
              </h3>

              <div className="space-y-3">

                <div className="text-lg">
                  Score:
                  <span className="ml-2 text-cyan-400 font-bold">
                    {model?.score}
                  </span>
                </div>

                <div className="text-lg">
                  Confidence:
                  <span className="ml-2 text-cyan-400 font-bold">
                    {model?.confidence}%
                  </span>
                </div>

                <div
                  className={`font-bold text-xl ${
                    model?.label === "AI-Generated"
                      ? "text-red-400"
                      : "text-green-400"
                  }`}
                >
                  {model?.label}
                </div>

              </div>
            </motion.div>
          )
        )}
      </div>

      {/* ANALYSIS */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-3xl border border-cyan-500/20 bg-black/40 backdrop-blur-xl p-8"
      >

        <h3 className="text-3xl font-bold mb-6">
          Analysis Breakdown
        </h3>

        {(result?.details || []).map(
          (detail: any, index: number) => (

            <div
              key={index}
              className="flex justify-between py-4 border-b border-white/10"
            >

              <span className="text-lg">
                {detail?.label}
              </span>

              <span
                className={`font-bold text-lg ${
                  detail?.flag === "danger"
                    ? "text-red-400"
                    : "text-green-400"
                }`}
              >
                {detail?.value}
              </span>

            </div>
          )
        )}

      </motion.div>

    </motion.div>
  );
}