import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/products";
import { productToFormValues } from "@/lib/productInput";
import { saveProduct } from "../../actions/products";
import PageTitle from "../../../../components/admin/PageTitle";
import ProductForm from "../../../../components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }) {
  await requireAdmin();

  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <>
      <PageTitle title={`Uredi: ${product.title}`} />
      <ProductForm
        action={saveProduct}
        initialValues={productToFormValues(product)}
        productId={product.id}
      />
    </>
  );
}