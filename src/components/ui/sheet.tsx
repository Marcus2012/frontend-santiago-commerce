"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;

export function SheetContent({
  children,
  className,
  side = "left",
  ...props
}: React.ComponentProps<typeof Dialog.Content> & { side?: "left" | "right" }) {
  return <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-xs" />
    <Dialog.Content
      className={cn(
        "fixed inset-y-0 z-50 flex w-[min(88vw,360px)] flex-col overflow-y-auto border-border bg-background p-6 shadow-xl",
        side === "right" ? "right-0 border-l" : "left-0 border-r",
        className,
      )}
      {...props}
    >
      {children}
      <Dialog.Close className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-md hover:bg-secondary" aria-label="Cerrar panel"><X size={20} aria-hidden="true" /></Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>;
}
