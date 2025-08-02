// src/components/ExportChartButton.jsx
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function ExportChartButton({
  elementId,
  fileName = "chart.pdf",
}) {
  const handleExport = async () => {
    const chartElement = document.getElementById(elementId);
    if (!chartElement) return alert("Chart not found!");

    const canvas = await html2canvas(chartElement, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "px",
      format: [canvas.width, canvas.height],
    });

    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save(fileName);
  };

  return (
    <button
      onClick={handleExport}
      className="
       bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition
    whitespace-nowrap inline-flex items-center justify-center
      "
    >
      📥 PDF
    </button>
  );
}
