import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import type { Patient, PatientsResponse } from "@/types/patient";

type SortBy = "patient_name" | "age";
type SortOrder = "asc" | "desc";

async function readPatients(): Promise<Patient[]> {
  const filePath = path.join(process.cwd(), "src", "data", "MOCK_DATA.json");
  const file = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(file) as Patient[];
  return data;
}

function applyFiltersAndSorting(
  patients: Patient[],
  search: string,
  medicalIssue: string,
  age: number | null,
  sortBy: SortBy,
  sortOrder: SortOrder,
): Patient[] {
  let result = [...patients];

  if (search) {
    const term = search.toLowerCase();
    result = result.filter((p) => p.patient_name.toLowerCase().includes(term));
  }

  if (medicalIssue) {
    result = result.filter((p) => p.medical_issue === medicalIssue);
  }

  if (age !== null) {
    result = result.filter((p) => p.age === age);
  }

  result.sort((a, b) => {
    let cmp = 0;

    if (sortBy === "patient_name") {
      cmp = a.patient_name.localeCompare(b.patient_name);
    } else {
      cmp = a.age - b.age;
    }

    return sortOrder === "desc" ? -cmp : cmp;
  });

  return result;
}

export async function GET(request: NextRequest) {
  try {
    const patients = await readPatients();
    const { searchParams } = new URL(request.url);

    const pageParam = searchParams.get("page") ?? "1";
    const limitParam = searchParams.get("limit") ?? "10";

    const page = Math.max(1, Number.parseInt(pageParam, 10) || 1);
    const limit = Math.max(1, Number.parseInt(limitParam, 10) || 10);

    const search = (searchParams.get("search") || "").trim();
    const medicalIssue = (searchParams.get("medical_issue") || "").trim();

    const ageParam = searchParams.get("age");
    const age = ageParam ? Number.parseInt(ageParam, 10) || null : null;

    const sortByParam = (searchParams.get("sortBy") as SortBy | null) || "patient_name";
    const sortOrderParam = (searchParams.get("sortOrder") as SortOrder | null) || "asc";

    const filtered = applyFiltersAndSorting(
      patients,
      search,
      medicalIssue,
      age,
      sortByParam,
      sortOrderParam,
    );

    const total = filtered.length;
    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;
    const safePage = totalPages > 0 ? Math.min(page, totalPages) : 1;

    const start = (safePage - 1) * limit;
    const data = filtered.slice(start, start + limit);

    const response: PatientsResponse = {
      data,
      total,
      page: safePage,
      limit,
      totalPages,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error in /api/patients:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
