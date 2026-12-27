import CTA from "../components/layout/CTA";
import NewCarousel from "../components/layout/NewCarousel";
import About from "../components/layout/About";
import Faq from "../components/layout/Faq";
import Comments from "../components/layout/Comments";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { getAllProducts } from "../lib/products";

// Rebuilt at most every 60 seconds, so new products show up without a deploy.
export const revalidate = 60;

export default async function Home() {
  // Newest products first (getAllProducts already sorts by creation date).
  const newest = (await getAllProducts()).slice(0, 8);

  return (
    <>
      <Header />
      <CTA />
      {newest.length > 0 && <NewCarousel items={newest} />}
      <Faq />
      <Comments />
      <About />
      <Footer />
    </>
  );
}