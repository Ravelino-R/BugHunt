import { type ReactNode, type RefObject, useEffect, useId, useRef } from 'react'

type Props = {
  judul: string
  lebar?: boolean
  /** Penerima fokus setelah dialog ditutup. Bila kosong, tombol yang membukanya. */
  kembali?: RefObject<HTMLButtonElement | null>
  onTutup: () => void
  children: ReactNode
}

export function Dialog({ judul, lebar, kembali, onTutup, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const pembuka = document.activeElement
    if (!ref.current!.open) ref.current!.showModal()
    return () => {
      if (kembali) kembali.current?.focus()
      else if (pembuka instanceof HTMLButtonElement && pembuka.isConnected) pembuka.focus()
    }
  }, [])
  return (
    <dialog ref={ref} className={lebar ? 'lebar' : ''} aria-labelledby={id} onClose={onTutup}>
      <h2 id={id}>{judul}</h2>
      {children}
    </dialog>
  )
}
