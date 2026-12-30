export default function AccountLoading() {
  return (
    <section
      className="container-shell institutional-page"
      aria-busy="true"
      aria-label="Cargando mi cuenta"
    >
      <div className="skeleton-block h-4 w-32" />
      <div className="skeleton-block mt-3 h-11 w-52" />
      <div className="account-layout mt-8">
        <div className="account-sidebar flex flex-col gap-3">
          <div className="skeleton-block h-14 w-full" />
          <div className="skeleton-block h-10 w-full" />
          <div className="skeleton-block h-10 w-full" />
        </div>
        <div className="account-content">
          <div className="checkout-card flex flex-col gap-4">
            <div className="skeleton-block h-7 w-48" />
            <div className="form-row-2">
              <div className="skeleton-block h-11 w-full" />
              <div className="skeleton-block h-11 w-full" />
            </div>
            <div className="skeleton-block h-11 w-40" />
          </div>
        </div>
      </div>
    </section>
  );
}
