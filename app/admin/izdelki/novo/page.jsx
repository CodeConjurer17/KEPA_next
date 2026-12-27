import { requireAdmin } from "@/lib/auth";
import { EMPTY_VALUES } from "@/lib/productInput";
import { saveProduct } from "../../actions/products";
import PageTitle from "../../../../components/admin/PageTitle";
import ProductForm from "../../../../components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <>
      <PageTitle title="Nov izdelek" />
      <ProductForm action={saveProduct} initialValues={EMPTY_VALUES} />
    </>
  );
}