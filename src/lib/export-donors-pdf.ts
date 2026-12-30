import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface DonorSearchItem {
  id: string;
  name: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  lastDonationDate: string;
  isAvailable: boolean;
  role: string;
  isEligible: boolean;
  daysUntilEligible: number;
}

export function exportDonorsToPDF(
  donors: DonorSearchItem[],
  filters: { bloodGroup?: string; district?: string; upazila?: string }
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // Branded Header Bar
  doc.setFillColor(185, 28, 28); // VitalDrop Crimson #B91C1C
  doc.rect(0, 0, 210, 24, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("VitalDrop — Donor Search Results", 14, 15);

  // Filter Summary
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const filterParts = [
    filters.bloodGroup ? `Blood Group: ${filters.bloodGroup}` : "Blood Group: Any",
    filters.district ? `District: ${filters.district}` : "District: Any",
    filters.upazila ? `Upazila: ${filters.upazila}` : "Upazila: Any",
  ];
  doc.text(filterParts.join("   |   "), 14, 33);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Generated: ${new Date().toLocaleString()}   |   Total Matched Donors: ${donors.length}`,
    14,
    39
  );

  // Table
  autoTable(doc, {
    startY: 45,
    head: [["#", "Donor Name", "Blood Group", "District", "Upazila", "Availability", "Eligibility"]],
    body: donors.map((d, index) => [
      String(index + 1),
      d.name,
      d.bloodGroup || "—",
      d.district || "—",
      d.upazila || "—",
      d.isAvailable ? "Available" : "Unavailable",
      d.isEligible ? "Eligible Now" : `Wait ${d.daysUntilEligible}d`,
    ]),
    headStyles: {
      fillColor: [15, 23, 42], // Deep Slate #0F172A
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      2: { cellWidth: 22, halign: "center", fontStyle: "bold" },
    },
  });

  const fileSuffix = [filters.bloodGroup, filters.district].filter(Boolean).join("-") || "results";
  doc.save(`vitaldrop-donors-${fileSuffix.toLowerCase().replace(/[^a-z0-9+-]/g, "_")}.pdf`);
}