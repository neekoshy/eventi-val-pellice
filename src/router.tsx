import { NextResponse } from "next/server";
import { leggiFinestraEventi1000 } from "@/utes/lib/eventi.server"; // adatta al path reale

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await leggiFinestraEventi1000();
    return NextResponse.json(payload);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Errore lettura finestra eventi";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
