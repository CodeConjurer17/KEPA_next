import { requireAdmin } from "@/lib/auth";
import AdminHeader from "../../components/admin/AdminHeader";

export const metadata = {
  title: "Admin | KEPA",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  await requireAdmin();

  return (
    <>
      <AdminHeader />
      <main className="adminMain">{children}</main>
    </>
  );
}