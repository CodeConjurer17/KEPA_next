import { requireAdmin } from "@/lib/auth";
import { getAllProducts } from "@/lib/products";
import { removeProduct } from "./actions/products";
import PageTitle from "../../components/admin/PageTitle";
import ProductTable from "../../components/admin/ProductTable";

export const dynamic = "force-dynamic"; // seznam je vedno sveж

export default async function AdminHome() {
  await requireAdmin();
  const products = await getAllProducts();

  return (
    <>
      <PageTitle
        title="Izdelki"
        actionHref="/admin/izdelki/novo"
        actionLabel="Dodaj izdelek"
      />
      <ProductTable products={products} deleteAction={removeProduct} />
    </>
  );
}