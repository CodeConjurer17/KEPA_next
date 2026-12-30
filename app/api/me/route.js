import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { countCart } from "@/lib/cartDb";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(
    {
      user: user ? { email: user.email, role: user.role } : null,
      cartCount: user ? countCart(user.id) : 0,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}