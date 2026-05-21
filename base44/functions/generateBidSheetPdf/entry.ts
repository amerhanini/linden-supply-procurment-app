import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.2.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { project_id } = await req.json();
    if (!project_id) return Response.json({ error: 'project_id required' }, { status: 400 });

    // Fetch data
    const [projects, bidSheets] = await Promise.all([
      base44.entities.Project.filter({ id: project_id }),
      base44.entities.BidSheet.filter({ project_id }),
    ]);

    const project = projects[0];
    const bidSheet = bidSheets[0];

    if (!project) return Response.json({ error: 'Project not found' }, { status: 404 });
    if (!bidSheet) return Response.json({ error: 'No bid sheet found for this project' }, { status: 404 });

    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });
    const W = 612; // letter width in points
    const margin = 48;
    const contentW = W - margin * 2;

    // ── Banner ──────────────────────────────────────────────────────────────
    // Dark background header
    doc.setFillColor(17, 24, 39); // ink ~#111827
    doc.rect(0, 0, W, 88, 'F');

    // Linden wordmark (display font simulation with bold)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text('LINDEN', margin, 36);

    // Accent underline beneath wordmark
    doc.setFillColor(194, 85, 16); // primary orange
    doc.rect(margin, 41, 62, 2.5, 'F');

    // Supply tagline right of wordmark
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(150, 160, 175);
    doc.text('SUPPLY', margin + 67, 36);

    // Project name + address (right-aligned in banner)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text(project.name || 'Unnamed Project', W - margin, 32, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(150, 160, 175);
    if (project.address) doc.text(project.address, W - margin, 46, { align: 'right' });
    doc.text(`Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, W - margin, 60, { align: 'right' });

    // ── Section label ───────────────────────────────────────────────────────
    let y = 108;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(100, 110, 125);
    doc.text('PROCUREMENT BID SHEET — MANUFACTURER-DIRECT PRICING', margin, y);

    // thin rule
    y += 6;
    doc.setDrawColor(220, 224, 230);
    doc.setLineWidth(0.75);
    doc.line(margin, y, W - margin, y);

    // ── Table header ────────────────────────────────────────────────────────
    y += 14;
    const cols = {
      trade:    { x: margin,           w: 130 },
      linden:   { x: margin + 130,     w: 108 },
      baseline: { x: margin + 238,     w: 108 },
      saved:    { x: margin + 346,     w: 100 },
      pct:      { x: margin + 446,     w: 70 },
    };

    doc.setFillColor(242, 244, 247);
    doc.rect(margin, y - 10, contentW, 20, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(90, 100, 115);
    doc.text('TRADE', cols.trade.x + 6, y + 3);
    doc.text('LINDEN LANDED', cols.linden.x + cols.linden.w, y + 3, { align: 'right' });
    doc.text('LOCAL BASELINE', cols.baseline.x + cols.baseline.w, y + 3, { align: 'right' });
    doc.text('$ SAVED', cols.saved.x + cols.saved.w, y + 3, { align: 'right' });
    doc.text('% SAVED', cols.pct.x + cols.pct.w, y + 3, { align: 'right' });

    // ── Table rows ──────────────────────────────────────────────────────────
    const fmt = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    const fmtPct = (n) => `${Number(n || 0).toFixed(1)}%`;

    const rows = bidSheet.trade_breakdown || [];
    const rowH = 22;

    rows.forEach((row, i) => {
      y += rowH;
      if (i % 2 === 1) {
        doc.setFillColor(249, 250, 252);
        doc.rect(margin, y - 13, contentW, rowH, 'F');
      }

      const tradeName = (row.trade || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(25, 32, 44);
      doc.text(tradeName, cols.trade.x + 6, y + 1);

      doc.setFont('courier', 'normal');
      doc.setFontSize(9);
      doc.text(fmt(row.linden_total), cols.linden.x + cols.linden.w, y + 1, { align: 'right' });

      doc.setTextColor(100, 110, 125);
      doc.text(fmt(row.local_baseline_total), cols.baseline.x + cols.baseline.w, y + 1, { align: 'right' });

      doc.setTextColor(22, 101, 52); // pass green
      doc.text(fmt(row.savings_amount), cols.saved.x + cols.saved.w, y + 1, { align: 'right' });
      doc.text(fmtPct(row.savings_pct), cols.pct.x + cols.pct.w, y + 1, { align: 'right' });

      // row divider
      doc.setDrawColor(232, 235, 240);
      doc.setLineWidth(0.5);
      doc.line(margin, y + 9, W - margin, y + 9);
    });

    // ── Totals row ──────────────────────────────────────────────────────────
    y += rowH + 4;
    doc.setFillColor(17, 24, 39);
    doc.rect(margin, y - 12, contentW, 26, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text('TOTAL', cols.trade.x + 6, y + 3);

    doc.setFont('courier', 'bold');
    doc.setFontSize(9.5);
    doc.text(fmt(bidSheet.linden_total), cols.linden.x + cols.linden.w, y + 3, { align: 'right' });

    doc.setTextColor(180, 190, 200);
    doc.text(fmt(bidSheet.local_baseline_total), cols.baseline.x + cols.baseline.w, y + 3, { align: 'right' });

    doc.setTextColor(134, 239, 172); // lighter green on dark
    doc.text(fmt(bidSheet.savings_total), cols.saved.x + cols.saved.w, y + 3, { align: 'right' });
    doc.text(fmtPct(bidSheet.savings_pct), cols.pct.x + cols.pct.w, y + 3, { align: 'right' });

    // ── Footer tagline ───────────────────────────────────────────────────────
    y += 50;
    doc.setDrawColor(220, 224, 230);
    doc.setLineWidth(0.75);
    doc.line(margin, y, W - margin, y);

    y += 16;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(100, 110, 125);
    doc.text('Buy your next building, not your supplier\'s markup.', W / 2, y, { align: 'center' });

    y += 13;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 160, 175);
    doc.text('Linden Supply Co. · All prices USD · Landed cost includes freight, tariffs, customs, drayage, and Linden margin.', W / 2, y, { align: 'center' });

    // ── Upload bytes directly, return signed URL ────────────────────────────
    const pdfBytes = doc.output('arraybuffer');
    const uint8 = new Uint8Array(pdfBytes);

    const slug = project.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'project';
    const file = new File([uint8], `bid-sheet-${slug}.pdf`, { type: 'application/pdf' });
    const { file_uri } = await base44.asServiceRole.integrations.Core.UploadPrivateFile({ file });

    const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri,
      expires_in: 600,
    });

    // Persist URL on bid sheet record
    await base44.asServiceRole.entities.BidSheet.update(bidSheet.id, { pdf_url: signed_url });

    return Response.json({ signed_url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});