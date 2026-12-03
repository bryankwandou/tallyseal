import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    aplikasi: "Tallyseal",
    commit: process.env.FORM_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || "",
    cabang: process.env.FORM_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "",
    dibangun: process.env.FORM_BUILD_TIME || "",
    repo: "https://github.com/bryankwandou/tallyseal",
    deployment: process.env.VERCEL_DEPLOYMENT_ID || "",
    lingkungan: process.env.VERCEL_ENV || "lokal",
  }, { headers: { "Cache-Control": "no-store" } });
}
