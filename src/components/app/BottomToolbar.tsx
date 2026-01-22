import { RobotEntityAddMenu } from '@/features/panels/RobotEntityManagerPanel'

export function BottomToolbar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-neutral-200/70 bg-neutral-50/90 px-4 py-2 shadow-xl backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-900/85">
        <RobotEntityAddMenu />
        <div className="text-[10px] text-neutral-400 tracking-[0.3em] uppercase dark:text-neutral-500">Environment</div>
      </div>
    </div>
  )
}
