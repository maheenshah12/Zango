"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type VerificationType = "University Student" | "Corporate / Office Worker" | "General Commuter";

type MembershipApplicationProps = {
  splitRideRequired: boolean;
};

export function MembershipApplication({
  splitRideRequired,
}: MembershipApplicationProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Karachi");
  const [institution, setInstitution] = useState("");
  const [verificationType, setVerificationType] = useState<VerificationType>("University Student");
  const [universityEmail, setUniversityEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentIdPhotoName, setStudentIdPhotoName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [corporateIdPhotoName, setCorporateIdPhotoName] = useState("");
  const [cnicNumber, setCnicNumber] = useState("");
  const [error, setError] = useState("");

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAge = Number(age);
    if (!name.trim() || !age.trim() || !phone.trim() || !email.trim()) {
      setError("Complete all required fields to submit your membership application.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (!/^03\d{9}$/.test(phone)) {
      setError("Please enter a valid 11-digit mobile number (e.g., 03001234567).");
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 100) {
      setError("Enter a valid age of 18 or above.");
      return;
    }

    setError("");
    window.localStorage.setItem("zango-membership-draft", JSON.stringify({
      name: name.trim(),
      age: age.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city,
      institution: institution.trim(),
      verificationType,
      universityEmail: universityEmail.trim(),
      studentId: studentId.trim(),
      studentIdPhotoName,
      companyEmail: companyEmail.trim(),
      employeeId: employeeId.trim(),
      corporateIdPhotoName,
      cnicNumber: cnicNumber.trim(),
    }));

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.updateUser({
        data: {
          verification_type: verificationType,
          university_email: universityEmail.trim() || undefined,
          student_id: studentId.trim() || undefined,
          student_id_photo_name: studentIdPhotoName || undefined,
          company_email: companyEmail.trim() || undefined,
          employee_id: employeeId.trim() || undefined,
          corporate_id_photo_name: corporateIdPhotoName || undefined,
          cnic_number: cnicNumber.trim() || undefined,
        },
      }).catch((err) => {
        console.error("Unable to save verification metadata:", err);
      });
    }

    router.push("/membership/application");
  }

  return (
    <div>
      <motion.header
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 border-b-2 border-ink pb-6"
      >
        <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Zango member pass</p>
        <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">CREATE YOUR ZANGO MEMBER PASS.</h1>
        <p className="mt-5 max-w-xl text-base font-bold leading-7">
          Submit the free member-pass form to activate membership and unlock shared rides. Verify your campus, workplace, or commuter identity to unlock Trust Passport badges.
        </p>
      </motion.header>

      {splitRideRequired && (
        <section className="mb-6 border-[3px] border-ink bg-orange p-5 text-white shadow-[5px_5px_0_#171717]" role="status">
          <h2 className="text-xl font-black uppercase">Split a Ride requires active membership.</h2>
          <p className="mt-2 text-sm font-bold leading-6">
            Submit the free Member Pass form to activate membership and continue.
          </p>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_0.72fr]">
        <motion.form
          initial={false}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={submitApplication}
          noValidate
          className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
              Full name <span className="text-orange">*</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ayesha Khan"
                className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              />
            </label>
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
              Age <span className="text-orange">*</span>
              <input
                value={age}
                onChange={(event) => setAge(event.target.value)}
                inputMode="numeric"
                placeholder="26"
                className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              />
            </label>
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
              Phone number <span className="text-orange">*</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 11))}
                placeholder="03001234567"
                inputMode="numeric"
                pattern="03[0-9]{9}"
                maxLength={11}
                className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              />
            </label>
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
              Email <span className="text-orange">*</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ayesha@example.com"
                className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              />
            </label>
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em] sm:col-span-2">
              Institution / University <span className="normal-case text-ink/55">(Optional)</span>
              <select
                value={institution}
                onChange={(event) => setInstitution(event.target.value)}
                className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              >
                <option value="">Select institution</option>
                <option>NED University</option>
                <option>KU</option>
                <option>IBA</option>
                <option>FAST</option>
                <option>Corporate</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em] sm:col-span-2">
              City
              <select
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              >
                <option>Karachi</option>
                <option>Other city</option>
              </select>
            </label>

            <div className="grid gap-4 border-t-2 border-ink pt-5 sm:col-span-2">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.08em]">
                  Verification Type <span className="normal-case text-ink/55">(Optional — unlocks Trust Passport badges)</span>
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {(["University Student", "Corporate / Office Worker", "General Commuter"] as VerificationType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVerificationType(type)}
                      className={`min-h-12 border-2 border-ink px-3 py-2 text-left text-xs font-black uppercase transition-colors ${
                        verificationType === type ? "bg-taxi-yellow" : "bg-cream hover:bg-white"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {verificationType === "University Student" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em]">
                    University Email (.edu.pk)
                    <input
                      type="email"
                      value={universityEmail}
                      onChange={(event) => setUniversityEmail(event.target.value)}
                      placeholder="name@cloud.neduet.edu.pk"
                      className="h-12 border-2 border-ink bg-cream px-3 text-sm font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
                    />
                  </label>
                  <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em]">
                    Student ID / Roll No.
                    <input
                      value={studentId}
                      onChange={(event) => setStudentId(event.target.value)}
                      placeholder="CS-22048"
                      className="h-12 border-2 border-ink bg-cream px-3 text-sm font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
                    />
                  </label>
                  <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em] sm:col-span-2">
                    Student ID Card Photo
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(event) => setStudentIdPhotoName(event.target.files?.[0]?.name ?? "")}
                      className="border-2 border-ink bg-cream p-2.5 text-xs font-bold file:mr-3 file:border-2 file:border-ink file:bg-taxi-yellow file:px-3 file:py-1 file:font-black"
                    />
                  </label>
                </div>
              )}

              {verificationType === "Corporate / Office Worker" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em]">
                    Company Email
                    <input
                      type="email"
                      value={companyEmail}
                      onChange={(event) => setCompanyEmail(event.target.value)}
                      placeholder="name@company.com"
                      className="h-12 border-2 border-ink bg-cream px-3 text-sm font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
                    />
                  </label>
                  <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em]">
                    Employee ID
                    <input
                      value={employeeId}
                      onChange={(event) => setEmployeeId(event.target.value)}
                      placeholder="EMP-1042"
                      className="h-12 border-2 border-ink bg-cream px-3 text-sm font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
                    />
                  </label>
                  <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em] sm:col-span-2">
                    Corporate ID Card
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(event) => setCorporateIdPhotoName(event.target.files?.[0]?.name ?? "")}
                      className="border-2 border-ink bg-cream p-2.5 text-xs font-bold file:mr-3 file:border-2 file:border-ink file:bg-taxi-yellow file:px-3 file:py-1 file:font-black"
                    />
                  </label>
                </div>
              )}

              {verificationType === "General Commuter" && (
                <label className="grid gap-2 text-xs font-black uppercase tracking-[0.08em]">
                  CNIC Number (13 digits)
                  <input
                    value={cnicNumber}
                    onChange={(event) => setCnicNumber(event.target.value.replace(/\D/g, "").slice(0, 13))}
                    inputMode="numeric"
                    maxLength={13}
                    placeholder="4210112345671"
                    className="h-12 border-2 border-ink bg-cream px-3 text-sm font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
                  />
                </label>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-5 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            whileHover={reduceMotion ? undefined : { y: -3, x: -3 }}
            whileTap={reduceMotion ? undefined : { y: 3, x: 3 }}
            className="mt-6 flex min-h-14 w-full items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717] disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none"
          >
            <span>CREATE MEMBER PASS</span>
            <span aria-hidden="true">→</span>
          </motion.button>
        </motion.form>

        <motion.aside
          initial={false}
          animate={{ opacity: 1, x: 0 }}
          className="grid content-start gap-5"
        >
          <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase tracking-[0.14em]">Member pass status</p>
            <h2 className="mt-3 text-3xl font-black uppercase">Not applied</h2>
            <p className="mt-3 text-sm font-bold leading-6">
              Complete and submit the form to activate membership immediately.
            </p>
          </div>

          <div className="border-[3px] border-ink bg-cream p-5 shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase text-orange">Member Pass</p>
            <p className="mt-2 text-sm font-bold leading-6">
              Membership is activated on successful submission and linked to your signed-in account. Verification checks are separate.
            </p>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
