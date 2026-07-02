import { NextResponse } from "next/server";
import healthStatus from "@/lib/health-status.json";

export function GET() {
  return NextResponse.json(healthStatus);
}
