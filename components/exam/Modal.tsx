import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({ title, children, open, close }: {
  title: string; children: ReactNode; open: boolean; close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close(); }}>
    <div className="cb-row cb-between cb-dialog-title">
      <strong>{title}</strong>
      <button className="cb-icon" aria-label="Close dialog" onClick={close}><X /></button>
    </div>
    <div className="cb-dialog-content">{children}</div>
  </dialog>;
}
