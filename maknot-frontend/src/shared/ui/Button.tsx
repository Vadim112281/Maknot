import type {ComponentProps} from 'react'

export const Button = (props: ComponentProps<'button'>) => (
  <button
    className="rounded-lg bg-violet-700 px-4 py-3 font-semibold text-white disabled:opacity-50"
    {...props}
  />
)
