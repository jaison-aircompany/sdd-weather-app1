interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <section
      role="alert"
      aria-live="assertive"
      className="rounded-2xl border border-red-300/30 bg-red-500/10 p-6 text-center shadow-glass backdrop-blur-md"
    >
      <h2 className="text-lg font-semibold text-white">Nao foi possivel carregar o clima</h2>
      <p className="mt-2 text-sm text-white/80">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-xl bg-accent-500 px-4 py-2 font-semibold text-white transition hover:bg-accent-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900"
      >
        Tentar novamente
      </button>
    </section>
  );
}