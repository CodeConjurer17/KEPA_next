import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/products";
import { productToFormValues } from "@/lib/productInput";
import { MAX_IMAGES_PER_PRODUCT } from "@/lib/taxonomy";
import { removeImage, saveProduct, setCoverImage } from "../../actions/products";
import PageTitle from "../../../../components/admin/PageTitle";
import ImageManager from "../../../../components/admin/ImageManager";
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

      <ImageManager
        productId={product.id}
        images={product.imageList}
        removeAction={removeImage}
        coverAction={setCoverImage}
      />

      <ProductForm
        action={saveProduct}
        initialValues={productToFormValues(product)}
        productId={product.id}
        maxNew={Math.max(0, MAX_IMAGES_PER_PRODUCT - product.imageList.length)}
        images={product.imageList}
      />
    </>
  );
}