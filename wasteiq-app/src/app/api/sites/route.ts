import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

const COORDS: Record<string, { lat: number; lng: number }> = {
  AUB93: { lat: 48.9136, lng: 2.3828 },
  LYS69: { lat: 45.7100, lng: 4.8581 },
  MRS13: { lat: 43.4279, lng: 4.9469 },
  BDX33: { lat: 44.9042, lng: -0.4961 },
  LIL59: { lat: 50.7836, lng: 3.1256 },
  NAN44: { lat: 47.2124, lng: -1.6508 },
  STR67: { lat: 48.5734, lng: 7.7521 },
  TLS31: { lat: 43.6047, lng: 1.4442 },
};

export async function GET() {
  try {
    const sites = query<{
      code_site: string;
      nom: string;
      adresse: string;
      region: string;
      type_installation: string;
      capacite_tonnes_an: number;
      certifications: string;
      specialites: string;
    }>("SELECT * FROM sites");

    const tonnages = query<{ code_site: string; total: number }>(
      `SELECT code_site, ROUND(SUM(tonnage), 2) AS total
       FROM flux_dechets GROUP BY code_site`
    );

    const tonnageMap: Record<string, number> = {};
    for (const t of tonnages) {
      tonnageMap[t.code_site] = t.total;
    }

    const result = sites.map((site) => ({
      ...site,
      latitude: COORDS[site.code_site]?.lat || 46.6,
      longitude: COORDS[site.code_site]?.lng || 2.2,
      tonnage_total: tonnageMap[site.code_site] || 0,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Erreur /api/sites :", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}