type Props = {
  onConfirm: () => void
  label?: string
}

export function ConfirmDelete({ onConfirm, label = 'حذف' }: Props) {
  return (
    <button
      type="button"
      className="btn btn-danger btn-sm"
      onClick={() => {
        if (window.confirm('هل تريدين حذف هذا السجل؟')) onConfirm()
      }}
    >
      {label}
    </button>
  )
}
