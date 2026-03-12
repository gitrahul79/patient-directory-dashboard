"use client";

interface FilterPanelProps {
  medicalIssues: string[];
  ages: number[];
  selectedMedicalIssue: string;
  selectedAge: string;
  sortBy: "patient_name" | "age";
  sortOrder: "asc" | "desc";
  onMedicalIssueChange: (value: string) => void;
  onAgeChange: (value: string) => void;
  onSortByChange: (value: "patient_name" | "age") => void;
  onSortOrderChange: (value: "asc" | "desc") => void;
  onClear: () => void;
}

export default function FilterPanel({
  medicalIssues,
  ages,
  selectedMedicalIssue,
  selectedAge,
  sortBy,
  sortOrder,
  onMedicalIssueChange,
  onAgeChange,
  onSortByChange,
  onSortOrderChange,
  onClear,
}: FilterPanelProps) {
  return (
    <div className="flex w-full flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-5 text-sm shadow-sm sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Filter Patients
        </span>
        <select
          value={selectedMedicalIssue}
          onChange={(e) => onMedicalIssueChange(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition-colors duration-200 hover:border-indigo-400 focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">All medical issues</option>
          {medicalIssues.map((issue) => (
            <option key={issue} value={issue}>
              {issue}
            </option>
          ))}
        </select>

        <select
          value={selectedAge}
          onChange={(e) => onAgeChange(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition-colors duration-200 hover:border-indigo-400 focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">All ages</option>
          {ages.map((age) => (
            <option key={age} value={age}>
              Age {age}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sort by</span>
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as "patient_name" | "age")}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition-colors duration-200 hover:border-indigo-400 focus:ring-2 focus:ring-indigo-400"
        >
          <option value="patient_name">Name</option>
          <option value="age">Age</option>
        </select>
        <select
          value={sortOrder}
          onChange={(e) => onSortOrderChange(e.target.value as "asc" | "desc")}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition-colors duration-200 hover:border-indigo-400 focus:ring-2 focus:ring-indigo-400"
        >
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>

        <button
          type="button"
          onClick={onClear}
          className="rounded-full border border-slate-300 px-4 py-2.5 text-xs font-medium text-slate-700 transition-colors duration-200 hover:bg-indigo-50 focus:outline-none"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
