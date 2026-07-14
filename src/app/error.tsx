"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-4">
      <h2 className="text-2xl font-bold text-rose-500 mb-4">An error occurred!</h2>
      <p className="text-slate-400 mb-6 font-mono text-sm">{error.message || "Unknown error"}</p>
      <button
        onClick={() => reset()}
        className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 transition-colors rounded-xl font-medium shadow-lg shadow-indigo-500/20"
      >
        Try again
      </button>
    </div>
  );
}
