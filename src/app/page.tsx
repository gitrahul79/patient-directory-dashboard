"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Patient, PatientsResponse } from "@/types/patient";
import PatientCard from "@/components/PatientCard";
import SearchBar from "@/components/SearchBar";
import FilterPanel from "@/components/FilterPanel";
import Pagination from "@/components/Pagination";

type SortBy = "patient_name" | "age";
type SortOrder = "asc" | "desc";

const PAGE_SIZE = 10;

export default function Home() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [allNames, setAllNames] = useState<string[]>([]);
  const [nameSuggestions, setNameSuggestions] = useState<string[]>([]);

  const [selectedMedicalIssue, setSelectedMedicalIssue] = useState("");
  const [selectedAge, setSelectedAge] = useState("");

  const [sortBy, setSortBy] = useState<SortBy>("patient_name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const visibleFrom = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const visibleTo = total === 0 ? 0 : visibleFrom + patients.length - 1;

  useEffect(() => {
    async function fetchNames() {
      try {
        const res = await fetch("/api/patient-names");
        if (!res.ok) return;
        const data: { names: string[] } = await res.json();
        setAllNames(data.names || []);
      } catch {
        // ignore name suggestion errors
      }
    }

    fetchNames();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPatients() {
      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(PAGE_SIZE));

        if (search.trim()) params.set("search", search.trim());
        if (selectedMedicalIssue) params.set("medical_issue", selectedMedicalIssue);
        if (selectedAge) params.set("age", selectedAge);

        params.set("sortBy", sortBy);
        params.set("sortOrder", sortOrder);

        const res = await fetch(`/api/patients?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const data: PatientsResponse = await res.json();

        setPatients(data.data);
        setTotal(data.total);
        setPage(data.page);
        setTotalPages(data.totalPages);
      } catch (err: unknown) {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message || "Failed to load patients");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPatients();

    return () => controller.abort();
  }, [page, search, selectedMedicalIssue, selectedAge, sortBy, sortOrder]);

  const medicalIssues = useMemo(() => {
    const set = new Set<string>();
    patients.forEach((p) => {
      if (p.medical_issue) set.add(p.medical_issue);
    });
    return Array.from(set).sort();
  }, [patients]);

  const ages = useMemo(() => {
    const set = new Set<number>();
    patients.forEach((p) => set.add(p.age));
    return Array.from(set).sort((a, b) => a - b);
  }, [patients]);

  const handleSearchSubmit = () => {
    setPage(1);
    setSearch(searchInput);
  };

  useEffect(() => {
    if (!searchInput.trim()) {
      setNameSuggestions([]);
      return;
    }

    const term = searchInput.toLowerCase();
    const matches = allNames
      .filter((name) => name.toLowerCase().includes(term))
      .slice(0, 8);
    setNameSuggestions(matches);
  }, [searchInput, allNames]);

  const handleClearFilters = () => {
    setSearch("");
    setSearchInput("");
    setSelectedMedicalIssue("");
    setSelectedAge("");
    setSortBy("patient_name");
    setSortOrder("asc");
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800 sm:px-8 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:gap-10">
        <header className="rounded-3xl border border-indigo-100 bg-linear-to-br from-white via-white to-indigo-50 px-6 py-8 shadow-sm sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <Link
                href="/"
                className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-600 transition-colors duration-200 hover:bg-indigo-200 focus:outline-none"
              >
                Healthcare Dashboard
              </Link>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
                <Link
                  href="/"
                  className="transition-colors duration-200 hover:text-indigo-600 focus:outline-none"
                >
                  Patient Directory
                </Link>
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                Browse, search, filter, and sort patient records.
              </p>
            </div>
            <div className="w-full max-w-xl lg:w-md">
              <SearchBar
                value={searchInput}
                onChange={setSearchInput}
                onSubmit={handleSearchSubmit}
                suggestions={nameSuggestions}
                onSelectSuggestion={(name) => {
                  setSearchInput(name);
                  setSearch(name);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </header>

        <FilterPanel
          medicalIssues={medicalIssues}
          ages={ages}
          selectedMedicalIssue={selectedMedicalIssue}
          selectedAge={selectedAge}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onMedicalIssueChange={(value) => {
            setSelectedMedicalIssue(value);
            setPage(1);
          }}
          onAgeChange={(value) => {
            setSelectedAge(value);
            setPage(1);
          }}
          onSortByChange={(value) => {
            setSortBy(value);
            setPage(1);
          }}
          onSortOrderChange={(value) => {
            setSortOrder(value);
            setPage(1);
          }}
          onClear={handleClearFilters}
        />

        <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
          {isLoading && (
            <div className="flex h-40 items-center justify-center text-sm text-slate-500">
              Loading patients...
            </div>
          )}

          {error && !isLoading && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Error loading patients: {error}
            </div>
          )}

          {!isLoading && !error && patients.length === 0 && (
            <div className="flex h-40 items-center justify-center text-sm text-slate-500">
              No patients found.
            </div>
          )}

          {!isLoading && !error && patients.length > 0 && (
            <>
              <div className="mb-6 flex flex-col gap-2 border-b border-slate-100 pb-5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  Showing {visibleFrom}-{visibleTo} of {total} patients
                </span>
                <span>
                  Page {page} of {totalPages}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {patients.map((patient) => (
                  <PatientCard key={patient.patient_id} patient={patient} />
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Sorted by {sortBy === "patient_name" ? "name" : "age"} ({sortOrder})
                </span>
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(newPage) => setPage(newPage)}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
