import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DOCUMENT_PROFILE,
} from '../../context/RoleContext';
import {
  DocumentFormData,
  DocumentType,
  escapeHtml,
  generateDocumentHtml,
} from '../documentTemplates';

const SAMPLE_DATA: DocumentFormData = {
  profile: DEFAULT_DOCUMENT_PROFILE,
  payroll: {
    role: 'employee',
    monthLabel: 'Janvier 2027',
    grossMonthly: 12000,
    baseSalaryMonthly: 12000,
    seniorityBonusMonthly: 0,
    taxableBonusesMonthly: 0,
    exemptAllowancesMonthly: 0,
    cnssOrCnopsLabel: 'CNSS (4,48%)',
    cnssOrCnopsAmount: 268.8,
    amoAmount: 271.2,
    retirementLabel: 'CIMR (6%)',
    retirementAmount: 720,
    mutuelleAmount: 0,
    irNetAmount: 312.5,
    familyAllowancesAmount: 0,
    netMonthly: 10427.5,
    employerChargesMonthly: 3500,
    totalEmployerCostMonthly: 15500,
    isPublicSector: false,
  },
  issueDate: '12/01/2027',
  periodMonth: 'Janvier 2027',
  reason: 'Dossier bancaire',
  leaveStart: '01/08/2027',
  leaveEnd: '15/08/2027',
  leaveDays: 12,
  terminationDate: '31/03/2027',
  terminationIndemnity: 25000,
  unusedLeavePay: 4500,
  noticePay: 12000,
};

const ALL_TYPES: DocumentType[] = [
  'payslip',
  'work_attestation',
  'salary_attestation',
  'work_certificate',
  'solde_tout_compte',
  'leave_request',
  'salary_domiciliation',
];

describe('Moroccan Work Document HTML/PDF Templates', () => {
  it('generates valid FR and AR (RTL) HTML for all 7 official HR document types', () => {
    for (const docType of ALL_TYPES) {
      const frHtml = generateDocumentHtml(docType, SAMPLE_DATA, 'fr');
      expect(frHtml).toContain('<!DOCTYPE html>');
      expect(frHtml).toContain('dir="ltr"');
      expect(frHtml).toContain(DEFAULT_DOCUMENT_PROFILE.companyName);
      expect(frHtml).toContain(DEFAULT_DOCUMENT_PROFILE.employeeName);

      const arHtml = generateDocumentHtml(docType, SAMPLE_DATA, 'ar');
      expect(arHtml).toContain('<!DOCTYPE html>');
      expect(arHtml).toContain('dir="rtl"');
    }
  });

  it('embeds CNSS, AMO, CIMR, and IR vector SVG badges inside private payslips', () => {
    const html = generateDocumentHtml('payslip', SAMPLE_DATA, 'fr');
    expect(html).toContain('CNSS');
    expect(html).toContain('AMO');
    expect(html).toContain('CIMR');
    expect(html).toContain('<svg');
    expect(html).toContain('Article 370');
  });

  it('embeds CMR and CNOPS vector SVG badges inside public sector payslips', () => {
    const publicHtml = generateDocumentHtml(
      'payslip',
      {
        ...SAMPLE_DATA,
        payroll: {
          ...SAMPLE_DATA.payroll,
          isPublicSector: true,
          cnssOrCnopsLabel: 'CNOPS (2,5%)',
          retirementLabel: 'CMR (14%)',
          familyAllowancesAmount: 600,
        },
      },
      'fr'
    );
    expect(publicHtml).toContain('CNOPS');
    expect(publicHtml).toContain('CMR');
  });

  it('safely escapes XSS script payloads in user-supplied fields', () => {
    const malicious = '<script>alert("xss")</script>';
    expect(escapeHtml(malicious)).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );

    const html = generateDocumentHtml(
      'work_attestation',
      {
        ...SAMPLE_DATA,
        profile: {
          ...SAMPLE_DATA.profile,
          employeeName: malicious,
        },
      },
      'fr'
    );
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
