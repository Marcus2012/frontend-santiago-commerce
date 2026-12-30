export default function CheckoutLoading() {
  return (
    <section
      className="container-shell institutional-page"
      aria-busy="true"
      aria-label="Cargando checkout"
    >
      <div className="skeleton-block h-4 w-28" />
      <div className="skeleton-block mt-3 h-11 w-64" />
      <div className="checkout-grid mt-8">
        <div className="checkout-main">
          <div className="skeleton-block h-10 w-full" />
          <div className="checkout-card flex flex-col gap-4">
            <div className="skeleton-block h-7 w-60" />
            <div className="skeleton-block h-11 w-full" />
            <div className="form-row-2">
              <div className="skeleton-block h-11 w-full" />
              <div className="skeleton-block h-11 w-full" />
            </div>
            <div className="skeleton-block h-11 w-full" />
            <div className="skeleton-block h-12 w-56" />
          </div>
        </div>
        <div className="cart-summary-card flex flex-col gap-4">
          <div className="skeleton-block h-7 w-40" />
          <div className="skeleton-block h-16 w-full" />
          <div className="skeleton-block h-24 w-full" />
        </div>
      </div>
    </section>
  );
}
