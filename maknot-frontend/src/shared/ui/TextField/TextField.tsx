import type {ComponentProps} from 'react'

import {Input} from '@/shared/ui/Input/Input';

type TextFieldProps = ComponentProps<'input'> & {label: string}

export const TextField = ({label, ...props}: TextFieldProps) => (
  <label className="flex flex-col gap-1 text-sm">
    {label}
    <Input className="h-auto! rounded-lg border border-white/12 px-3! py-3" {...props} />
  </label>
)
