"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";
import { formatMoney } from "@/lib/formatting";
import type { CustomerProfile, OrderSummary } from "@/types/commerce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AccountDashboard({
  initialCustomer,
  recentOrders,
}: {
  initialCustomer: CustomerProfile;
  recentOrders: OrderSummary[];
}) {
  const router = useRouter();
  const { setCustomerState } = useStorefront();

  const [customer, setCustomer] = useState<CustomerProfile>(initialCustomer);
  const [firstName, setFirstName] = useState(initialCustomer.firstName);
  const [lastName, setLastName] = useState(initialCustomer.lastName);
  const [phone, setPhone] = useState(initialCustomer.phone);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrFirstName, setAddrFirstName] = useState(initialCustomer.firstName);
  const [addrLastName, setAddrLastName] = useState(initialCustomer.lastName);
  const [addr1, setAddr1] = useState("");
  const [addr2, setAddr2] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrProvince, setAddrProvince] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrPhone, setAddrPhone] = useState(initialCustomer.phone);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, phone }),
      });
      const data = (await res.json()) as {
        customer?: CustomerProfile;
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setFeedback({
          tone: "error",
          text: data.error ?? "No pudimos actualizar tu perfil.",
        });
        return;
      }
      setCustomer(data.customer);
      setCustomerState(data.customer);
      setFeedback({ tone: "success", text: "Tus datos fueron actualizados." });
    } catch {
      setFeedback({
        tone: "error",
        text: "Error de conexión al guardar tu perfil.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function addAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressName: addrLabel,
          firstName: addrFirstName,
          lastName: addrLastName,
          address1: addr1,
          address2: addr2,
          city: addrCity,
          province: addrProvince,
          postalCode: addrPostal,
          phone: addrPhone,
        }),
      });
      const data = (await res.json()) as {
        customer?: CustomerProfile;
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setFeedback({
          tone: "error",
          text: data.error ?? "No pudimos guardar la dirección.",
        });
        return;
      }
      setCustomer(data.customer);
      setCustomerState(data.customer);
      setAddrLabel("");
      setAddr1("");
      setAddr2("");
      setAddrCity("");
      setAddrProvince("");
      setAddrPostal("");
      setShowAddAddress(false);
      setFeedback({ tone: "success", text: "Dirección agregada correctamente." });
    } catch {
      setFeedback({
        tone: "error",
        text: "Error de conexión al guardar la dirección.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function removeAddress(addressId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/account/addresses/${encodeURIComponent(addressId)}`,
        { method: "DELETE" },
      );
      const data = (await res.json()) as {
        customer?: CustomerProfile;
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setFeedback({
          tone: "error",
          text: data.error ?? "No pudimos eliminar la dirección.",
        });
        return;
      }
      setCustomer(data.customer);
      setCustomerState(data.customer);
      setFeedback({ tone: "success", text: "Dirección eliminada." });
    } catch {
      setFeedback({
        tone: "error",
        text: "Error de conexión al eliminar la dirección.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCustomerState(null);
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="account-layout">
      <aside className="account-sidebar" aria-label="Menú de cuenta">
        <div className="account-user-badge">
          <UserRound size={22} aria-hidden="true" />
          <div>
            <strong>
              {customer.firstName} {customer.lastName}
            </strong>
            <span>{customer.email}</span>
          </div>
        </div>
        <nav aria-label="Secciones de mi cuenta" className="account-nav">
          <Link href="/mi-cuenta" aria-current="page">
            Mi perfil y direcciones
          </Link>
          <Link href="/mi-cuenta/pedidos">
            Mis pedidos ({recentOrders.length})
          </Link>
          <Link href="/carrito">Mi carrito</Link>
        </nav>
        <Button
          type="button"
          variant="outline"
          className="mt-5 w-full"
          disabled={busy}
          onClick={() => void logout()}
        >
          <LogOut size={16} aria-hidden="true" /> Cerrar sesión
        </Button>
      </aside>

      <div className="account-content">
        {feedback && (
          <p
            role={feedback.tone === "error" ? "alert" : "status"}
            className={`form-alert ${
              feedback.tone === "error"
                ? "form-alert-error"
                : "form-alert-success"
            }`}
          >
            {feedback.text}
          </p>
        )}

        <section className="checkout-card" aria-labelledby="profile-heading">
          <h2 id="profile-heading">
            <UserRound size={18} aria-hidden="true" /> Datos personales
          </h2>
          <form onSubmit={saveProfile} className="auth-form mt-4">
            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="profile-first-name">Nombre</label>
                <Input
                  id="profile-first-name"
                  name="firstName"
                  autoComplete="given-name"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="profile-last-name">Apellidos</label>
                <Input
                  id="profile-last-name"
                  name="lastName"
                  autoComplete="family-name"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="profile-email">Correo electrónico</label>
                <Input
                  id="profile-email"
                  type="email"
                  value={customer.email}
                  disabled
                />
              </div>
              <div className="form-field">
                <label htmlFor="profile-phone">Teléfono / celular</label>
                <Input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" disabled={busy}>
              Guardar cambios
            </Button>
          </form>
        </section>

        <section className="checkout-card" aria-labelledby="addresses-heading">
          <div className="checkout-card-header">
            <h2 id="addresses-heading">
              <MapPin size={18} aria-hidden="true" /> Direcciones de entrega
            </h2>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddAddress((v) => !v)}
            >
              <Plus size={15} aria-hidden="true" />{" "}
              {showAddAddress ? "Cancelar" : "Nueva dirección"}
            </Button>
          </div>

          {showAddAddress && (
            <form onSubmit={addAddress} className="auth-form mt-4 border-t border-border pt-4">
              <div className="form-field">
                <label htmlFor="addr-label">Alias (ej. Casa, Parroquia, Oficina)</label>
                <Input
                  id="addr-label"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                />
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="addr-first">Nombre</label>
                  <Input
                    id="addr-first"
                    required
                    value={addrFirstName}
                    onChange={(e) => setAddrFirstName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="addr-last">Apellidos</label>
                  <Input
                    id="addr-last"
                    required
                    value={addrLastName}
                    onChange={(e) => setAddrLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="addr-1">Dirección</label>
                <Input
                  id="addr-1"
                  required
                  value={addr1}
                  onChange={(e) => setAddr1(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="addr-2">Referencia / interior (opcional)</label>
                <Input
                  id="addr-2"
                  value={addr2}
                  onChange={(e) => setAddr2(e.target.value)}
                />
              </div>
              <div className="form-row-3">
                <div className="form-field">
                  <label htmlFor="addr-city">Distrito / Ciudad</label>
                  <Input
                    id="addr-city"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="addr-province">Departamento</label>
                  <Input
                    id="addr-province"
                    required
                    value={addrProvince}
                    onChange={(e) => setAddrProvince(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="addr-postal">Código postal</label>
                  <Input
                    id="addr-postal"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="addr-phone">Teléfono de contacto</label>
                <Input
                  id="addr-phone"
                  type="tel"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy}>
                Guardar dirección
              </Button>
            </form>
          )}

          {customer.addresses.length > 0 ? (
            <ul role="list" className="address-list mt-4">
              {customer.addresses.map((addr) => (
                <li key={addr.id} className="address-item">
                  <div>
                    {addr.addressName && (
                      <p className="address-label">{addr.addressName}</p>
                    )}
                    <p>
                      <strong>
                        {addr.firstName} {addr.lastName}
                      </strong>
                    </p>
                    <p>
                      {addr.address1}
                      {addr.address2 ? `, ${addr.address2}` : ""}
                    </p>
                    <p>
                      {addr.city}, {addr.province}
                      {addr.postalCode ? ` (${addr.postalCode})` : ""} · Perú
                    </p>
                  </div>
                  <button
                    type="button"
                    className="cart-remove-btn"
                    disabled={busy}
                    onClick={() => void removeAddress(addr.id)}
                    aria-label={`Eliminar dirección ${addr.address1}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="detail-note mt-4">
              Aún no tienes direcciones guardadas. Agrega una para agilizar tu
              próxima compra.
            </p>
          )}
        </section>

        <section className="checkout-card" aria-labelledby="recent-orders-heading">
          <div className="checkout-card-header">
            <h2 id="recent-orders-heading">
              <Package size={18} aria-hidden="true" /> Pedidos recientes
            </h2>
            <Link href="/mi-cuenta/pedidos" className="text-link">
              Ver todos <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {recentOrders.length > 0 ? (
            <ul role="list" className="orders-list mt-4">
              {recentOrders.slice(0, 3).map((order) => (
                <li key={order.id} className="order-row">
                  <div>
                    <strong>
                      Pedido #{order.displayId ?? order.id.slice(-6)}
                    </strong>
                    <span>
                      {new Intl.DateTimeFormat("es-PE", {
                        dateStyle: "medium",
                      }).format(new Date(order.createdAt))}
                    </span>
                  </div>
                  <div className="order-row-right">
                    <strong>{formatMoney(order.total, order.currency)}</strong>
                    <Link
                      href={`/mi-cuenta/pedidos/${encodeURIComponent(order.id)}`}
                      className="auth-inline-link"
                    >
                      Ver detalle
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="detail-note mt-4">
              Todavía no tienes pedidos registrados en tu cuenta.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
