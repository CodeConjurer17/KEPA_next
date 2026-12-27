import { Suspense } from "react";
import Items from "../../components/layout/Items";
import Faq from "../../components/layout/Faq";
import Divider from "../../components/layout/Divider";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import { getAllProducts } from "../../lib/products";

// Rebuilt at most every 60 seconds, so products added later show up
// without a new deploy.
export const revalidate = 60;

export default async function Shop() {
  const products = await getAllProducts();

  return (
    <>
      <Header />
      <Suspense fallback={null}>
        <Items products={products} />
      </Suspense>
      <Divider />
      <Faq />
      <Footer />
    </>
  );
}