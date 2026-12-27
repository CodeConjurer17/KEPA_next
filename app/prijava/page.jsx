import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AuthForm from "../../components/auth/AuthForm";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Prijava | Ustvarjalnica KEPA",
  robots: { index: false },
};

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/shop");

  return (
    <>
      <Header />
      <AuthForm mode="login" />
      <Footer />
    </>
  );
}