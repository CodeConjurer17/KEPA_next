import { requireAdmin } from "@/lib/auth";
import { getAllProducts } from "@/lib/products";

export default async function AdminHome() {
  await requireAdmin();
  const products = await getAllProducts();

  return (
    <>
      <h1>Nadzorna plošča</h1>
      <p>Število izdelkov v trgovini: {products.length}</p>
    </>
  );
}