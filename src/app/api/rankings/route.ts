import { NextResponse } from "next/server";
import {
  RICHEST_BILLIONAIRES,
  RICHEST_COMPANIES,
  SECTOR_LEADERS,
} from "@/lib/rankings-data";

export async function GET() {
  return NextResponse.json({
    companies: RICHEST_COMPANIES,
    billionaires: RICHEST_BILLIONAIRES,
    sectors: SECTOR_LEADERS,
    updatedAt: new Date().toISOString(),
  });
}
