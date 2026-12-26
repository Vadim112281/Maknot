import {useState} from 'react'

import {logout} from '@/features/auth/api'
import {Button} from '@/shared/ui/Button/Button'

export const LogoutButton = () => {
  const [isPending, setIsPending] = useState(false)

  const handleClick = () => {
    setIsPending(true)
    void logout()
  }

  return (
    <Button type="button" onClick={handleClick} disabled={isPending}>
      Вийти
    </Button>
  )
}
