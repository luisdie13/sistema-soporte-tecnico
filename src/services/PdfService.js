import PDFDocument from 'pdfkit';

const STATUS_LABELS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  ESCALATED: 'Escalated to L2',
  CLOSED: 'Closed',
};

const IMPACT_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

const TYPE_LABELS = {
  INCIDENT: 'Incident',
  SERVICE_REQUEST: 'Service Request',
  BUG: 'Bug',
  OTHER: 'Other',
};

function fmt(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString('es-GT', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

class PdfService {
  generateTicketReport(ticket, comments) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const W = 495;   // usable width
      const L = 50;    // left margin

      // ── HEADER BAR ───────────────────────────────────────────
      doc.rect(L, 45, W, 75).fillColor('#1e293b').fill();

      doc.fontSize(22).font('Helvetica-Bold').fillColor('#f59e0b')
         .text('ElectroTech', L + 18, 60, { lineBreak: false });

      doc.fontSize(10).font('Helvetica').fillColor('#94a3b8')
         .text('Technical Support System', L + 18, 88, { lineBreak: false });

      doc.fontSize(9).fillColor('#64748b')
         .text(`Generated: ${fmt(new Date())}`, L, 60, { align: 'right', width: W });

      doc.moveDown(5);

      // ── REPORT TITLE ─────────────────────────────────────────
      doc.fontSize(17).font('Helvetica-Bold').fillColor('#0f172a')
         .text('TICKET REPORT', { align: 'center' });

      doc.moveDown(0.4);
      doc.moveTo(L, doc.y).lineTo(L + W, doc.y)
         .strokeColor('#f59e0b').lineWidth(2).stroke();
      doc.moveDown(1);

      // ── SECTION: TICKET INFORMATION ──────────────────────────
      this._section(doc, 'TICKET INFORMATION');

      const shortId = ticket.ticket_id.split('-')[0].toUpperCase();
      this._row(doc, 'Ticket ID', `#${shortId}`);
      this._row(doc, 'Subject', ticket.subject);
      this._row(doc, 'Status', STATUS_LABELS[ticket.status] || ticket.status);
      this._row(doc, 'Support Level', `L${ticket.current_level}`);
      this._row(doc, 'Impact', IMPACT_LABELS[ticket.impact] || ticket.impact);
      this._row(doc, 'Type', TYPE_LABELS[ticket.type] || ticket.type);
      doc.moveDown(0.6);

      // ── SECTION: CUSTOMER & PRODUCT ──────────────────────────
      this._section(doc, 'CUSTOMER & PRODUCT');

      this._row(doc, 'Customer', ticket.company_name);
      this._row(doc, 'NIT', ticket.customer_nit);
      this._row(doc, 'Product', ticket.product_name);
      this._row(doc, 'Assigned To', ticket.assigned_to || 'Unassigned');
      this._row(doc, 'Opened', fmt(ticket.created_at));
      this._row(doc, 'Last Update', fmt(ticket.updated_at));
      doc.moveDown(0.6);

      // ── SECTION: DESCRIPTION ─────────────────────────────────
      this._section(doc, 'DESCRIPTION');
      doc.fontSize(10).font('Helvetica').fillColor('#1e293b')
         .text(ticket.description || '—', { lineGap: 4 });
      doc.moveDown(0.8);

      // ── SECTION: ACTIVITY LOG ────────────────────────────────
      this._section(doc, `ACTIVITY LOG  (${comments.length} comment${comments.length !== 1 ? 's' : ''})`);

      if (!comments.length) {
        doc.fontSize(10).font('Helvetica').fillColor('#64748b')
           .text('No comments recorded.').moveDown(0.5);
      } else {
        comments.forEach((c, i) => {
          if (doc.y > 700) doc.addPage();

          doc.fontSize(9).font('Helvetica-Bold').fillColor('#f59e0b')
             .text(c.author_name, { continued: true });
          doc.font('Helvetica').fillColor('#64748b')
             .text(`   [${c.author_role}]   ${fmt(c.created_at)}`);
          doc.fontSize(10).font('Helvetica').fillColor('#1e293b')
             .text(c.content, { lineGap: 3 });

          if (i < comments.length - 1) {
            doc.moveDown(0.4);
            doc.moveTo(L, doc.y).lineTo(L + W, doc.y)
               .strokeColor('#e2e8f0').lineWidth(0.5).stroke();
            doc.moveDown(0.5);
          }
        });
      }

      // ── FOOTER ───────────────────────────────────────────────
      const footerY = doc.page.height - 45;
      doc.moveTo(L, footerY - 8).lineTo(L + W, footerY - 8)
         .strokeColor('#e2e8f0').lineWidth(0.5).stroke();
      doc.fontSize(8).font('Helvetica').fillColor('#94a3b8')
         .text('ElectroTech Technical Support System — Confidential Document', L, footerY, {
           align: 'center', width: W,
         });

      doc.end();
    });
  }

  _section(doc, title) {
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#475569')
       .text(title, { characterSpacing: 0.8 });
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2)
       .strokeColor('#cbd5e1').lineWidth(0.5).stroke();
    doc.moveDown(0.6);
  }

  _row(doc, label, value) {
    doc.fontSize(10)
       .font('Helvetica-Bold').fillColor('#64748b').text(`${label}:`, { continued: true })
       .font('Helvetica').fillColor('#0f172a').text(`  ${value || '—'}`, { lineGap: 2 });
  }
}

export default new PdfService();
