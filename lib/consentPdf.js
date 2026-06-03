// Generates a consent PDF in the browser using jsPDF.
// Returns a Blob that can be uploaded to Supabase Storage.

import jsPDF from 'jspdf';

export function generateConsentPdf({
  fullLegalName,
  email,
  userId,
  typedSignature,
  signedAt,
  ipAddress,
  userAgent,
  consentVersion,
  consents,
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const margin = 54;
  let y = margin;
  const lineH = 16;

  const write = (text, opts = {}) => {
    const { size = 11, bold = false, gap = 4 } = opts;
    doc.setFontSize(size);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, 540 - margin);
    lines.forEach((line) => {
      if (y > 740) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineH;
    });
    y += gap;
  };

  // Header
  write('EchoData — Participant Consent Record', { size: 16, bold: true, gap: 8 });
  write(`Consent version: ${consentVersion}`, { size: 10, gap: 12 });

  // Participant identity block
  write('PARTICIPANT', { bold: true, size: 11 });
  write(`Full Legal Name: ${fullLegalName}`);
  write(`Email: ${email}`);
  write(`User ID: ${userId}`);
  write(`Signed (UTC): ${new Date(signedAt).toISOString()}`);
  write(`IP Address: ${ipAddress || '(not captured)'}`);
  write(`User Agent: ${userAgent || '(not captured)'}`, { gap: 12 });

  // Consent items
  write('CONSENT GRANTED', { bold: true, size: 11 });
  const tick = (b) => (b ? '[x]' : '[ ]');
  write(`${tick(consents.age_confirmation)} I confirm I am 18 years of age or older.`);
  write(
    `${tick(consents.data_sale_consent)} I consent to my voice, text, and video submissions being licensed and sold to third-party AI training data companies (including but not limited to Scale AI, Innodata, Appen, LXT, DataForce).`
  );
  write(
    `${tick(consents.biometric_consent)} I separately consent to EchoData creating and storing a voice fingerprint / biometric template derived from my submissions, for the limited purpose of fraud prevention and quality assurance. This data will be retained for the duration of my account plus 90 days.`
  );
  write(
    `${tick(consents.no_royalty_ack)} I acknowledge that I will not receive royalties or any ongoing payments beyond the per-task fees agreed to within the EchoData platform.`
  );
  write(`${tick(consents.tos_accepted)} I have read and agree to the Terms of Service.`);
  write(`${tick(consents.privacy_accepted)} I have read and agree to the Privacy Policy.`, {
    gap: 16,
  });

  // Signature block
  write('SIGNATURE', { bold: true, size: 11 });
  write(`Typed name as signature: ${typedSignature}`);
  doc.setLineWidth(0.5);
  doc.line(margin, y + 4, 360, y + 4);
  y += 18;
  write(`Date: ${new Date(signedAt).toLocaleString('en-US')}`, { gap: 18 });

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(
    'This document is an electronic record of consent. It is generated and stored automatically by EchoData at the time of signing.',
    margin,
    y,
    { maxWidth: 540 - margin }
  );

  return doc.output('blob');
}
