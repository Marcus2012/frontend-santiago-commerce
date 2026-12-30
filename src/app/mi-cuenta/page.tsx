import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionTokenCookie } from "@/lib/medusa/cookies";
import {
  getCustomerProfile,
  listCustomerOrders,
} from "@/lib/medusa/customer";
import { AccountDashboard } from "@/features/customer/account-dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mi cuenta",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const token = await getSessionTokenCookie();
  if (!token) {
    redirect("/ingresar?next=/mi-cuenta");
  }

  const [profileRes, ordersRes] = await Promise.all([
    getCustomerProfile(token),
    listCustomerOrders(token),
  ]);

  if (!profileRes.ok) {
    redirect("/ingresar?next=/mi-cuenta");
  }

  return (
    <section className="container-shell institutional-page">
      <p className="eyebrow">Tu espacio personal</p>
      <h1>Mi cuenta</h1>
      <div className="mt-8">
        <AccountDashboard
          initialCustomer={profileRes.data}
          recentOrders={ordersRes.ok ? ordersRes.data : []}
        />
      </div>
    </section>
  );
}
