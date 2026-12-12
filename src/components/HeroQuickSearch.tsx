"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Search, Stethoscope } from "lucide-react";
import type { DoctorDTO } from "@/types/hospil";

export default function HeroQuickSearch({
  doctors,
}: {
  doctors: DoctorDTO[];
}) {
  const router = useRouter();
  const departments = useMemo(
    () => ["All Departments", ...Array.from(new Set(doctors.map((d) => d.department)))],
    [doctors]
  );

  const [department, setDepartment] = useState("All Departments");
  const [doctorId, setDoctorId] = useState("");

  const filteredDoctors = useMemo(() => {
    if (department === "All Departments") return doctors;
    return doctors.filter((d) => d.department === department);
  }, [doctors, department]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (doctorId) {
      router.push(`/doctors/${doctorId}`);
      return;
    }
    if (department !== "All Departments") {
      router.push(`/appointment?department=${encodeURIComponent(department)}`);
      return;
    }
    router.push("/doctors");
  }

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl shadow-[#0A1D37]/10 border border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
    >
      <div className="md:col-span-4">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Medical Department
        </label>
        <div className="relative">
          <Stethoscope className="w-4 h-4 text-teal-600 absolute left-3.5 top-3" />
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setDoctorId("");
            }}
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-[#0A1D37] focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {departments.map((dep) => (
              <option key={dep} value={dep}>
                {dep}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="md:col-span-5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Select Specialist ({1} Available)
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-teal-600 absolute left-3.5 top-3" />
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-[#0A1D37] focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Specialists in Selected Department</option>
            {filteredDoctors.map((doc) => (
              <option key={doc._id} value={doc._id}>
                {doc.name} — {doc.specialty}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="md:col-span-3">
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-md shadow-teal-600/20 transition-all cursor-pointer"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>{doctorId ? "See Details & Book" : "Find Doctor"}</span>
        </button>
      </div>
    </form>
  );
}
