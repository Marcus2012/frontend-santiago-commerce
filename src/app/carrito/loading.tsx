export default function CartLoading() {
  return (
    <section
      className="container-shell institutional-page"
      aria-busy="true"
      aria-label="Cargando carrito"
    >
      <div className="skeleton-block h-4 w-28" />
      <div className="skeleton-block mt-3 h-11 w-52" />
      <div className="cart-page-grid mt-8">
        <div className="flex flex-col gap-4">
          <div className="skeleton-block h-28 w-full" />
          <div className="skeleton-block h-28 w-full" />
        </div>
        <div className="cart-summary-card flex flex-col gap-4">
          <div className="skeleton-block h-7 w-44" />
          <div className="skeleton-block h-11 w-full" />
          <div className="skeleton-block h-28 w-full" />
          <div className="skeleton-block h-12 w-full" />
        </div>
      </div>
    </section>
  );
}
