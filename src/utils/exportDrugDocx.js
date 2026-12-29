// src/utils/exportDrugDocx.js
//
// Microsoft Word (.docx) version of one drug's complete record: every populated
// field across the same tab groups the PDF uses (Overview, Dosage, Safety,
// Interactions, Pharmacology, Nursing Notes). Sibling of exportDrugPdf.js.
import {
  Document, Packer, Paragraph, TextRun, AlignmentType, Footer, PageNumber,
} from 'docx';
import { TAB_SECTIONS } from './aiSectionFill';
import { slugify } from './pdfBrand';
import {
  BLUE, MUTED, FONT, bodyParagraphs, sectionHeading, downloadBlob, DOCX_MIME,
} from './exportConditionNoteDocx';

export function buildDrugDocx(drug) {
  const children = [
    new Paragraph({
      spacing: { after: 40 },
      children: [new TextRun({ text: 'MedIndex · Clinical Drug Reference', color: MUTED, font: FONT, size: 18 })],
    }),
    new Paragraph({
      spacing: { after: 60 },
      children: [new TextRun({ text: drug.generic_name || 'Unknown drug', bold: true, color: BLUE, font: FONT, size: 52 })],
    }),
  ];
  if (drug.pronunciation) {
    children.push(new Paragraph({ children: [new TextRun({ text: `/${drug.pronunciation}/`, italics: true, color: MUTED, font: FONT, size: 20 })] }));
  }
  if (drug.drug_class) {
    children.push(new Paragraph({ spacing: { before: 60 }, children: [new TextRun({ text: drug.drug_class, bold: true, color: BLUE, font: FONT, size: 24 })] }));
  }
  const facts = [
    drug.prescription_status && `Status: ${drug.prescription_status}`,
    drug.brand_names && `Brand names: ${drug.brand_names}`,
    drug.strength && `Strength: ${String(drug.strength).split(/\n|;|\|/).map(x => x.trim()).filter(Boolean).join(' · ')}`,
  ].filter(Boolean);
  facts.forEach(f => children.push(new Paragraph({ spacing: { after: 20 }, children: [new TextRun({ text: f, color: MUTED, font: FONT, size: 20 })] })));

  Object.values(TAB_SECTIONS).forEach(section => {
    const populated = section.fields
      .map((field, i) => ({ header: section.headers[i], value: drug[field] }))
      .filter(f => f.value && String(f.value).trim());
    if (!populated.length) return;
    children.push(sectionHeading(section.label));
    populated.forEach(f => {
      children.push(new Paragraph({
        spacing: { before: 120, after: 40 },
        children: [new TextRun({ text: f.header, bold: true, font: FONT, size: 23 })],
      }));
      children.push(...bodyParagraphs(f.value));
    });
  });

  const meta = [drug.nafdac_no && `NAFDAC No.: ${drug.nafdac_no}`, drug.source && `Source: ${drug.source}`].filter(Boolean);
  meta.forEach((m, i) => children.push(new Paragraph({
    spacing: { before: i === 0 ? 240 : 0 },
    children: [new TextRun({ text: m, color: MUTED, font: FONT, size: 16 })],
  })));

  return new Document({
    creator: 'MedIndex',
    title: `${drug.generic_name} — MedIndex`,
    sections: [{
      properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: `MedIndex · ${drug.generic_name} · Page `, color: MUTED, font: FONT, size: 16 }),
              new TextRun({ children: [PageNumber.CURRENT], color: MUTED, font: FONT, size: 16 }),
            ],
          })],
        }),
      },
      children,
    }],
  });
}

// Opens the phone's share sheet with the .docx when possible, otherwise downloads it.
export async function shareDrugDocx(drug) {
  const blob = await Packer.toBlob(buildDrugDocx(drug));
  const fileName = `medindex-${slugify(drug.generic_name)}.docx`;
  const file = new File([blob], fileName, { type: DOCX_MIME });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `${drug.generic_name} — MedIndex`, text: `${drug.generic_name} clinical reference, shared from MedIndex.` });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, fileName);
  return 'downloaded';
}
