"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-dark btn-sm">
      <Printer size={14} /> Print / save as PDF
    </button>
  );
}
