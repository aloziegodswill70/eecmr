"use client";

import { useMemo, useState } from "react";

/**
 * WHY this file is structured this way:
 * - Doctor Desk is a single workspace page.
 * - Sidebar collapses to expand workspace (laptop-first).
 * - Each section has Save/Clear + Visit date dropdown for history review.
 * - Later we connect DB: load/save by patientId + visitDate + section.
 */

const SECTIONS = [
  { id: "case_history", label: "Case History" },
  { id: "visual_acuity", label: "Visual Acuity" },
  { id: "external_exam", label: "External Exam" },
  { id: "internal_exam", label: "Internal Exam" },
  { id: "tonometry", label: "Tonometry" },
  { id: "refraction", label: "Refraction" },
  { id: "diagnosis", label: "Diagnosis" },
  { id: "drug_rx", label: "Drug Rx" },
  { id: "lens_rx", label: "Lens Rx" },
  { id: "vitals", label: "Vitals" },
  { id: "investigations", label: "Investigations" },
  { id: "documents", label: "Scanned Documents" },
];

const MOCK_QUEUE = [
  {
    id: "P-0001",
    name: "Okafor John",
    age: 34,
    gender: "Male",
    maritalStatus: "Married",
    status: "Waiting",
    hospitalNo: "EECMR-2026-0001",
    visits: ["2026-02-15", "2026-01-30", "2026-01-05"],
  },
  {
    id: "P-0002",
    name: "Amina Yusuf",
    age: 27,
    gender: "Female",
    maritalStatus: "Single",
    status: "Waiting",
    hospitalNo: "EECMR-2026-0002",
    visits: ["2026-02-15", "2026-01-20"],
  },
  {
    id: "P-0003",
    name: "Ngozi Chukwu",
    age: 41,
    gender: "Female",
    maritalStatus: "Married",
    status: "Waiting",
    hospitalNo: "EECMR-2026-0003",
    visits: ["2026-02-10", "2025-12-18"],
  },
];

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function DoctorsDeskPage() {
  const [queue] = useState(MOCK_QUEUE);
  const [search, setSearch] = useState("");

  // ✅ collapsible sidebar
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [selectedPatientId, setSelectedPatientId] = useState(queue?.[0]?.id || "");
  const [activeSectionId, setActiveSectionId] = useState(SECTIONS[0].id);

  const [openSections, setOpenSections] = useState(() => new Set([SECTIONS[0].id]));
  const [form, setForm] = useState(getEmptyVisitForm());

  // ✅ NEW: neutral date (can be empty)
  const [historyDate, setHistoryDate] = useState(null);

  const filteredQueue = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return queue;
    return queue.filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        p.hospitalNo.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [queue, search]);

  const selectedPatient = useMemo(
    () => queue.find((p) => p.id === selectedPatientId) || null,
    [queue, selectedPatientId]
  );

  const dateOptions = useMemo(() => {
    const t = todayISO();
    const previous = selectedPatient?.visits || [];
    const merged = Array.from(new Set([t, ...previous]));
    merged.sort((a, b) => (a > b ? -1 : 1));
    return merged;
  }, [selectedPatient]);

  function selectPatient(patientId) {
    setSelectedPatientId(patientId);

    // ✅ start fresh + neutral date again
    setHistoryDate(null);
    setForm(getEmptyVisitForm());

    setActiveSectionId("case_history");
    setOpenSections(new Set(["case_history"]));
  }

  function toggleSection(id) {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

    setActiveSectionId(id);
    setSidebarOpen(false);

    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function update(path, value) {
    setForm((prev) => {
      const next = structuredClone(prev);
      const keys = path.split(".");
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  }

  // ✅ section clear: only clear that section
  function clearSection(sectionId) {
    setForm((prev) => {
      const next = structuredClone(prev);
      const empty = getEmptyVisitForm();

      const map = {
        case_history: "caseHistory",
        visual_acuity: "visualAcuity",
        external_exam: "externalExam",
        internal_exam: "internalExam",
        tonometry: "tonometry",
        refraction: "refraction",
        diagnosis: "diagnosis",
        drug_rx: "drugRx",
        lens_rx: "lensRx",
        vitals: "vitals",
        investigations: "investigations",
        documents: "documents",
      };

      const key = map[sectionId];
      next[key] = empty[key];
      return next;
    });
  }

  // ✅ section save: if date not selected, save as TODAY
  function saveSection(sectionId) {
    const dateToSave = historyDate ?? todayISO();

    const payload = {
      patientId: selectedPatientId,
      visitDate: dateToSave,
      sectionId,
      data: form,
    };

    console.log("SAVE SECTION:", payload);
    alert(`✅ Saved ${sectionId.replaceAll("_", " ")} • Date: ${dateToSave} (MVP).`);
  }

  function onChangeHistoryDate(nextVal) {
    // empty => neutral
    setHistoryDate(nextVal ? nextVal : null);
  }

  function useToday() {
    setHistoryDate(todayISO());
  }

  return (
    <div className="w-full">
      <div
        className={`grid gap-4 ${
          sidebarOpen ? "lg:grid-cols-[360px_1fr]" : "lg:grid-cols-[80px_1fr]"
        }`}
      >
        {/* LEFT: Sidebar */}
        <aside className="card p-3 h-fit lg:sticky lg:top-24">
          {/* Sidebar toggle */}
          <div className="flex items-center justify-between gap-2">
            {sidebarOpen ? (
              <div>
                <p className="font-bold text-[17px]">Doctor Desk</p>
                <p className="text-xs text-clinicMuted">Queue + Sections</p>
              </div>
            ) : (
              <div className="text-xs text-clinicMuted font-semibold">MENU</div>
            )}

            <button
              type="button"
              className="btn-ghost px-3 py-2"
              onClick={() => setSidebarOpen((s) => !s)}
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {sidebarOpen ? "⟨⟨" : "⟩⟩"}
            </button>
          </div>

          {/* Sidebar content */}
          {sidebarOpen ? (
            <>
              {/* Queue */}
              <div className="mt-4 flex items-center justify-between">
                <h2 className="font-semibold text-[16px]">Reception Queue</h2>
                <span className="text-xs text-clinicMuted">{filteredQueue.length}</span>
              </div>

              <div className="mt-3">
                <input
                  className="input"
                  placeholder="Search name / hospital no..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="mt-4 space-y-2 max-h-[260px] overflow-auto pr-1">
                {filteredQueue.map((p) => {
                  const isActive = p.id === selectedPatientId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => selectPatient(p.id)}
                      className={`w-full text-left rounded-xl border px-3 py-3 transition
                        ${
                          isActive
                            ? "border-clinicGold/70 bg-white/5"
                            : "border-clinicBorder hover:bg-white/5"
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-[16px]">{p.name}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full border
                          ${
                            isActive
                              ? "border-clinicGold/60 text-clinicGold"
                              : "border-clinicBorder text-clinicMuted"
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-sm text-clinicMuted mt-1">
                        {p.hospitalNo} • {p.gender} • {p.age}y
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Sections */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[16px]">Clinical Sections</h3>
                  <span className="text-xs text-clinicMuted">Click to open</span>
                </div>

                <div className="mt-3 grid gap-2">
                  {SECTIONS.map((s) => {
                    const isActive = s.id === activeSectionId;
                    return (
                      <button
                        key={s.id}
                        onClick={() => toggleSection(s.id)}
                        className={`w-full text-left rounded-lg border px-3 py-3 text-[15px] font-semibold transition
                          ${
                            isActive
                              ? "border-clinicRed/70 bg-clinicRed/15"
                              : "border-clinicBorder hover:bg-white/5"
                          }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            // collapsed sidebar icons list (simple)
            <div className="mt-4 grid gap-2">
              {SECTIONS.slice(0, 6).map((s) => (
                <button
                  key={s.id}
                  onClick={() => toggleSection(s.id)}
                  className="btn-ghost w-full py-3"
                  title={s.label}
                >
                  •
                </button>
              ))}
              <button className="btn-ghost w-full py-3" onClick={() => setSidebarOpen(true)}>
                ☰
              </button>
            </div>
          )}
        </aside>

        {/* RIGHT: Workspace */}
        <section className="space-y-5">
          {/* Patient Header (NO global date / NO global save-clear) */}
          <div className="card p-5 lg:sticky lg:top-24 z-40">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div>
                  <p className="text-sm text-clinicMuted font-semibold">Selected Patient</p>
                  <p className="text-2xl font-extrabold mt-1">
                    {selectedPatient?.name || "No patient selected"}
                  </p>

                  <p className="text-[15px] text-clinicMuted mt-2">
                    <span className="font-semibold text-clinicText">
                      {selectedPatient?.hospitalNo || "—"}
                    </span>{" "}
                    • {selectedPatient?.gender || "—"} • {selectedPatient?.age ?? "—"}y •{" "}
                    {selectedPatient?.maritalStatus || "—"} • {selectedPatient?.status || "—"}
                  </p>
                </div>

                <button className="btn-accent h-fit" onClick={() => setSidebarOpen(true)}>
                  Open Menu
                </button>
              </div>

              {/* Current working date info */}
              <div className="rounded-xl border border-clinicBorder bg-white/5 p-3 text-sm">
                <span className="text-clinicMuted">Working date:</span>{" "}
                <span className="font-bold text-clinicGold">
                  {historyDate ?? "No date selected (saving as Today)"}
                </span>
              </div>
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-4">
            <SectionShell
              id="case_history"
              title="Case History"
              open={openSections.has("case_history")}
              onToggle={() => toggleSection("case_history")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("case_history")}
                  onClear={() => clearSection("case_history")}
                />
              }
            >
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Chief Complaint" hint="What brought the patient today?">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.caseHistory.chiefComplaint}
                    onChange={(e) => update("caseHistory.chiefComplaint", e.target.value)}
                    placeholder="e.g., Blurry vision, headache, eye pain..."
                  />
                </Field>

                <Field label="Duration">
                  <input
                    className="input"
                    value={form.caseHistory.duration}
                    onChange={(e) => update("caseHistory.duration", e.target.value)}
                    placeholder="e.g., 2 weeks"
                  />
                </Field>

                <Field label="Ocular History">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.caseHistory.ocularHistory}
                    onChange={(e) => update("caseHistory.ocularHistory", e.target.value)}
                    placeholder="Past eye conditions, surgeries, glasses..."
                  />
                </Field>

                <Field label="Medical History">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.caseHistory.medicalHistory}
                    onChange={(e) => update("caseHistory.medicalHistory", e.target.value)}
                    placeholder="HTN, DM, asthma, etc..."
                  />
                </Field>

                <Field label="Drug History">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.caseHistory.drugHistory}
                    onChange={(e) => update("caseHistory.drugHistory", e.target.value)}
                    placeholder="Current medications..."
                  />
                </Field>

                <Field label="Allergy">
                  <input
                    className="input"
                    value={form.caseHistory.allergy}
                    onChange={(e) => update("caseHistory.allergy", e.target.value)}
                    placeholder="e.g., Penicillin"
                  />
                </Field>

                <Field label="Family History">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.caseHistory.familyHistory}
                    onChange={(e) => update("caseHistory.familyHistory", e.target.value)}
                    placeholder="Glaucoma, cataract, etc..."
                  />
                </Field>

                <Field label="Social History">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.caseHistory.socialHistory}
                    onChange={(e) => update("caseHistory.socialHistory", e.target.value)}
                    placeholder="Smoking, alcohol, occupation..."
                  />
                </Field>
              </div>
            </SectionShell>

            <SectionShell
              id="visual_acuity"
              title="Visual Acuity"
              open={openSections.has("visual_acuity")}
              onToggle={() => toggleSection("visual_acuity")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("visual_acuity")}
                  onClear={() => clearSection("visual_acuity")}
                />
              }
            >
              <SimpleTable
                columns={["Eye", "Distance", "Near", "Pinhole"]}
                rows={[
                  {
                    key: "OD",
                    label: "OD (Right)",
                    fields: [
                      { path: "visualAcuity.OD.distance", placeholder: "6/6" },
                      { path: "visualAcuity.OD.near", placeholder: "N6" },
                      { path: "visualAcuity.OD.pinhole", placeholder: "PH 6/6" },
                    ],
                  },
                  {
                    key: "OS",
                    label: "OS (Left)",
                    fields: [
                      { path: "visualAcuity.OS.distance", placeholder: "6/9" },
                      { path: "visualAcuity.OS.near", placeholder: "N8" },
                      { path: "visualAcuity.OS.pinhole", placeholder: "PH 6/6" },
                    ],
                  },
                ]}
                value={form}
                onChange={update}
              />
            </SectionShell>

            <SectionShell
              id="external_exam"
              title="External Examination"
              open={openSections.has("external_exam")}
              onToggle={() => toggleSection("external_exam")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("external_exam")}
                  onClear={() => clearSection("external_exam")}
                />
              }
            >
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Lids">
                  <input
                    className="input"
                    value={form.externalExam.lids}
                    onChange={(e) => update("externalExam.lids", e.target.value)}
                    placeholder="Normal / Ptosis / Swelling..."
                  />
                </Field>

                <Field label="Conjunctiva">
                  <input
                    className="input"
                    value={form.externalExam.conjunctiva}
                    onChange={(e) => update("externalExam.conjunctiva", e.target.value)}
                    placeholder="Normal / Hyperemia..."
                  />
                </Field>

                <Field label="Cornea">
                  <input
                    className="input"
                    value={form.externalExam.cornea}
                    onChange={(e) => update("externalExam.cornea", e.target.value)}
                    placeholder="Clear / Opacity..."
                  />
                </Field>

                <Field label="Pupil">
                  <input
                    className="input"
                    value={form.externalExam.pupil}
                    onChange={(e) => update("externalExam.pupil", e.target.value)}
                    placeholder="RRL / RAPD..."
                  />
                </Field>
              </div>
            </SectionShell>

            <SectionShell
              id="internal_exam"
              title="Internal Examination"
              open={openSections.has("internal_exam")}
              onToggle={() => toggleSection("internal_exam")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("internal_exam")}
                  onClear={() => clearSection("internal_exam")}
                />
              }
            >
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Disc">
                  <input
                    className="input"
                    value={form.internalExam.disc}
                    onChange={(e) => update("internalExam.disc", e.target.value)}
                    placeholder="CDR, pallor, margins..."
                  />
                </Field>
                <Field label="Macula">
                  <input
                    className="input"
                    value={form.internalExam.macula}
                    onChange={(e) => update("internalExam.macula", e.target.value)}
                    placeholder="Normal / Edema..."
                  />
                </Field>
                <Field label="Vessels">
                  <input
                    className="input"
                    value={form.internalExam.vessels}
                    onChange={(e) => update("internalExam.vessels", e.target.value)}
                    placeholder="AV nicking, attenuation..."
                  />
                </Field>
                <Field label="Periphery">
                  <input
                    className="input"
                    value={form.internalExam.periphery}
                    onChange={(e) => update("internalExam.periphery", e.target.value)}
                    placeholder="Holes, tears, degeneration..."
                  />
                </Field>
              </div>
            </SectionShell>

            <SectionShell
              id="tonometry"
              title="Tonometry"
              open={openSections.has("tonometry")}
              onToggle={() => toggleSection("tonometry")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("tonometry")}
                  onClear={() => clearSection("tonometry")}
                />
              }
            >
              <SimpleTable
                columns={["Eye", "IOP (mmHg)", "Method", "Time"]}
                rows={[
                  {
                    key: "OD",
                    label: "OD (Right)",
                    fields: [
                      { path: "tonometry.OD.iop", placeholder: "e.g., 14" },
                      { path: "tonometry.OD.method", placeholder: "NCT / GAT" },
                      { path: "tonometry.OD.time", placeholder: "10:15" },
                    ],
                  },
                  {
                    key: "OS",
                    label: "OS (Left)",
                    fields: [
                      { path: "tonometry.OS.iop", placeholder: "e.g., 16" },
                      { path: "tonometry.OS.method", placeholder: "NCT / GAT" },
                      { path: "tonometry.OS.time", placeholder: "10:16" },
                    ],
                  },
                ]}
                value={form}
                onChange={update}
              />
            </SectionShell>

            <SectionShell
              id="refraction"
              title="Refraction (Objective / Subjective / Cycloplegic)"
              open={openSections.has("refraction")}
              onToggle={() => toggleSection("refraction")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("refraction")}
                  onClear={() => clearSection("refraction")}
                />
              }
            >
              <RefractionTabs form={form} update={update} />
            </SectionShell>

            <SectionShell
              id="diagnosis"
              title="Diagnosis"
              open={openSections.has("diagnosis")}
              onToggle={() => toggleSection("diagnosis")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("diagnosis")}
                  onClear={() => clearSection("diagnosis")}
                />
              }
            >
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Primary Diagnosis">
                  <input
                    className="input"
                    value={form.diagnosis.primary}
                    onChange={(e) => update("diagnosis.primary", e.target.value)}
                    placeholder="e.g., Myopia OU"
                  />
                </Field>
                <Field label="Secondary Diagnosis">
                  <input
                    className="input"
                    value={form.diagnosis.secondary}
                    onChange={(e) => update("diagnosis.secondary", e.target.value)}
                    placeholder="e.g., Allergic conjunctivitis"
                  />
                </Field>
                <Field label="Notes">
                  <textarea
                    className="input min-h-[110px]"
                    value={form.diagnosis.notes}
                    onChange={(e) => update("diagnosis.notes", e.target.value)}
                    placeholder="Clinical notes..."
                  />
                </Field>
              </div>
            </SectionShell>

            <SectionShell
              id="drug_rx"
              title="Drug Prescription (Drug Rx)"
              open={openSections.has("drug_rx")}
              onToggle={() => toggleSection("drug_rx")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("drug_rx")}
                  onClear={() => clearSection("drug_rx")}
                />
              }
            >
              <RxTable
                title="Drugs"
                value={form.drugRx}
                onChange={(next) => update("drugRx", next)}
                placeholder={{ name: "Drug name", dose: "Dose", freq: "Frequency", dur: "Duration" }}
              />
            </SectionShell>

            <SectionShell
              id="lens_rx"
              title="Final Lens Prescription (Lens Rx)"
              open={openSections.has("lens_rx")}
              onToggle={() => toggleSection("lens_rx")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("lens_rx")}
                  onClear={() => clearSection("lens_rx")}
                />
              }
            >
              <SimpleTable
                columns={["Eye", "Sphere", "Cyl", "Axis", "Add", "VA"]}
                rows={[
                  {
                    key: "OD",
                    label: "OD (Right)",
                    fields: [
                      { path: "lensRx.OD.sph", placeholder: "-1.00" },
                      { path: "lensRx.OD.cyl", placeholder: "-0.50" },
                      { path: "lensRx.OD.axis", placeholder: "180" },
                      { path: "lensRx.OD.add", placeholder: "+2.00" },
                      { path: "lensRx.OD.va", placeholder: "6/6" },
                    ],
                  },
                  {
                    key: "OS",
                    label: "OS (Left)",
                    fields: [
                      { path: "lensRx.OS.sph", placeholder: "-1.25" },
                      { path: "lensRx.OS.cyl", placeholder: "-0.75" },
                      { path: "lensRx.OS.axis", placeholder: "175" },
                      { path: "lensRx.OS.add", placeholder: "+2.00" },
                      { path: "lensRx.OS.va", placeholder: "6/6" },
                    ],
                  },
                ]}
                value={form}
                onChange={update}
              />
            </SectionShell>

            <SectionShell
              id="vitals"
              title="Vitals"
              open={openSections.has("vitals")}
              onToggle={() => toggleSection("vitals")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("vitals")}
                  onClear={() => clearSection("vitals")}
                />
              }
            >
              <div className="grid md:grid-cols-3 gap-5">
                <Field label="Blood Pressure">
                  <input
                    className="input"
                    value={form.vitals.bp}
                    onChange={(e) => update("vitals.bp", e.target.value)}
                    placeholder="e.g., 120/80"
                  />
                </Field>
                <Field label="Pulse">
                  <input
                    className="input"
                    value={form.vitals.pulse}
                    onChange={(e) => update("vitals.pulse", e.target.value)}
                    placeholder="e.g., 78 bpm"
                  />
                </Field>
                <Field label="Temperature">
                  <input
                    className="input"
                    value={form.vitals.temp}
                    onChange={(e) => update("vitals.temp", e.target.value)}
                    placeholder="e.g., 36.7°C"
                  />
                </Field>
              </div>
            </SectionShell>

            <SectionShell
              id="investigations"
              title="Investigations"
              open={openSections.has("investigations")}
              onToggle={() => toggleSection("investigations")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("investigations")}
                  onClear={() => clearSection("investigations")}
                />
              }
            >
              <RxTable
                title="Investigations"
                value={form.investigations}
                onChange={(next) => update("investigations", next)}
                placeholder={{ name: "Test", dose: "Result", freq: "Notes", dur: "Date" }}
                headers={["Test", "Result", "Notes", "Date"]}
              />
            </SectionShell>

            <SectionShell
              id="documents"
              title="Scanned Documents"
              open={openSections.has("documents")}
              onToggle={() => toggleSection("documents")}
              actions={
                <SectionActions
                  dateOptions={dateOptions}
                  historyDate={historyDate}
                  onChangeHistoryDate={onChangeHistoryDate}
                  onUseToday={useToday}
                  onSave={() => saveSection("documents")}
                  onClear={() => clearSection("documents")}
                />
              }
            >
              <div className="grid gap-4">
                <p className="text-[15px] text-clinicMuted">
                  Upload + preview comes next. It will save per visit date.
                </p>

                <div className="grid md:grid-cols-2 gap-5">
                  <div className="card p-4">
                    <p className="font-bold text-[16px]">Upload</p>
                    <p className="text-sm text-clinicMuted mt-1">PDF, JPG, PNG</p>
                    <input className="input mt-3" type="file" />
                    <button className="btn-accent mt-3 w-full" type="button">
                      Attach to This Visit
                    </button>
                  </div>

                  <div className="card p-4">
                    <p className="font-bold text-[16px]">Previously Attached</p>
                    <p className="text-sm text-clinicMuted mt-1">Loads by date later</p>
                    <div className="mt-3 space-y-2">
                      <div className="rounded-lg border border-clinicBorder p-3 text-sm">
                        <p className="font-semibold">No documents yet</p>
                        <p className="text-xs text-clinicMuted mt-1">
                          Once upload is connected, you’ll see files here.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SectionShell>
          </div>

          <div className="h-10" />
        </section>
      </div>
    </div>
  );
}

