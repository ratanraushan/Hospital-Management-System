
import React, { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import "./Prescription.css";

const API_BASE = "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api";

function Prescription() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const patientId = localStorage.getItem("patientId");

  // ============================================================
  // DATE AND TIME HELPERS
  // ============================================================

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return "N/A";

    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime())) return "N/A";

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();

    const monthDifference = today.getMonth() - dob.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < dob.getDate())
    ) {
      age--;
    }

    return age;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return String(date);
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatDateLong = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return String(date);
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) return "N/A";

    const parts = String(time).split(":");

    if (parts.length < 2) return String(time);

    let hour = parseInt(parts[0], 10);
    const minute = parts[1];

    if (isNaN(hour)) return String(time);

    const ampm = hour >= 12 ? "PM" : "AM";

    hour = hour % 12;
    if (hour === 0) hour = 12;

    return `${String(hour).padStart(2, "0")}:${minute} ${ampm}`;
  };

  const getDateValue = (date) => {
    if (!date) return 0;

    const parsedDate = new Date(date);

    if (!isNaN(parsedDate.getTime())) {
      return parsedDate.getTime();
    }

    const match = String(date).match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (match) {
      return new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
      ).getTime();
    }

    return 0;
  };

  // ============================================================
  // BUILD MEDICINE LIST
  // ============================================================

  const buildMedicines = (prescription) => {
    if (!prescription.medicines) return [];

    try {
      const parsed = JSON.parse(prescription.medicines);

      if (Array.isArray(parsed)) {
        return parsed.map((medicine) => ({
          name: medicine.name || "N/A",
          dosage: medicine.dosage || "N/A",
          frequency: medicine.frequency || "N/A",
          duration: medicine.duration || "N/A",
          instructions: medicine.instructions || "N/A",
        }));
      }
    } catch {
      // Medicines may be stored as normal text.
    }

    const names = String(prescription.medicines)
      .split(/\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);

    const dosages = prescription.dosage
      ? String(prescription.dosage)
          .split(/\n|,/)
          .map((item) => item.trim())
      : [];

    const durations = prescription.duration
      ? String(prescription.duration)
          .split(/\n|,/)
          .map((item) => item.trim())
      : [];

    return names.map((medicine, index) => ({
      name: medicine,
      dosage: dosages[index] || "N/A",
      frequency: "N/A",
      duration: durations[index] || "N/A",
      instructions: prescription.instructions || "N/A",
    }));
  };

  // ============================================================
  // LOAD PATIENT PRESCRIPTIONS
  // ============================================================

  useEffect(() => {
    const loadPrescriptions = async () => {
      if (!patientId) {
        setError("Patient ID not found. Please login again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        let patientData = null;

        // LOAD PATIENT INFORMATION
        try {
          const patientResponse = await fetch(
            `${API_BASE}/patients/patient/${encodeURIComponent(patientId)}`
          );

          if (patientResponse.ok) {
            patientData = await patientResponse.json();
          }
        } catch (patientError) {
          console.error("Patient loading error:", patientError);
        }

        // LOAD ALL PRESCRIPTIONS
        const prescriptionResponse = await fetch(
          `${API_BASE}/prescriptions/patient/${encodeURIComponent(patientId)}`
        );

        if (!prescriptionResponse.ok) {
          throw new Error("Unable to load prescriptions.");
        }

        const prescriptionData = await prescriptionResponse.json();

        if (!Array.isArray(prescriptionData)) {
          throw new Error("Invalid prescription data received from server.");
        }

        // LOAD DOCTORS
        let doctors = [];

        try {
          const doctorsResponse = await fetch(`${API_BASE}/doctors`);

          if (doctorsResponse.ok) {
            const doctorData = await doctorsResponse.json();

            if (Array.isArray(doctorData)) {
              doctors = doctorData;
            }
          }
        } catch (doctorError) {
          console.error("Doctor loading error:", doctorError);
        }

        const doctorMap = new Map();

        doctors.forEach((doctor) => {
          if (doctor?.doctorId != null) {
            doctorMap.set(String(doctor.doctorId), doctor);
          }
        });

        // LOAD APPOINTMENTS AND BUILD PRESCRIPTION OBJECTS
        const completePrescriptions = await Promise.all(
          prescriptionData.map(async (prescription) => {
            let appointment = null;

            if (prescription.appointmentId != null) {
              try {
                const appointmentResponse = await fetch(
                  `${API_BASE}/appointments/${encodeURIComponent(
                    prescription.appointmentId
                  )}`
                );

                if (appointmentResponse.ok) {
                  appointment = await appointmentResponse.json();
                }
              } catch (appointmentError) {
                console.error(
                  "Appointment loading error:",
                  appointmentError
                );
              }
            }

            const currentPrescriptionDoctorId =
              prescription.doctorId ||
              appointment?.doctorId ||
              null;

            const doctor =
              currentPrescriptionDoctorId != null
                ? doctorMap.get(String(currentPrescriptionDoctorId))
                : null;

            const appointmentDate =
              appointment?.appointmentDate || null;

            const appointmentTime =
              appointment?.appointmentTime || null;

            return {
              id: prescription.id,
              prescriptionId: prescription.prescriptionId,
              appointmentId: prescription.appointmentId,

              patientId: prescription.patientId || patientId,
              patientName: patientData?.name || "N/A",
              age: calculateAge(patientData?.dateOfBirth),
              gender: patientData?.gender || "N/A",

              doctorId: currentPrescriptionDoctorId || "N/A",
              doctorName:
                doctor?.name || currentPrescriptionDoctorId || "Doctor",
              qualification:
                doctor?.qualification || "Medical Qualification",
              medicalRegistrationNo:
                doctor?.medicalRegistrationNo || "N/A",

              department: appointment?.department || "N/A",

              appointmentDate: formatDate(appointmentDate),
              appointmentTime: formatTime(appointmentTime),
              sortDate: getDateValue(appointmentDate),

              prescriptionNo:
                prescription.prescriptionId || `RX-${prescription.id}`,

              date: formatDateLong(prescription.prescriptionDate),
              time: formatTime(appointmentTime),

              diagnosis: prescription.diagnosis || "Not specified",
              symptoms: appointment?.reason || "Not specified",

              medicines: buildMedicines(prescription),

              advice: prescription.instructions
                ? String(prescription.instructions)
                    .split(/\n/)
                    .map((item) => item.trim())
                    .filter(Boolean)
                : [],
            };
          })
        );

        // LATEST APPOINTMENT FIRST
        completePrescriptions.sort((a, b) => {
          if (b.sortDate !== a.sortDate) {
            return b.sortDate - a.sortDate;
          }

          return (b.appointmentTime || "").localeCompare(
            a.appointmentTime || ""
          );
        });

        setPrescriptions(completePrescriptions);
      } catch (err) {
        console.error("Error loading prescriptions:", err);

        setError(
          err.message || "Unable to load your prescriptions."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPrescriptions();
  }, [patientId]);

  // ============================================================
  // GROUP PRESCRIPTIONS BY APPOINTMENT
  // ============================================================

  const prescriptionGroups = useMemo(() => {
    const groups = new Map();

    prescriptions.forEach((prescription) => {
      const key =
        prescription.appointmentId != null
          ? String(prescription.appointmentId)
          : `prescription-${prescription.id}`;

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(prescription);
    });

    return Array.from(groups.entries()).map(([key, items]) => ({
      key,
      appointmentId: items[0].appointmentId,
      prescriptions: items,
    }));
  }, [prescriptions]);

  // ============================================================
  // DOWNLOAD COMBINED PRESCRIPTION PDF
  // ONE PAGE PER DOCTOR
  // ============================================================

  const downloadCombinedPrescription = (group) => {
    if (!group?.prescriptions?.length) {
      alert("No prescriptions are available for this appointment.");
      return;
    }

    const doc = new jsPDF("p", "mm", "a4");

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const left = 14;
    const right = pageWidth - 14;
    const contentWidth = right - left;

    // DRAW ONE COMPLETE PRESCRIPTION PAGE
    const drawPrescriptionPage = (prescription, pageIndex) => {
      if (pageIndex > 0) {
        doc.addPage();
      }

      const wrappedText = (
        text,
        x,
        y,
        maxWidth,
        fontSize = 9,
        lineHeight = 5
      ) => {
        doc.setFontSize(fontSize);

        const lines = doc.splitTextToSize(
          String(text || "N/A"),
          maxWidth
        );

        doc.text(lines, x, y);

        return y + lines.length * lineHeight;
      };

      const sectionTitle = (title, y) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(15, 91, 140);
        doc.text(title, left, y);

        return y + 7;
      };

      // PAGE BORDER
      doc.setDrawColor(220, 225, 230);
      doc.setLineWidth(0.4);
      doc.rect(7, 7, pageWidth - 14, pageHeight - 14);

      // HOSPITAL LOGO AREA
      doc.setFillColor(230, 242, 249);
      doc.roundedRect(left, 14, 22, 25, 2, 2, "F");

      doc.setDrawColor(15, 91, 140);
      doc.setLineWidth(0.8);
      doc.roundedRect(left, 14, 22, 25, 2, 2, "S");

      // Medical cross
      doc.setFillColor(220, 50, 65);
      doc.rect(left + 9, 18, 4, 17, "F");
      doc.rect(left + 5, 24.5, 12, 4, "F");

      // HOSPITAL NAME
      doc.setTextColor(15, 91, 140);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(21);
      doc.text("MEDCARE HOSPITAL", 43, 22);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(90, 90, 90);

      doc.text(
        "Multispeciality Hospital & Diagnostic Centre",
        43,
        28
      );

      doc.text(
        "123 Hospital Road, New Delhi | +91-98765-43210",
        43,
        33
      );

      // DEMO NOTICE
      doc.setFillColor(250, 244, 220);
      doc.roundedRect(
        43,
        36,
        right - 43,
        5,
        1.5,
        1.5,
        "F"
      );

      doc.setDrawColor(225, 210, 165);
      doc.roundedRect(
        43,
        36,
        right - 43,
        5,
        1.5,
        1.5,
        "S"
      );

      doc.setTextColor(125, 90, 35);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(5.8);

      doc.text(
        "DEMO / SAMPLE DOCUMENT - NOT A VALID MEDICAL PRESCRIPTION",
        43 + (right - 43) / 2,
        39.2,
        { align: "center" }
      );

      // HEADER LINE
      doc.setDrawColor(15, 91, 140);
      doc.setLineWidth(0.8);
      doc.line(left, 43, right, 43);

      // DOCTOR AND PRESCRIPTION INFORMATION
      const doctorBoxY = 47;
      const doctorBoxHeight = 28;

      doc.setFillColor(247, 250, 252);
      doc.rect(left, doctorBoxY, contentWidth, doctorBoxHeight, "F");

      doc.setDrawColor(210, 220, 228);
      doc.rect(left, doctorBoxY, contentWidth, doctorBoxHeight, "S");

      doc.line(
        pageWidth / 2,
        doctorBoxY,
        pageWidth / 2,
        doctorBoxY + doctorBoxHeight
      );

      doc.setTextColor(30, 30, 30);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);

      doc.text(
        prescription.doctorName || "Doctor",
        left + 4,
        53
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);

      doc.text(
        prescription.qualification || "Medical Qualification",
        left + 4,
        59
      );

      doc.text(
        `Medical Registration No.: ${
          prescription.medicalRegistrationNo || "N/A"
        }`,
        left + 4,
        65
      );

      const infoX = pageWidth / 2 + 5;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);

      doc.text(
        `Prescription No.: ${prescription.prescriptionNo || "N/A"}`,
        infoX,
        53
      );

      doc.setFont("helvetica", "normal");

      doc.text(`Date: ${prescription.date || "N/A"}`, infoX, 59);
      doc.text(`Time: ${prescription.time || "N/A"}`, infoX, 65);

      // PATIENT DETAILS
      let y = 84;

      y = sectionTitle("PATIENT DETAILS", y);

      const patientTableY = y;
      const rowHeight = 10;

      const c1 = left;
      const c2 = left + 45;
      const c3 = left + 105;
      const c4 = left + 137;

      const patientRows = [
        [
          "Patient ID",
          prescription.patientId || "N/A",
          "Patient Name",
          prescription.patientName || "N/A",
        ],
        [
          "Age / Gender",
          `${prescription.age || "N/A"} / ${
            prescription.gender || "N/A"
          }`,
          "Department",
          prescription.department || "N/A",
        ],
        [
          "Appointment Date",
          prescription.appointmentDate || "N/A",
          "Appointment Time",
          prescription.appointmentTime || "N/A",
        ],
      ];

      patientRows.forEach((row, index) => {
        const currentY = patientTableY + index * rowHeight;

        doc.setFillColor(235, 244, 248);
        doc.rect(c1, currentY, 45, rowHeight, "F");
        doc.rect(c3, currentY, 32, rowHeight, "F");

        doc.setDrawColor(215, 220, 225);
        doc.rect(c1, currentY, contentWidth, rowHeight, "S");

        doc.line(c2, currentY, c2, currentY + rowHeight);
        doc.line(c3, currentY, c3, currentY + rowHeight);
        doc.line(c4, currentY, c4, currentY + rowHeight);

        doc.setTextColor(50, 60, 65);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);

        doc.text(row[0], c1 + 3, currentY + 6.5);
        doc.text(row[2], c3 + 3, currentY + 6.5);

        doc.setTextColor(45, 45, 45);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);

        doc.text(row[1], c2 + 3, currentY + 6.5);
        doc.text(row[3], c4 + 3, currentY + 6.5);
      });

      y = patientTableY + patientRows.length * rowHeight + 10;

      // DIAGNOSIS AND CLINICAL NOTES
      y = sectionTitle("DIAGNOSIS / CLINICAL NOTES", y);

      doc.setTextColor(40, 40, 40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);

      doc.text("Diagnosis:", left, y);

      doc.setFont("helvetica", "normal");

      y = wrappedText(
        prescription.diagnosis || "Not specified",
        left + 24,
        y,
        contentWidth - 24,
        8.5,
        4.5
      );

      doc.setFont("helvetica", "bold");
      doc.text("Symptoms:", left, y);

      doc.setFont("helvetica", "normal");

      y = wrappedText(
        prescription.symptoms || "Not specified",
        left + 24,
        y,
        contentWidth - 24,
        8.5,
        4.5
      );

      y += 5;

      // PRESCRIPTION TABLE
      y = sectionTitle("Rx — PRESCRIPTION", y);

      const tableX = left;
      const tableWidth = contentWidth;
      const headerHeight = 10;

      const widths = [
        10,
        48,
        30,
        32,
        25,
        tableWidth - 10 - 48 - 30 - 32 - 25,
      ];

      const headers = [
        "#",
        "Medicine",
        "Dosage",
        "Frequency",
        "Duration",
        "Instructions",
      ];

      doc.setFillColor(15, 91, 140);
      doc.rect(tableX, y, tableWidth, headerHeight, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);

      let headerX = tableX;

      headers.forEach((header, index) => {
        doc.text(header, headerX + 2.5, y + 6.5);
        headerX += widths[index];
      });

      let medicineY = y + headerHeight;

      const medicines = prescription.medicines || [];

      medicines.forEach((medicine, index) => {
        const rowHeight = 14;

        if (medicineY + rowHeight > pageHeight - 70) {
          // Keep the footer and signature visible.
          // Continue overflowing content on a new page.
          doc.addPage();
          medicineY = 20;
        }

        if (index % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(tableX, medicineY, tableWidth, rowHeight, "F");
        }

        doc.setDrawColor(210, 215, 220);
        doc.rect(tableX, medicineY, tableWidth, rowHeight, "S");

        let verticalX = tableX;

        widths.forEach((width, columnIndex) => {
          if (columnIndex < widths.length - 1) {
            verticalX += width;
            doc.line(
              verticalX,
              medicineY,
              verticalX,
              medicineY + rowHeight
            );
          }
        });

        const values = [
          String(index + 1),
          medicine.name || "N/A",
          medicine.dosage || "N/A",
          medicine.frequency || "N/A",
          medicine.duration || "N/A",
          medicine.instructions || "N/A",
        ];

        let cellX = tableX;

        doc.setTextColor(45, 45, 45);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);

        values.forEach((value, columnIndex) => {
          const cellWidth = widths[columnIndex];

          const cellLines = doc.splitTextToSize(
            String(value),
            cellWidth - 5
          );

          doc.text(cellLines, cellX + 2.5, medicineY + 6);
          cellX += cellWidth;
        });

        medicineY += rowHeight;
      });

      if (medicines.length === 0) {
        doc.setDrawColor(210, 215, 220);
        doc.rect(tableX, medicineY, tableWidth, 14, "S");

        doc.setTextColor(100, 100, 100);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);

        doc.text(
          "No medicines prescribed.",
          tableX + 3,
          medicineY + 8
        );

        medicineY += 14;
      }

      y = medicineY + 10;

      // ADDITIONAL ADVICE
      if (y < pageHeight - 75) {
        y = sectionTitle("ADDITIONAL ADVICE", y);

        doc.setTextColor(50, 50, 50);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);

        (prescription.advice || []).forEach((item) => {
          const lines = doc.splitTextToSize(
            `• ${item}`,
            contentWidth - 4
          );

          if (y + lines.length * 4.5 > pageHeight - 65) {
            doc.addPage();
            y = 25;
          }

          doc.text(lines, left + 2, y);
          y += lines.length * 4.5 + 1;
        });
      }

      // SIGNATURE
      const signatureY = Math.min(
        y + 8,
        pageHeight - 63
      );

      doc.setDrawColor(80, 80, 80);
      doc.setLineWidth(0.4);

      doc.line(
        left,
        signatureY + 14,
        left + 45,
        signatureY + 14
      );

      doc.setTextColor(40, 40, 40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);

      doc.text(
        "Doctor's Signature",
        left,
        signatureY + 9
      );

      doc.setFont("helvetica", "normal");

      doc.text(
        prescription.doctorName || "Doctor",
        left,
        signatureY + 21
      );

      // DIGITAL SEAL
      const sealX = pageWidth - 43;
      const sealY = signatureY + 9;

      doc.setDrawColor(15, 91, 140);
      doc.setLineWidth(1);
      doc.circle(sealX, sealY, 16, "S");

      doc.setLineWidth(0.5);
      doc.circle(sealX, sealY, 13, "S");

      doc.setTextColor(15, 91, 140);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(4.8);

      doc.text("MEDCARE", sealX, sealY - 8, {
        align: "center",
      });

      doc.text("HOSPITAL", sealX, sealY + 9, {
        align: "center",
      });

      doc.setFillColor(210, 45, 60);
      doc.rect(sealX - 2, sealY - 5, 4, 10, "F");
      doc.rect(sealX - 5, sealY - 2, 10, 4, "F");

      doc.setFontSize(3.8);
      doc.setTextColor(15, 91, 140);

      doc.text("DIGITAL SEAL", sealX, sealY + 13, {
        align: "center",
      });

      // FOOTER
      const footerY = pageHeight - 27;

      doc.setDrawColor(205, 210, 215);
      doc.setLineWidth(0.4);
      doc.line(left, footerY, right, footerY);

      doc.setTextColor(105, 105, 105);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.8);

      doc.text(
        "Digitally generated prescription. MEDCARE Hospital digital seal is automatically applied when this prescription PDF is generated by the Hospital Management System.",
        left,
        footerY + 6
      );

      doc.setTextColor(15, 91, 140);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);

      doc.text(
        "MEDCARE HOSPITAL • Compassion • Care • Cure • Your Health, Our Commitment",
        left,
        footerY + 13
      );
    };

    // CREATE A PAGE FOR EVERY DOCTOR'S PRESCRIPTION
    group.prescriptions.forEach((prescription, index) => {
      drawPrescriptionPage(prescription, index);
    });

    const filePatientId = patientId || "patient";
    const appointmentNumber = group.appointmentId || "unknown";

    doc.save(
      `MedCare_Combined_Prescriptions_${filePatientId}_Appointment_${appointmentNumber}.pdf`
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="prescription-page">
        <div className="no-prescription">
          <div className="prescription-icon">💊</div>
          <h2>Loading Prescriptions...</h2>
          <p>Please wait while we load your medical records.</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error) {
    return (
      <div className="prescription-page">
        <div className="no-prescription">
          <div className="prescription-icon">⚠️</div>
          <h2>Unable to Load Prescriptions</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // PAGE UI
  // ============================================================

  return (
    <div className="prescription-page">

      <div className="prescription-header">
        <span className="page-label">
          MEDICAL RECORDS
        </span>

        <h1>
          My Prescriptions
        </h1>

        <p>
          View prescriptions issued by your doctors
          and download combined PDF documents.
        </p>
      </div>

      <div className="prescription-content">

        {prescriptionGroups.length === 0 ? (
          <div className="no-prescription">
            <div className="prescription-icon">💊</div>

            <h2>
              No Prescriptions Available
            </h2>

            <p>
              Your prescriptions will appear here
              after your doctor creates one.
            </p>
          </div>
        ) : (
          prescriptionGroups.map((group) => (
            <div
              className="prescription-card"
              key={group.key}
            >

              {/* APPOINTMENT HEADER */}

              <div className="prescription-card-header">
                <div>
                  <span className="prescription-label">
                    APPOINTMENT PRESCRIPTIONS
                  </span>

                  <h2>
                    Appointment #{group.appointmentId || "N/A"}
                  </h2>
                </div>

                <span className="prescription-date">
                  {group.prescriptions[0].appointmentDate}
                </span>
              </div>

              {/* DOCTOR PRESCRIPTION SUMMARY */}

              <div className="prescription-info">
                <div>
                  <span>NUMBER OF PRESCRIPTIONS</span>
                  <strong>
                    {group.prescriptions.length}
                  </strong>
                </div>

                <div>
                  <span>PATIENT</span>
                  <strong>
                    {group.prescriptions[0].patientName}
                  </strong>
                </div>

                <div>
                  <span>PATIENT ID</span>
                  <strong>
                    {group.prescriptions[0].patientId}
                  </strong>
                </div>
              </div>

              {/* EACH DOCTOR'S PRESCRIPTION */}

              {group.prescriptions.map((prescription) => (
                <div
                  className="prescription-section"
                  key={prescription.id}
                >
                  <div className="prescription-card-header">
                    <div>
                      <span className="prescription-label">
                        DOCTOR'S PRESCRIPTION
                      </span>

                      <h2>
                        {prescription.doctorName}
                      </h2>
                    </div>

                    <span className="prescription-date">
                      {prescription.date}
                    </span>
                  </div>

                  <div className="prescription-info">
                    <div>
                      <span>PRESCRIPTION NUMBER</span>
                      <strong>
                        {prescription.prescriptionNo}
                      </strong>
                    </div>

                    <div>
                      <span>DOCTOR ID</span>
                      <strong>
                        {prescription.doctorId}
                      </strong>
                    </div>

                    <div>
                      <span>DEPARTMENT</span>
                      <strong>
                        {prescription.department}
                      </strong>
                    </div>

                    <div>
                      <span>DIAGNOSIS</span>
                      <strong>
                        {prescription.diagnosis}
                      </strong>
                    </div>
                  </div>

                  {/* MEDICINES */}

                  <div className="medicine-section">
                    <h3>
                      Medicines
                    </h3>

                    {prescription.medicines.length > 0 ? (
                      prescription.medicines.map(
                        (medicine, medicineIndex) => (
                          <div
                            className="medicine-row"
                            key={medicineIndex}
                          >
                            <strong>
                              {medicine.name}
                            </strong>

                            <span>
                              {medicine.dosage}
                            </span>

                            <span>
                              {medicine.frequency}
                            </span>

                            <span>
                              {medicine.duration}
                            </span>
                          </div>
                        )
                      )
                    ) : (
                      <p>No medicines listed.</p>
                    )}
                  </div>

                  {/* INSTRUCTIONS */}

                  <div className="prescription-instructions">
                    <h3>
                      Doctor's Instructions
                    </h3>

                    <p>
                      {prescription.advice.length > 0
                        ? prescription.advice.join(" ")
                        : "Follow the instructions mentioned in your prescription carefully."}
                    </p>
                  </div>
                </div>
              ))}

              {/* ONE COMBINED PDF BUTTON */}

              <button
                type="button"
                className="download-prescription-btn"
                onClick={() => downloadCombinedPrescription(group)}
              >
                📄 Download All Prescriptions as One PDF
              </button>

            </div>
          ))
        )}

      </div>
    </div>
  );
}

export default Prescription;
