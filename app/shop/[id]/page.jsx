import { notFound } from "next/navigation";
import { getProductById } from "@/lib/products";
import ItemDetail from "../../../components/layout/ItemDetail";
import Header from "../../../components/layout/Header";
import Footer from "../../../components/layout/Footer";

// Product pages are built on the first visit and refreshed at most
// every 60 seconds, so new or edited products show up without a deploy.
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Izdelek ni najden" };
  return {
    title: `${product.title} | Ustvarjalnica KEPA`,
    description: product.description,
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <>
      <Header />
      <ItemDetail product={product} />
      <Footer />
    </>
  );
}