import { NextResponse } from "next/server";
import { healthStatus } from "@/lib/health";

export function GET() {
  return NextResponse.json(healthStatus);
}
