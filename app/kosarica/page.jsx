import { requireUser } from "@/lib/auth";
import { getCartLines } from "@/lib/cart";
import CartView from "../../components/cart/CartView";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Košarica | Ustvarjalnica KEPA",
  robots: { index: false },
};

export default async function CartPage() {
  const user = await requireUser(); // brez prijave -> /prijava
  const lines = await getCartLines(user.id);

  return (
    <>
      <Header />
      <main style={{ padding: "64px 0" }}>
        <h1 style={{ maxWidth: 900, margin: "0 auto 24px", padding: "0 16px" }}>
          Košarica
        </h1>
        <CartView lines={lines} />
      </main>
      <Footer />
    </>
  );
}