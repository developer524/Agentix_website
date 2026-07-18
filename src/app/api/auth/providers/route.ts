import { NextResponse } from "next/server";
import { authProviderAvailability } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(authProviderAvailability, {
    headers: { "Cache-Control": "no-store" },
  });
}
