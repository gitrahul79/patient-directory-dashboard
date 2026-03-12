"use client";

import type { Patient } from "@/types/patient";

interface PatientCardProps {
  patient: Patient;
}

export default function PatientCard({ patient }: PatientCardProps) {
  const primaryContact = patient.contact?.[0];
  const avatarSrc = `https://api.dicebear.com/7.x/personas/svg?seed=${encodeURIComponent(
    String(patient.patient_id || patient.patient_name),
  )}`;

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-col items-center text-center">
        <img
          src={avatarSrc}
          alt={patient.patient_name}
          className="mx-auto mb-3 h-16 w-16 rounded-full border border-slate-200 bg-indigo-50 object-cover"
        />
        <div>
          <h3 className="text-lg font-semibold text-slate-800">
            {patient.patient_name}
          </h3>
          <p className="text-sm text-slate-500">Age {patient.age}</p>
          <p className="mt-2 inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
            {patient.medical_issue}
          </p>
        </div>
      </div>

      <div className="mt-1 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700">
        {primaryContact?.email && (
          <p>
            <span className="font-medium">Email: </span>
            <span className="break-all">{primaryContact.email}</span>
          </p>
        )}
        {primaryContact?.number && (
          <p>
            <span className="font-medium">Phone: </span>
            {primaryContact.number}
          </p>
        )}
        {primaryContact?.address && (
          <p>
            <span className="font-medium">Address: </span>
            {primaryContact.address}
          </p>
        )}
      </div>
    </article>
  );
}
