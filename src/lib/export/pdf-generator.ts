import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ValidationSession } from "@/types/validation";
import { formatCurrency, formatDate } from "@/lib/utils";

/**
 * Generates a structured multi-section PDF validation report using jsPDF & autoTable.
 */
export function generateValidationPdf(session: ValidationSession): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 60;

  const ensureSpace = (needed = 80) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 50;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(180, 118, 30); // Warm amber accent
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(217, 154, 69);
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
  };

  const addParagraph = (text: string, fontSize = 10) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(40, 40, 38);
    const lines = doc.splitTextToSize(text || "Unavailable", maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(18);
      doc.text(line, margin, y);
      y += fontSize + 4;
    }
    y += 6;
  };

  // 1. COVER PAGE
  doc.setFillColor(17, 17, 15);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(217, 154, 69);
  doc.text("STARTANALYZE  |  AUTONOMOUS STARTUP INTELLIGENCE", margin, 110);

  doc.setFontSize(26);
  doc.setTextColor(243, 240, 232);
  const titleLines = doc.splitTextToSize(
    session.input.startupName || session.input.startupIdea,
    maxWidth
  ) as string[];
  doc.text(titleLines, margin, 160);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(150, 147, 138);
  const descLines = doc.splitTextToSize(session.input.shortDescription, maxWidth) as string[];
  doc.text(descLines, margin, 220);

  if (session.isDemo) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(215, 174, 102);
    doc.text("DEMO DATA — NOT LIVE RESEARCH", margin, 320);
  }

  doc.setDrawColor(48, 48, 42);
  doc.line(margin, 360, pageWidth - margin, 360);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(243, 240, 232);
  doc.text(
    `Validation Score: ${session.score?.overallScore ?? "N/A"}/100 (${session.score?.classification ?? "Unscored"})`,
    margin,
    395
  );
  doc.text(
    `Committee Verdict: ${session.committee?.verdict ?? "Unavailable"}`,
    margin,
    420
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(150, 147, 138);
  doc.text(`Industry: ${session.input.industry || "General"}`, margin, 470);
  doc.text(
    `Target Market: ${[session.input.city, session.input.country].filter(Boolean).join(", ") || "Global"}`,
    margin,
    488
  );
  doc.text(`Stage: ${session.input.currentStage}`, margin, 506);
  doc.text(`Generated: ${formatDate(session.createdAt)}`, margin, 524);

  // Start content pages
  doc.addPage();
  y = 50;

  // 2. STARTUP OVERVIEW & 3. EXECUTIVE SUMMARY
  addSectionTitle("1. Startup Overview & Executive Summary");
  addParagraph(session.report?.executiveSummary ?? session.input.shortDescription);
  if (session.report?.businessModelAssessment) {
    addParagraph(`Business Model Assessment: ${session.report.businessModelAssessment}`);
  }

  // 4. VALIDATION SCORE
  if (session.score) {
    addSectionTitle("2. Deterministic Validation Score");
    addParagraph(
      `Overall Score: ${session.score.overallScore}/100 — ${session.score.classification} (Confidence: ${session.score.confidence}). ${session.score.disclaimer}`
    );
    autoTable(doc, {
      startY: y,
      head: [["Dimension", "Weight", "Score", "Weighted", "Explanation"]],
      body: session.score.dimensions.map((d) => [
        d.label,
        `${d.weightPercent}%`,
        `${d.score}/100`,
        d.weightedContribution.toFixed(1),
        d.explanation,
      ]),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 5 & 6. MARKET ANALYSIS & TAM/SAM/SOM
  if (session.market) {
    addSectionTitle("3. Market Analysis & TAM / SAM / SOM");
    addParagraph(session.market.overview);
    autoTable(doc, {
      startY: y,
      head: [["Metric", "Estimate", "Confidence", "Methodology"]],
      body: [
        [session.market.tam.label, session.market.tam.displayValue, session.market.tam.confidence, session.market.tam.methodology],
        [session.market.sam.label, session.market.sam.displayValue, session.market.sam.confidence, session.market.sam.methodology],
        [session.market.som.label, session.market.som.displayValue, session.market.som.confidence, session.market.som.methodology],
      ],
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 7. COMPETITOR ANALYSIS
  if (session.competitors) {
    addSectionTitle("4. Competitor Analysis");
    addParagraph(session.competitors.overview);
    autoTable(doc, {
      startY: y,
      head: [["Competitor", "Type", "Pricing", "Strengths", "Weaknesses"]],
      body: session.competitors.competitors.map((c) => [
        c.name,
        c.type,
        c.pricingInfo,
        c.strengths.slice(0, 2).join("; "),
        c.weaknesses.slice(0, 2).join("; "),
      ]),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 8. CUSTOMER PERSONAS
  if (session.customer) {
    addSectionTitle("5. Customer Personas & Interview Questions");
    addParagraph(session.customer.overview);
    autoTable(doc, {
      startY: y,
      head: [["Persona", "Segment", "WTP (USD)", "Key Pain Points"]],
      body: session.customer.personas.map((p) => [
        p.name,
        p.segment,
        formatCurrency(p.willingnessToPayUsd),
        p.painPoints.slice(0, 2).join("; "),
      ]),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 18;
    addParagraph(
      "Recommended Customer Interview Questions:\n" +
        session.customer.interviewQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n"),
      9
    );
  }

  // 9 & 10. FINANCIAL ANALYSIS & SCENARIOS
  if (session.financial) {
    addSectionTitle("6. Financial Analysis & 3-Scenario Projections (Estimates)");
    addParagraph(session.financial.overview + " " + session.financial.unitEconomicsSummary);
    const { conservative, base, optimistic } = session.financial.scenarios;
    autoTable(doc, {
      startY: y,
      head: [["Scenario", "M1 Revenue", "M12 Revenue", "Year 1 Revenue", "Monthly Break-Even", "Payback", "Cash Runs Out"]],
      body: [conservative, base, optimistic].map((sc) => [
        sc.scenario,
        formatCurrency(sc.monthlyRevenueM1),
        formatCurrency(sc.monthlyRevenueM12),
        formatCurrency(sc.annualRevenueYear1),
        sc.breakEvenMonth ? `Month ${sc.breakEvenMonth}` : ">24 mos",
        sc.paybackMonth ? `Month ${sc.paybackMonth}` : ">24 mos",
        sc.cashRunwayMonths ? `Month ${sc.cashRunwayMonths}` : "Lasts 24+ mos",
      ]),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 11. TECHNICAL FEASIBILITY
  if (session.technical) {
    addSectionTitle("7. Technical Feasibility & Recommended MVP");
    addParagraph(
      `Complexity: ${session.technical.complexityScore}/10 | Feasibility: ${session.technical.mvpFeasibility} | Est. MVP Build: ${session.technical.estimatedMvpWeeks} weeks`
    );
    addParagraph(session.technical.mvpArchitecture);
    if (session.report?.recommendedMvp) {
      addParagraph(`Recommended MVP Scope: ${session.report.recommendedMvp}`);
    }
  }

  // 12. RISK ANALYSIS
  if (session.risk) {
    addSectionTitle("8. Risk Analysis");
    addParagraph(session.risk.overview);
    autoTable(doc, {
      startY: y,
      head: [["Risk", "Category", "P×I", "Severity", "Mitigation"]],
      body: session.risk.risks.map((r) => [
        r.title,
        r.category,
        `${r.probability}×${r.impact} (${r.severityScore})`,
        r.severityLevel,
        r.mitigationStrategy,
      ]),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 13. SWOT ANALYSIS
  if (session.report?.swot) {
    addSectionTitle("9. SWOT Analysis");
    const swot = session.report.swot;
    autoTable(doc, {
      startY: y,
      head: [["Strengths", "Weaknesses", "Opportunities", "Threats"]],
      body: [
        [
          swot.strengths.map((s) => `• ${s.point}`).join("\n"),
          swot.weaknesses.map((w) => `• ${w.point}`).join("\n"),
          swot.opportunities.map((o) => `• ${o.point}`).join("\n"),
          swot.threats.map((t) => `• ${t.point}`).join("\n"),
        ],
      ],
      styles: { fontSize: 8, cellPadding: 5 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 14. INVESTMENT COMMITTEE
  if (session.committee) {
    addSectionTitle("10. Investment Committee Deliberation");
    addParagraph(`Verdict: ${session.committee.verdict} (Confidence: ${session.committee.confidenceLevel})`);
    addParagraph(session.committee.committeeSummary);
    addParagraph(`Recommendation: ${session.committee.recommendation}`);
  }

  // 16 & 17. 30-DAY ACTION PLAN & 90-DAY ROADMAP
  if (session.report?.actionPlan30Days) {
    addSectionTitle("11. 30-Day Action Plan & 90-Day Roadmap");
    autoTable(doc, {
      startY: y,
      head: [["Week", "Theme", "Key Tasks & Metrics"]],
      body: session.report.actionPlan30Days.map((w) => [
        `Week ${w.week}`,
        w.theme,
        w.tasks.map((t) => `[${t.priority}] ${t.task} (${t.metric})`).join("\n"),
      ]),
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y) + 20;
  }

  // 19. SOURCES & REFERENCES
  addSectionTitle("12. Research Sources & References");
  if (session.sources.length === 0) {
    addParagraph("No live web sources were attached to this session.");
  } else {
    autoTable(doc, {
      startY: y,
      head: [["Title", "Domain", "Category", "URL"]],
      body: session.sources.map((s) => [s.title, s.domain, s.queryCategory, s.url]),
      styles: { fontSize: 7.5, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 26], textColor: [243, 240, 232] },
      margin: { left: margin, right: margin },
    });
  }

  const filename = `${(session.input.startupName || "startanalyze-report")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-validation-report.pdf`;
  doc.save(filename);
}
