export function AddPanelButton() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
      <div className="pointer-events-auto flex items-center gap-2 border border-neutral-200/70 rounded-full bg-neutral-50/90 px-4 py-2 shadow-xl backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-900/85">
        <div className="i-ph:plus-bold text-lg" aria-hidden />
        <div className="text-xs text-neutral-500 tracking-[0.2em] uppercase dark:text-neutral-400">Add Panel</div>
      </div>
    </div>
  )
}
