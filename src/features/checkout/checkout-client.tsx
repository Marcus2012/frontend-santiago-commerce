"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";
import { formatMoney } from "@/lib/formatting";
import type {
  Cart,
  CustomerProfile,
  PaymentProvider,
  ShippingOption,
} from "@/types/commerce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/commerce/empty-state";
import { ProductImage } from "@/components/product/product-image";

function formatProviderName(id: string): string {
  if (id === "pp_system_default") {
    return "Pago estándar de prueba (Medusa)";
  }
  return id.replace(/^pp_/, "").replace(/_/g, " ");
}

export function CheckoutClient({
  initialCart,
  initialShippingOptions,
  initialPaymentProviders,
  initialCustomer,
}: {
  initialCart: Cart | null;
  initialShippingOptions: ShippingOption[];
  initialPaymentProviders: PaymentProvider[];
  initialCustomer: CustomerProfile | null;
}) {
  const router = useRouter();
  const { setCartState } = useStorefront();

  const [cart, setCart] = useState<Cart | null>(initialCart);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>(
    initialShippingOptions,
  );
  const [paymentProviders] = useState<PaymentProvider[]>(initialPaymentProviders);

  const defaultAddr =
    initialCart?.shippingAddress ?? initialCustomer?.addresses[0] ?? null;

  const [email, setEmail] = useState(
    initialCart?.email ?? initialCustomer?.email ?? "",
  );
  const [firstName, setFirstName] = useState(
    defaultAddr?.firstName ?? initialCustomer?.firstName ?? "",
  );
  const [lastName, setLastName] = useState(
    defaultAddr?.lastName ?? initialCustomer?.lastName ?? "",
  );
  const [phone, setPhone] = useState(
    defaultAddr?.phone ?? initialCustomer?.phone ?? "",
  );
  const [address1, setAddress1] = useState(defaultAddr?.address1 ?? "");
  const [address2, setAddress2] = useState(defaultAddr?.address2 ?? "");
  const [city, setCity] = useState(defaultAddr?.city ?? "");
  const [province, setProvince] = useState(defaultAddr?.province ?? "");
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode ?? "");

  const [selectedShipping, setSelectedShipping] = useState(
    initialCart?.shippingMethods[0]?.shippingOptionId ??
      initialShippingOptions[0]?.id ??
      "",
  );
  const [selectedProvider, setSelectedProvider] = useState(
    initialCart?.paymentSessionProviderId ??
      initialPaymentProviders[0]?.id ??
      "",
  );

  const [step, setStep] = useState<1 | 2 | 3>(() => {
    if (initialCart?.shippingMethods.length && initialCart.shippingAddress) {
      return 3;
    }
    if (initialCart?.shippingAddress && initialCart.email) {
      return 2;
    }
    return 1;
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        title="No hay artículos en tu carrito"
        description="Agrega al menos un artículo del catálogo para continuar con tu compra."
      />
    );
  }

  function applySavedAddress(addressId: string) {
    const found = initialCustomer?.addresses.find((a) => a.id === addressId);
    if (!found) return;
    setFirstName(found.firstName);
    setLastName(found.lastName);
    setPhone(found.phone);
    setAddress1(found.address1);
    setAddress2(found.address2);
    setCity(found.city);
    setProvince(found.province);
    setPostalCode(found.postalCode);
  }

  async function submitAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "address",
          email,
          firstName,
          lastName,
          phone,
          address1,
          address2,
          city,
          province,
          postalCode,
        }),
      });
      const data = (await res.json()) as {
        cart?: Cart;
        shippingOptions?: ShippingOption[];
        error?: string;
      };
      if (!res.ok || !data.cart) {
        setError(data.error ?? "No pudimos guardar tus datos de envío.");
        return;
      }
      setCart(data.cart);
      setCartState(data.cart);
      if (data.shippingOptions) {
        setShippingOptions(data.shippingOptions);
        if (!selectedShipping && data.shippingOptions[0]) {
          setSelectedShipping(data.shippingOptions[0].id);
        }
      }
      setStep(2);
    } catch {
      setError("Error de conexión al guardar tus datos. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitShipping(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedShipping) {
      setError("Selecciona un método de envío para continuar.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "shipping", optionId: selectedShipping }),
      });
      const data = (await res.json()) as { cart?: Cart; error?: string };
      if (!res.ok || !data.cart) {
        setError(data.error ?? "No pudimos guardar el método de envío.");
        return;
      }
      setCart(data.cart);
      setCartState(data.cart);
      setStep(3);
    } catch {
      setError("Error de conexión al seleccionar el envío.");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitPaymentAndComplete(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    if (!selectedProvider) {
      setError("Selecciona un método de pago para finalizar.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const completeRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "pay_and_complete",
          providerId: selectedProvider,
          paymentCollectionId: cart?.paymentCollectionId ?? undefined,
        }),
      });
      const completeData = (await completeRes.json()) as {
        order?: { id: string };
        error?: string;
      };
      if (!completeRes.ok || !completeData.order) {
        setError(
          completeData.error ??
            "No pudimos confirmar el pedido. Revisa tu selección e intenta nuevamente.",
        );
        return;
      }
      setCartState(null);
      router.push("/pedido/confirmacion");
      router.refresh();
    } catch {
      setError("Error de conexión al finalizar el pedido. Verifica antes de reintentar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="checkout-grid">
      <div className="checkout-main">
        <nav aria-label="Progreso del checkout" className="checkout-steps">
          <ol>
            <li aria-current={step === 1 ? "step" : undefined} data-done={step > 1 || undefined}>
              <span>1</span> Contacto y entrega
            </li>
            <li aria-current={step === 2 ? "step" : undefined} data-done={step > 2 || undefined}>
              <span>2</span> Método de envío
            </li>
            <li aria-current={step === 3 ? "step" : undefined}>
              <span>3</span> Pago y confirmación
            </li>
          </ol>
        </nav>

        {!initialCustomer && (
          <div className="checkout-guest-banner">
            <p>
              Estás comprando como <strong>invitado</strong>. ¿Ya tienes cuenta?
            </p>
            <Link href="/ingresar?next=/checkout" className="text-link">
              Iniciar sesión
            </Link>
          </div>
        )}

        {error && (
          <p role="alert" className="form-alert form-alert-error mb-5">
            {error}
          </p>
        )}

        {/* PASO 1: CONTACTO Y DIRECCIÓN */}
        <section className="checkout-card" aria-labelledby="checkout-step-1">
          <div className="checkout-card-header">
            <h2 id="checkout-step-1">
              <MapPin size={18} aria-hidden="true" /> 1. Datos de contacto y entrega
            </h2>
            {step > 1 && (
              <button
                type="button"
                className="checkout-edit-btn"
                onClick={() => setStep(1)}
              >
                Editar
              </button>
            )}
          </div>

          {step === 1 ? (
            <form onSubmit={submitAddress} className="auth-form mt-4">
              {initialCustomer && initialCustomer.addresses.length > 0 && (
                <div className="form-field">
                  <label htmlFor="saved-address">Usar una dirección guardada</label>
                  <select
                    id="saved-address"
                    className="native-select"
                    defaultValue=""
                    onChange={(e) => applySavedAddress(e.target.value)}
                  >
                    <option value="">Selecciona una dirección guardada…</option>
                    {initialCustomer.addresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.addressName ? `${addr.addressName} — ` : ""}
                        {addr.address1}, {addr.city}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="checkout-email">Correo electrónico</label>
                <Input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="checkout-first-name">Nombre</label>
                  <Input
                    id="checkout-first-name"
                    name="firstName"
                    autoComplete="given-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="checkout-last-name">Apellidos</label>
                  <Input
                    id="checkout-last-name"
                    name="lastName"
                    autoComplete="family-name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="checkout-phone">Teléfono / celular</label>
                <Input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="checkout-address1">Dirección de entrega</label>
                <Input
                  id="checkout-address1"
                  name="address1"
                  autoComplete="address-line1"
                  required
                  placeholder="Av., Calle, Jr. y número"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="checkout-address2">
                  Departamento / interior / referencia (opcional)
                </label>
                <Input
                  id="checkout-address2"
                  name="address2"
                  autoComplete="address-line2"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                />
              </div>

              <div className="form-row-3">
                <div className="form-field">
                  <label htmlFor="checkout-city">Distrito / Ciudad</label>
                  <Input
                    id="checkout-city"
                    name="city"
                    autoComplete="address-level2"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="checkout-province">Departamento</label>
                  <Input
                    id="checkout-province"
                    name="province"
                    autoComplete="address-level1"
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="checkout-postal">Código postal (opcional)</label>
                  <Input
                    id="checkout-postal"
                    name="postalCode"
                    autoComplete="postal-code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? "Guardando datos…" : "Continuar a método de envío"}
              </Button>
            </form>
          ) : (
            <div className="checkout-summary-snippet">
              <p>
                <strong>
                  {firstName} {lastName}
                </strong>{" "}
                · {email}
              </p>
              <p>
                {address1}
                {address2 ? `, ${address2}` : ""} — {city}, {province}, Perú
              </p>
            </div>
          )}
        </section>

        {/* PASO 2: MÉTODO DE ENVÍO */}
        <section className="checkout-card" aria-labelledby="checkout-step-2">
          <div className="checkout-card-header">
            <h2 id="checkout-step-2">
              <Truck size={18} aria-hidden="true" /> 2. Método de envío
            </h2>
            {step > 2 && (
              <button
                type="button"
                className="checkout-edit-btn"
                onClick={() => setStep(2)}
              >
                Editar
              </button>
            )}
          </div>

          {step === 2 && (
            <form onSubmit={submitShipping} className="auth-form mt-4">
              {shippingOptions.length > 0 ? (
                <fieldset className="checkout-radio-group">
                  <legend className="sr-only">Elige un método de envío</legend>
                  {shippingOptions.map((option) => (
                    <label key={option.id} className="checkout-radio-card">
                      <input
                        type="radio"
                        name="shippingOption"
                        value={option.id}
                        checked={selectedShipping === option.id}
                        onChange={() => setSelectedShipping(option.id)}
                      />
                      <span className="checkout-radio-label">
                        <strong>{option.name}</strong>
                        <span>
                          {option.amount !== null
                            ? formatMoney(option.amount, cart.currency)
                            : "Tarifa calculada por el comercio"}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <p className="checkout-pending-notice">
                  Aún no hay opciones de envío configuradas para esta región en
                  Medusa. Configura al menos un método de envío para habilitar
                  este paso.
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={submitting || shippingOptions.length === 0}
              >
                {submitting ? "Aplicando envío…" : "Continuar al pago"}
              </Button>
            </form>
          )}

          {step > 2 && cart.shippingMethods[0] && (
            <div className="checkout-summary-snippet">
              <p>
                <strong>{cart.shippingMethods[0].name}</strong> ·{" "}
                {formatMoney(cart.shippingMethods[0].amount, cart.currency)}
              </p>
            </div>
          )}
        </section>

        {/* PASO 3: PAGO Y CONFIRMACIÓN */}
        <section className="checkout-card" aria-labelledby="checkout-step-3">
          <div className="checkout-card-header">
            <h2 id="checkout-step-3">
              <CreditCard size={18} aria-hidden="true" /> 3. Pago y confirmación
            </h2>
          </div>

          {step === 3 && (
            <form onSubmit={submitPaymentAndComplete} className="auth-form mt-4">
              {paymentProviders.length > 0 ? (
                <fieldset className="checkout-radio-group">
                  <legend className="sr-only">Elige un método de pago</legend>
                  {paymentProviders.map((provider) => (
                    <label key={provider.id} className="checkout-radio-card">
                      <input
                        type="radio"
                        name="paymentProvider"
                        value={provider.id}
                        checked={selectedProvider === provider.id}
                        onChange={() => setSelectedProvider(provider.id)}
                      />
                      <span className="checkout-radio-label">
                        <strong>{formatProviderName(provider.id)}</strong>
                        <span>Procesado directamente por Medusa</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <p className="checkout-pending-notice">
                  Aún no hay proveedores de pago habilitados en la región PEN de
                  Medusa.
                </p>
              )}

              <p className="cart-trust-note">
                <Lock size={14} aria-hidden="true" />
                <span>
                  El monto final confirmado es{" "}
                  <strong>{formatMoney(cart.total, cart.currency)}</strong>.
                </span>
              </p>

              <Button
                type="submit"
                size="lg"
                disabled={submitting || paymentProviders.length === 0}
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                {submitting
                  ? "Confirmando pedido…"
                  : `Confirmar pedido · ${formatMoney(cart.total, cart.currency)}`}
              </Button>
            </form>
          )}
        </section>
      </div>

      <aside className="cart-summary-card" aria-label="Resumen del pedido">
        <h2>Tu pedido ({cart.itemCount})</h2>
        <ul role="list" className="checkout-items-mini mt-4">
          {cart.items.map((item) => (
            <li key={item.id}>
              <div className="checkout-mini-thumb">
                <ProductImage src={item.thumbnail} alt="" sizes="60px" />
              </div>
              <div className="checkout-mini-info">
                <p className="checkout-mini-title">{item.title}</p>
                <p className="checkout-mini-meta">
                  Cant. {item.quantity}
                  {item.variantTitle && item.variantTitle !== "Default Variant"
                    ? ` · ${item.variantTitle}`
                    : ""}
                </p>
              </div>
              <span className="checkout-mini-price">
                {formatMoney(item.total, cart.currency)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="cart-summary-lines mt-5">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatMoney(cart.subtotal, cart.currency)}</dd>
          </div>
          {cart.discountTotal > 0 && (
            <div className="cart-summary-discount">
              <dt>Descuentos</dt>
              <dd>-{formatMoney(cart.discountTotal, cart.currency)}</dd>
            </div>
          )}
          <div>
            <dt>Envío</dt>
            <dd>
              {cart.shippingMethods.length > 0
                ? formatMoney(cart.shippingTotal, cart.currency)
                : "Por calcular"}
            </dd>
          </div>
          {cart.taxTotal > 0 && (
            <div>
              <dt>Impuestos</dt>
              <dd>{formatMoney(cart.taxTotal, cart.currency)}</dd>
            </div>
          )}
          <div className="cart-summary-total">
            <dt>Total</dt>
            <dd>{formatMoney(cart.total, cart.currency)}</dd>
          </div>
        </dl>

        <p className="cart-trust-note mt-5">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>Compra 100% segura · Tus datos protegidos</span>
        </p>
      </aside>
    </div>
  );
}
