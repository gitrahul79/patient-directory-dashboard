import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import type { Patient } from "@/types/patient";

async function readPatients(): Promise<Patient[]> {
  const filePath = path.join(process.cwd(), "src", "data", "MOCK_DATA.json");
  const file = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(file) as Patient[];
  return data;
}

export async function GET() {
  try {
    const patients = await readPatients();
    const names = Array.from(
      new Set(patients.map((p) => p.patient_name).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b));

    return NextResponse.json({ names });
  } catch (error) {
    console.error("Error in /api/patient-names:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
