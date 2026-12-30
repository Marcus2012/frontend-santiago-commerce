"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";

export function HeaderAccountLink() {
  const { customer } = useStorefront();

  return (
    <Link
      href={customer ? "/mi-cuenta" : "/ingresar"}
      className="header-action account-action"
    >
      <UserRound size={26} strokeWidth={1.4} aria-hidden="true" />
      <span className="header-action-text">
        Mi cuenta
        <span className="action-caption">
          {customer ? `Hola, ${customer.firstName || "cliente"}` : "Ingresar"}
        </span>
      </span>
    </Link>
  );
}