/* -------------------------
   Components
-------------------------- */

function SectionShell({ id, title, open, onToggle, actions, children }) {
  return (
    <div id={id} className="card overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full text-left px-5 py-4 flex items-center justify-between border-b border-clinicBorder"
      >
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-clinicGold" />
          <h3 className="font-extrabold text-[18px]">{title}</h3>
        </div>
        <span className="text-sm text-clinicMuted font-semibold">{open ? "Collapse" : "Expand"}</span>
      </button>

      {open ? (
        <div className="p-5">
          {actions ? <div className="mb-4">{actions}</div> : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}

/**
 * ✅ UPDATED:
 * - Uses .select (stand out)
 * - Adds neutral option
 * - Adds "Use Today" standout button
 */
function SectionActions({
  dateOptions,
  historyDate,
  onChangeHistoryDate,
  onUseToday,
  onSave,
  onClear,
}) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
      <div className="w-full lg:w-[420px]">
        <p className="text-sm text-clinicMuted font-semibold mb-2">Visit Date (History)</p>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3">
          <select
            className="select"
            value={historyDate ?? ""}
            onChange={(e) => onChangeHistoryDate(e.target.value)}
          >
            <option value="">— No date selected (save as Today) —</option>
            {dateOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button type="button" className="btn-date px-5" onClick={onUseToday}>
            Use Today
          </button>
        </div>

        <p className="text-xs text-clinicMuted mt-2">
          Select a date only when reviewing history. Empty = save as Today.
        </p>
      </div>

      <div className="flex gap-3">
        <button className="btn-primary" type="button" onClick={onSave}>
          Save Section
        </button>
        <button className="btn-ghost" type="button" onClick={onClear}>
          Clear Section
        </button>
      </div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="label">{label}</p>
        {hint ? <p className="text-xs text-clinicMuted">{hint}</p> : null}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function SimpleTable({ columns, rows, value, onChange }) {
  return (
    <div className="overflow-auto border border-clinicBorder rounded-xl">
      <table className="tableBase min-w-[880px]">
        <thead className="bg-white/5">
          <tr>
            <th className="text-left p-4 border-b border-clinicBorder w-[220px]"></th>
            {columns.slice(1).map((c) => (
              <th key={c} className="text-left p-4 border-b border-clinicBorder font-bold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-clinicBorder/60 last:border-b-0">
              <td className="p-4 font-bold">{r.label}</td>
              {r.fields.map((f) => (
                <td key={f.path} className="p-3">
                  <input
                    className="input"
                    value={getByPath(value, f.path)}
                    onChange={(e) => onChange(f.path, e.target.value)}
                    placeholder={f.placeholder}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RxTable({ title, value, onChange, placeholder, headers }) {
  const cols = headers || ["Drug", "Dose", "Frequency", "Duration"];

  function addRow() {
    onChange([...value, { name: "", dose: "", freq: "", dur: "" }]);
  }
  function removeRow(idx) {
    onChange(value.filter((_, i) => i !== idx));
  }
  function updateRow(idx, key, val) {
    onChange(value.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <p className="font-extrabold text-[17px]">{title}</p>
        <button className="btn-accent" type="button" onClick={addRow}>
          + Add Row
        </button>
      </div>

      <div className="overflow-auto border border-clinicBorder rounded-xl">
        <table className="tableBase min-w-[980px]">
          <thead className="bg-white/5">
            <tr>
              <th className="text-left p-4 border-b border-clinicBorder w-[52px]">#</th>
              <th className="text-left p-4 border-b border-clinicBorder font-bold">{cols[0]}</th>
              <th className="text-left p-4 border-b border-clinicBorder font-bold">{cols[1]}</th>
              <th className="text-left p-4 border-b border-clinicBorder font-bold">{cols[2]}</th>
              <th className="text-left p-4 border-b border-clinicBorder font-bold">{cols[3]}</th>
              <th className="text-left p-4 border-b border-clinicBorder w-[110px]">Action</th>
            </tr>
          </thead>
          <tbody>
            {value.length === 0 ? (
              <tr>
                <td className="p-5 text-clinicMuted" colSpan={6}>
                  No rows yet. Click <span className="text-clinicGold font-bold">Add Row</span>.
                </td>
              </tr>
            ) : (
              value.map((row, idx) => (
                <tr key={idx} className="border-b border-clinicBorder/60 last:border-b-0">
                  <td className="p-4 text-clinicMuted">{idx + 1}</td>

                  <td className="p-3">
                    <input
                      className="input"
                      value={row.name}
                      onChange={(e) => updateRow(idx, "name", e.target.value)}
                      placeholder={placeholder?.name || "Name"}
                    />
                  </td>

                  <td className="p-3">
                    <input
                      className="input"
                      value={row.dose}
                      onChange={(e) => updateRow(idx, "dose", e.target.value)}
                      placeholder={placeholder?.dose || "Dose"}
                    />
                  </td>

                  <td className="p-3">
                    <input
                      className="input"
                      value={row.freq}
                      onChange={(e) => updateRow(idx, "freq", e.target.value)}
                      placeholder={placeholder?.freq || "Frequency"}
                    />
                  </td>

                  <td className="p-3">
                    <input
                      className="input"
                      value={row.dur}
                      onChange={(e) => updateRow(idx, "dur", e.target.value)}
                      placeholder={placeholder?.dur || "Duration"}
                    />
                  </td>

                  <td className="p-3">
                    <button className="btn-ghost w-full" type="button" onClick={() => removeRow(idx)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RefractionTabs({ form, update }) {
  const [tab, setTab] = useState("objective");
  const tabs = [
    { id: "objective", label: "Objective" },
    { id: "subjective", label: "Subjective" },
    { id: "cycloplegic", label: "Cycloplegic" },
  ];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg border px-4 py-3 text-[15px] font-bold transition
              ${
                tab === t.id
                  ? "border-clinicGold/70 bg-clinicGold/15 text-clinicGold"
                  : "border-clinicBorder hover:bg-white/5"
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "objective" ? (
        <RefractionTable title="Objective Refraction" basePath="refraction.objective" form={form} update={update} />
      ) : null}

      {tab === "subjective" ? (
        <RefractionTable title="Subjective Refraction" basePath="refraction.subjective" form={form} update={update} />
      ) : null}

      {tab === "cycloplegic" ? (
        <RefractionTable title="Cycloplegic Refraction" basePath="refraction.cycloplegic" form={form} update={update} />
      ) : null}
    </div>
  );
}

function RefractionTable({ title, basePath, form, update }) {
  return (
    <div className="grid gap-3">
      <p className="font-extrabold text-[17px]">{title}</p>

      <SimpleTable
        columns={["Eye", "Sphere", "Cyl", "Axis", "VA"]}
        rows={[
          {
            key: "OD",
            label: "OD (Right)",
            fields: [
              { path: `${basePath}.OD.sph`, placeholder: "-1.00" },
              { path: `${basePath}.OD.cyl`, placeholder: "-0.50" },
              { path: `${basePath}.OD.axis`, placeholder: "180" },
              { path: `${basePath}.OD.va`, placeholder: "6/6" },
            ],
          },
          {
            key: "OS",
            label: "OS (Left)",
            fields: [
              { path: `${basePath}.OS.sph`, placeholder: "-1.25" },
              { path: `${basePath}.OS.cyl`, placeholder: "-0.75" },
              { path: `${basePath}.OS.axis`, placeholder: "175" },
              { path: `${basePath}.OS.va`, placeholder: "6/6" },
            ],
          },
        ]}
        value={form}
        onChange={update}
      />
    </div>
  );
}

function getByPath(obj, path) {
  const keys = path.split(".");
  let cur = obj;
  for (const k of keys) cur = cur?.[k];
  return cur ?? "";
}

function getEmptyVisitForm() {
  return {
    caseHistory: {
      chiefComplaint: "",
      duration: "",
      ocularHistory: "",
      medicalHistory: "",
      drugHistory: "",
      allergy: "",
      familyHistory: "",
      socialHistory: "",
    },
    visualAcuity: {
      OD: { distance: "", near: "", pinhole: "" },
      OS: { distance: "", near: "", pinhole: "" },
    },
    externalExam: { lids: "", conjunctiva: "", cornea: "", pupil: "" },
    internalExam: { disc: "", macula: "", vessels: "", periphery: "" },
    tonometry: {
      OD: { iop: "", method: "", time: "" },
      OS: { iop: "", method: "", time: "" },
    },
    refraction: {
      objective: { OD: { sph: "", cyl: "", axis: "", va: "" }, OS: { sph: "", cyl: "", axis: "", va: "" } },
      subjective: { OD: { sph: "", cyl: "", axis: "", va: "" }, OS: { sph: "", cyl: "", axis: "", va: "" } },
      cycloplegic: { OD: { sph: "", cyl: "", axis: "", va: "" }, OS: { sph: "", cyl: "", axis: "", va: "" } },
    },
    diagnosis: { primary: "", secondary: "", notes: "" },
    drugRx: [],
    lensRx: {
      OD: { sph: "", cyl: "", axis: "", add: "", va: "" },
      OS: { sph: "", cyl: "", axis: "", add: "", va: "" },
    },
    vitals: { bp: "", pulse: "", temp: "" },
    investigations: [],
    documents: [],
  };
}
