import type {ComponentProps} from 'react'

type TextFieldProps = ComponentProps<'input'> & {label: string}

export const TextField = ({label, ...props}: TextFieldProps) => (
  <label className="flex flex-col gap-1 text-sm">
    {label}
    <input className="rounded-lg border border-gray-300 px-3 py-3 text-base" {...props} />
  </label>
)
