import { getOrgBadgeSvgString } from '../components/orgBadgeMeta';
import { DocumentProfile, LatestPayrollSnapshot } from '../context/RoleContext';
import { Language, formatMoney } from '../i18n/translations';

export type DocumentType =
  | 'payslip'
  | 'work_attestation'
  | 'salary_attestation'
  | 'work_certificate'
  | 'solde_tout_compte'
  | 'leave_request'
  | 'salary_domiciliation';

export interface DocumentFormData {
  profile: DocumentProfile;
  payroll: LatestPayrollSnapshot;
  issueDate: string;
  periodMonth: string;
  reason: string;
  leaveStart: string;
  leaveEnd: string;
  leaveDays: number;
  terminationDate: string;
  terminationIndemnity: number;
  unusedLeavePay: number;
  noticePay: number;
}

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCalKulaSealSvg(): string {
  return `<svg width="36" height="36" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ckSeal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#14B8A6"/>
        <stop offset="100%" stop-color="#0F766E"/>
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#ckSeal)"/>
    <path d="M27 12 A10 10 0 1 0 27 28" fill="none" stroke="#FBBF24" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="20" y="15" width="4" height="4" rx="1" fill="#FFFFFF"/>
    <rect x="25.5" y="15" width="4" height="4" rx="1" fill="#FFFFFF" opacity="0.8"/>
    <rect x="20" y="20.5" width="4" height="4" rx="1" fill="#FFFFFF" opacity="0.8"/>
    <rect x="25.5" y="20.5" width="4" height="4" rx="1" fill="#FBBF24"/>
  </svg>`;
}

function wrapA4Html(opts: {
  title: string;
  lang: Language;
  body: string;
  companyName: string;
  companyCity: string;
  companyIce: string;
  companyRc: string;
  companyCnss: string;
  companyAddress: string;
  issueDate: string;
}): string {
  const dir = opts.lang === 'ar' ? 'rtl' : 'ltr';
  const isAr = opts.lang === 'ar';

  return `<!DOCTYPE html>
<html lang="${opts.lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(opts.title)}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: ${
        isAr
          ? "'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif"
          : "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
      };
      color: #0F172A;
      background: #FFFFFF;
      margin: 0;
      padding: 20px;
      line-height: 1.55;
      font-size: 13px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 3px solid #0F766E;
      padding-bottom: 14px;
      margin-bottom: 18px;
      gap: 16px;
    }
    .company-block h1 {
      margin: 0 0 4px 0;
      font-size: 18px;
      color: #0F766E;
      text-transform: uppercase;
    }
    .company-meta {
      font-size: 11px;
      color: #475569;
    }
    .brand-mark {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F0FDFA;
      border: 1px solid #CCFBF1;
      padding: 8px 12px;
      border-radius: 10px;
    }
    .brand-mark span {
      font-weight: 800;
      font-size: 13px;
      color: #0F766E;
    }
    .doc-title {
      text-align: center;
      font-size: 20px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: 0.4px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 10px 14px;
      margin: 12px 0 20px 0;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 18px;
    }
    .info-box {
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 10px 12px;
      background: #F8FAFC;
    }
    .info-box p {
      margin: 3px 0;
      font-size: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
    }
    th {
      background: #0F766E;
      color: #FFFFFF;
      text-align: ${isAr ? 'right' : 'left'};
      padding: 9px 10px;
      font-size: 12px;
    }
    td {
      border-bottom: 1px solid #E2E8F0;
      padding: 8px 10px;
      font-size: 12.5px;
    }
    .num {
      text-align: ${isAr ? 'left' : 'right'};
      direction: ltr;
      unicode-bidi: isolate;
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }
    .badge-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .net-banner {
      background: linear-gradient(135deg, #0F766E, #065F46);
      color: #FFFFFF;
      border-radius: 12px;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 14px 0 18px 0;
    }
    .net-banner .label { font-size: 14px; font-weight: 700; }
    .net-banner .amount { font-size: 22px; font-weight: 800; direction: ltr; unicode-bidi: isolate; }
    .prose {
      font-size: 13.5px;
      line-height: 1.8;
      margin: 14px 0 22px 0;
      text-align: justify;
    }
    .legal-note {
      font-size: 11px;
      color: #475569;
      background: #FEF3C7;
      border: 1px solid #FDE68A;
      padding: 10px 12px;
      border-radius: 8px;
      margin-bottom: 18px;
    }
    .signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 32px;
      gap: 24px;
    }
    .sig-box {
      flex: 1;
      border: 1px dashed #94A3B8;
      border-radius: 10px;
      padding: 12px;
      min-height: 92px;
    }
    .sig-box strong {
      display: block;
      font-size: 12px;
      color: #334155;
      margin-bottom: 4px;
    }
    .footer-meta {
      margin-top: 24px;
      padding-top: 10px;
      border-top: 1px solid #E2E8F0;
      font-size: 10.5px;
      color: #64748B;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="company-block">
      <h1>${escapeHtml(opts.companyName)}</h1>
      <div class="company-meta">
        ${escapeHtml(opts.companyAddress)} — ${escapeHtml(opts.companyCity)}<br/>
        ICE: ${escapeHtml(opts.companyIce)} | RC: ${escapeHtml(opts.companyRc)} | CNSS: ${escapeHtml(opts.companyCnss)}
      </div>
    </div>
    <div class="brand-mark">
      ${getCalKulaSealSvg()}
      <span>CalKula RH</span>
    </div>
  </div>

  <div class="doc-title">${escapeHtml(opts.title)}</div>

  ${opts.body}

  <div class="footer-meta">
    <span>${isAr ? 'حرر بـ' : 'Fait à'} ${escapeHtml(opts.companyCity)}, ${isAr ? 'بتاريخ' : 'le'} ${escapeHtml(opts.issueDate)}</span>
    <span>CalKula LF 2027 · ${isAr ? 'وثيقة مطابقة لقانون الشغل المغربي' : 'Conforme Code du Travail Maroc'}</span>
  </div>
</body>
</html>`;
}

/**
 * Generates an A4 print/PDF-ready HTML document for all 7 Moroccan HR templates
 * in both French and Arabic (RTL).
 */
export function generateDocumentHtml(
  type: DocumentType,
  data: DocumentFormData,
  lang: Language
): string {
  const isAr = lang === 'ar';
  const p = data.profile;
  const pay = data.payroll;

  const sigLabels = {
    employer: isAr ? 'توقيع وختم المشغّل / الإدارة' : 'Cachet & Signature Employeur',
    employee: isAr ? 'توقيع الأجير(ة)' : 'Signature du Salarié',
  };

  if (type === 'payslip') {
    const title = isAr
      ? `ورقة الأداء — ${data.periodMonth}`
      : `BULLETIN DE PAIE — ${data.periodMonth.toUpperCase()}`;

    const badgePrimary = pay.isPublicSector ? 'cnops' : 'cnss';
    const badgeAmo = pay.isPublicSector ? 'cnops' : 'amo';
    const badgeRet = pay.isPublicSector
      ? pay.retirementLabel.includes('RCAR')
        ? 'rcar'
        : 'cmr'
      : 'cimr';

    const body = `
      <div class="info-grid">
        <div class="info-box">
          <p><strong>${isAr ? 'الأجير(ة)' : 'Salarié(e)'}:</strong> ${escapeHtml(p.employeeName)}</p>
          <p><strong>${isAr ? 'البطاقة الوطنية CIN' : 'CIN'}:</strong> ${escapeHtml(p.employeeCin)}</p>
          <p><strong>${isAr ? 'المنصب' : 'Fonction'}:</strong> ${escapeHtml(p.jobTitle)}</p>
        </div>
        <div class="info-box">
          <p><strong>${isAr ? 'رقم التسجيل' : 'Matricule / CNSS'}:</strong> ${escapeHtml(p.employeeMatricule)}</p>
          <p><strong>${isAr ? 'تاريخ التوظيف' : 'Date d’embauche'}:</strong> ${escapeHtml(p.hireDate)}</p>
          <p><strong>${isAr ? 'البنك / RIB' : 'Banque'}:</strong> ${escapeHtml(p.bankName)}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>${isAr ? 'البيان / المؤسسة' : 'Rubrique & Organisme'}</th>
            <th class="num">${isAr ? 'الأرباح (+)' : 'Gains (+)'}</th>
            <th class="num">${isAr ? 'الاقتطاعات (-)' : 'Retenues (-)'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${isAr ? 'الأجر الأساسي' : 'Salaire de base'}</td>
            <td class="num">${escapeHtml(formatMoney(pay.baseSalaryMonthly, lang))}</td>
            <td class="num">—</td>
          </tr>
          ${
            pay.seniorityBonusMonthly > 0
              ? `<tr><td>${isAr ? 'منحة الأقدمية' : 'Prime d’ancienneté'}</td><td class="num">${escapeHtml(formatMoney(pay.seniorityBonusMonthly, lang))}</td><td class="num">—</td></tr>`
              : ''
          }
          ${
            pay.taxableBonusesMonthly > 0
              ? `<tr><td>${isAr ? 'منح خاضعة للضريبة' : 'Primes imposables'}</td><td class="num">${escapeHtml(formatMoney(pay.taxableBonusesMonthly, lang))}</td><td class="num">—</td></tr>`
              : ''
          }
          ${
            pay.exemptAllowancesMonthly > 0
              ? `<tr><td>${isAr ? 'تعويضات معفاة (النقل/الأكل)' : 'Indemnités exonérées'}</td><td class="num">${escapeHtml(formatMoney(pay.exemptAllowancesMonthly, lang))}</td><td class="num">—</td></tr>`
              : ''
          }
          ${
            pay.familyAllowancesAmount > 0
              ? `<tr><td>${isAr ? 'التعويضات العائلية' : 'Allocations familiales'}</td><td class="num">${escapeHtml(formatMoney(pay.familyAllowancesAmount, lang))}</td><td class="num">—</td></tr>`
              : ''
          }
          <tr>
            <td><div class="badge-cell">${getOrgBadgeSvgString(badgePrimary)}<span>${escapeHtml(pay.cnssOrCnopsLabel)}</span></div></td>
            <td class="num">—</td>
            <td class="num">${escapeHtml(formatMoney(pay.cnssOrCnopsAmount, lang))}</td>
          </tr>
          ${
            !pay.isPublicSector
              ? `<tr><td><div class="badge-cell">${getOrgBadgeSvgString(badgeAmo)}<span>AMO (2,26%)</span></div></td><td class="num">—</td><td class="num">${escapeHtml(formatMoney(pay.amoAmount, lang))}</td></tr>`
              : ''
          }
          ${
            pay.retirementAmount > 0
              ? `<tr><td><div class="badge-cell">${getOrgBadgeSvgString(badgeRet)}<span>${escapeHtml(pay.retirementLabel)}</span></div></td><td class="num">—</td><td class="num">${escapeHtml(formatMoney(pay.retirementAmount, lang))}</td></tr>`
              : ''
          }
          ${
            pay.mutuelleAmount > 0
              ? `<tr><td><div class="badge-cell">${getOrgBadgeSvgString('mutuelle')}<span>${isAr ? 'التعاضدية Mutuelle' : 'Mutuelle complémentaire'}</span></div></td><td class="num">—</td><td class="num">${escapeHtml(formatMoney(pay.mutuelleAmount, lang))}</td></tr>`
              : ''
          }
          <tr>
            <td><div class="badge-cell">${getOrgBadgeSvgString('ir')}<span>${isAr ? 'الضريبة على الدخل IR (ق.م 2027)' : 'IR Net (Barème LF 2027)'}</span></div></td>
            <td class="num">—</td>
            <td class="num">${escapeHtml(formatMoney(pay.irNetAmount, lang))}</td>
          </tr>
        </tbody>
      </table>

      <div class="net-banner">
        <span class="label">${isAr ? 'الأجر الصافي المستحق للأداء' : 'SALAIRE NET À PAYER'}</span>
        <span class="amount">${escapeHtml(formatMoney(pay.netMonthly, lang))}</span>
      </div>

      <div class="legal-note">
        ${
          isAr
            ? 'ورقة أداء مطابقة لمقتضيات المادة 370 من مدونة الشغل المغربية وقانون المالية 2027.'
            : 'Bulletin de paie établi conformément à l’Article 370 du Code du Travail marocain et à la Loi de Finances 2027.'
        }
      </div>

      <div class="signatures">
        <div class="sig-box"><strong>${sigLabels.employer}</strong></div>
        <div class="sig-box"><strong>${sigLabels.employee}</strong></div>
      </div>
    `;

    return wrapA4Html({
      title,
      lang,
      body,
      companyName: p.companyName,
      companyCity: p.companyCity,
      companyIce: p.companyIce,
      companyRc: p.companyRc,
      companyCnss: p.companyCnss,
      companyAddress: p.companyAddress,
      issueDate: data.issueDate,
    });
  }

  if (type === 'work_attestation') {
    const title = isAr ? 'شهادة العمل' : 'ATTESTATION DE TRAVAIL';
    const body = `
      <div class="prose">
        ${
          isAr
            ? `تشهد شركة / مؤسسة <strong>${escapeHtml(p.companyName)}</strong>، الكائن مقرها بـ ${escapeHtml(p.companyAddress)} (${escapeHtml(p.companyCity)})، أن السيد(ة) <strong>${escapeHtml(p.employeeName)}</strong>، الحامل(ة) للبطاقة الوطنية رقم <strong>${escapeHtml(p.employeeCin)}</strong> (رقم التسجيل: ${escapeHtml(p.employeeMatricule)})، يعمل لدينا بصفة <strong>${escapeHtml(p.jobTitle)}</strong> منذ تاريخ <strong>${escapeHtml(p.hireDate)}</strong> وإلى يومنا هذا.<br/><br/>سلمت هذه الشهادة للمعني(ة) بالأمر بطلب منه(ا) للإدلاء بها لدى الجهات المعنية (${escapeHtml(data.reason || 'عند الاقتضاء')}).`
            : `Nous soussignés, Direction de <strong>${escapeHtml(p.companyName)}</strong>, sise à ${escapeHtml(p.companyAddress)}, ${escapeHtml(p.companyCity)}, attestons par la présente que Monsieur/Madame <strong>${escapeHtml(p.employeeName)}</strong>, titulaire de la CIN n° <strong>${escapeHtml(p.employeeCin)}</strong> (Matricule / CNSS : ${escapeHtml(p.employeeMatricule)}), est employé(e) au sein de notre entreprise en qualité de <strong>${escapeHtml(p.jobTitle)}</strong> depuis le <strong>${escapeHtml(p.hireDate)}</strong> à ce jour.<br/><br/>La présente attestation est délivrée à l’intéressé(e) à sa demande pour servir et valoir ce que de droit (${escapeHtml(data.reason || 'toutes fins utiles')}).`
        }
      </div>
      <div class="signatures">
        <div class="sig-box"><strong>${sigLabels.employer}</strong></div>
      </div>
    `;
    return wrapA4Html({
      title,
      lang,
      body,
      companyName: p.companyName,
      companyCity: p.companyCity,
      companyIce: p.companyIce,
      companyRc: p.companyRc,
      companyCnss: p.companyCnss,
      companyAddress: p.companyAddress,
      issueDate: data.issueDate,
    });
  }

  if (type === 'salary_attestation') {
    const title = isAr ? 'شهادة الأجر' : 'ATTESTATION DE SALAIRE';
    const body = `
      <div class="prose">
        ${
          isAr
            ? `تشهد مؤسسة <strong>${escapeHtml(p.companyName)}</strong> أن السيد(ة) <strong>${escapeHtml(p.employeeName)}</strong> (CIN: <strong>${escapeHtml(p.employeeCin)}</strong>)، الذي يشغل منصب <strong>${escapeHtml(p.jobTitle)}</strong> منذ <strong>${escapeHtml(p.hireDate)}</strong>، يتقاضى أجراً شهرياً وفق التفاصيل التالية (قانون المالية 2027):`
            : `Nous soussignés, <strong>${escapeHtml(p.companyName)}</strong>, certifions que Monsieur/Madame <strong>${escapeHtml(p.employeeName)}</strong> (CIN : <strong>${escapeHtml(p.employeeCin)}</strong>), occupant le poste de <strong>${escapeHtml(p.jobTitle)}</strong> depuis le <strong>${escapeHtml(p.hireDate)}</strong>, perçoit la rémunération mensuelle suivante (Barème LF 2027) :`
        }
      </div>
      <table>
        <thead>
          <tr>
            <th>${isAr ? 'البيان' : 'Élément de rémunération'}</th>
            <th class="num">${isAr ? 'المبلغ الشهري' : 'Montant Mensuel'}</th>
            <th class="num">${isAr ? 'المبلغ السنوي' : 'Montant Annuel'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${isAr ? 'الأجر الخام الإجمالي' : 'Salaire Brut Global'}</td>
            <td class="num">${escapeHtml(formatMoney(pay.grossMonthly, lang))}</td>
            <td class="num">${escapeHtml(formatMoney(pay.grossMonthly * 12, lang))}</td>
          </tr>
          <tr>
            <td>${escapeHtml(pay.cnssOrCnopsLabel)} + ${isAr ? 'التقاعد والضريبة' : 'AMO / Retraite / IR'}</td>
            <td class="num">-${escapeHtml(formatMoney(pay.grossMonthly - pay.netMonthly + pay.familyAllowancesAmount, lang))}</td>
            <td class="num">-${escapeHtml(formatMoney((pay.grossMonthly - pay.netMonthly + pay.familyAllowancesAmount) * 12, lang))}</td>
          </tr>
          <tr>
            <td><strong>${isAr ? 'الأجر الصافي الشهري' : 'Salaire Net Mensuel'}</strong></td>
            <td class="num"><strong>${escapeHtml(formatMoney(pay.netMonthly, lang))}</strong></td>
            <td class="num"><strong>${escapeHtml(formatMoney(pay.netMonthly * 12, lang))}</strong></td>
          </tr>
        </tbody>
      </table>
      <div class="signatures">
        <div class="sig-box"><strong>${sigLabels.employer}</strong></div>
      </div>
    `;
    return wrapA4Html({
      title,
      lang,
      body,
      companyName: p.companyName,
      companyCity: p.companyCity,
      companyIce: p.companyIce,
      companyRc: p.companyRc,
      companyCnss: p.companyCnss,
      companyAddress: p.companyAddress,
      issueDate: data.issueDate,
    });
  }

  if (type === 'work_certificate') {
    const title = isAr
      ? 'شهادة الشغل (نهاية العقد)'
      : 'CERTIFICAT DE TRAVAIL (ART. 72)';
    const body = `
      <div class="prose">
        ${
          isAr
            ? `طبقا لمقتضيات المادة 72 من مدونة الشغل المغربية، تشهد شركة <strong>${escapeHtml(p.companyName)}</strong> أن السيد(ة) <strong>${escapeHtml(p.employeeName)}</strong> (CIN: <strong>${escapeHtml(p.employeeCin)}</strong>) قد عمل(ت) لدينا بصفة <strong>${escapeHtml(p.jobTitle)}</strong> خلال الفترة الممتدة من <strong>${escapeHtml(p.hireDate)}</strong> إلى غاية <strong>${escapeHtml(data.terminationDate)}</strong>.<br/><br/>ويغادر(تغادر) المعني(ة) بالأمر مؤسستنا حراً(ة) من كل التزام.`
            : `Conformément à l’Article 72 du Code du Travail marocain, la société <strong>${escapeHtml(p.companyName)}</strong> certifie que Monsieur/Madame <strong>${escapeHtml(p.employeeName)}</strong> (CIN : <strong>${escapeHtml(p.employeeCin)}</strong>) a été employé(e) au sein de notre établissement en qualité de <strong>${escapeHtml(p.jobTitle)}</strong> du <strong>${escapeHtml(p.hireDate)}</strong> au <strong>${escapeHtml(data.terminationDate)}</strong>.<br/><br/>L’intéressé(e) nous quitte libre de tout engagement.`
        }
      </div>
      <div class="signatures">
        <div class="sig-box"><strong>${sigLabels.employer}</strong></div>
      </div>
    `;
    return wrapA4Html({
      title,
      lang,
      body,
      companyName: p.companyName,
      companyCity: p.companyCity,
      companyIce: p.companyIce,
      companyRc: p.companyRc,
      companyCnss: p.companyCnss,
      companyAddress: p.companyAddress,
      issueDate: data.issueDate,
    });
  }

  if (type === 'solde_tout_compte') {
    const title = isAr
      ? 'وصل تصفية كل حساب'
      : 'REÇU POUR SOLDE DE TOUT COMPTE';
    const totalStc =
      pay.netMonthly +
      data.terminationIndemnity +
      data.unusedLeavePay +
      data.noticePay;
    const body = `
      <div class="prose">
        ${
          isAr
            ? `أنا الموقع(ة) أسفله السيد(ة) <strong>${escapeHtml(p.employeeName)}</strong> (CIN: <strong>${escapeHtml(p.employeeCin)}</strong>)، أشهد أنني توصلت من شركة <strong>${escapeHtml(p.companyName)}</strong> بمبلغ إجمالي قدره <strong>${escapeHtml(formatMoney(totalStc, lang))}</strong> برسم تصفية كل حساب بعد انتهاء عقد العمل بتاريخ <strong>${escapeHtml(data.terminationDate)}</strong>:`
            : `Je soussigné(e), Monsieur/Madame <strong>${escapeHtml(p.employeeName)}</strong> (CIN : <strong>${escapeHtml(p.employeeCin)}</strong>), reconnais avoir reçu de la société <strong>${escapeHtml(p.companyName)}</strong> la somme totale de <strong>${escapeHtml(formatMoney(totalStc, lang))}</strong> pour solde de tout compte suite à la cessation de mes fonctions le <strong>${escapeHtml(data.terminationDate)}</strong>, détaillée comme suit :`
        }
      </div>
      <table>
        <tbody>
          <tr><td>${isAr ? 'أجر آخر شهر صافي' : 'Dernier salaire net'}</td><td class="num">${escapeHtml(formatMoney(pay.netMonthly, lang))}</td></tr>
          <tr><td>${isAr ? 'تعويض الفصل / المغادرة' : 'Indemnité de licenciement / départ'}</td><td class="num">${escapeHtml(formatMoney(data.terminationIndemnity, lang))}</td></tr>
          <tr><td>${isAr ? 'تعويض العطلة غير المستهلكة' : 'Indemnité compensatrice de congés payés'}</td><td class="num">${escapeHtml(formatMoney(data.unusedLeavePay, lang))}</td></tr>
          <tr><td>${isAr ? 'تعويض أجل الإخطار' : 'Indemnité de préavis'}</td><td class="num">${escapeHtml(formatMoney(data.noticePay, lang))}</td></tr>
        </tbody>
      </table>
      <div class="net-banner">
        <span class="label">${isAr ? 'المبلغ الإجمالي للتصفية' : 'TOTAL SOLDE DE TOUT COMPTE'}</span>
        <span class="amount">${escapeHtml(formatMoney(totalStc, lang))}</span>
      </div>
      <div class="legal-note">
        ${
          isAr
            ? 'طبقا للمواد 73 إلى 76 من مدونة الشغل، يمكن التراجع عن هذا الوصل داخل أجل 60 يوماً من تاريخ التوقيع.'
            : 'Conformément aux Articles 73 à 76 du Code du Travail, le présent reçu peut être dénoncé par le salarié dans un délai de 60 jours suivant sa signature.'
        }
      </div>
      <div class="signatures">
        <div class="sig-box"><strong>${sigLabels.employee}</strong><small>${isAr ? 'يسبق بعبارة: قرئ وصودق عليه' : 'Précédé de : Lu et approuvé'}</small></div>
        <div class="sig-box"><strong>${sigLabels.employer}</strong></div>
      </div>
    `;
    return wrapA4Html({
      title,
      lang,
      body,
      companyName: p.companyName,
      companyCity: p.companyCity,
      companyIce: p.companyIce,
      companyRc: p.companyRc,
      companyCnss: p.companyCnss,
      companyAddress: p.companyAddress,
      issueDate: data.issueDate,
    });
  }

  if (type === 'leave_request') {
    const title = isAr ? 'طلب عطلة سنوية مؤدى عنها' : 'DEMANDE DE CONGÉ ANNUEL PAYÉ';
    const body = `
      <div class="info-grid">
        <div class="info-box">
          <p><strong>${isAr ? 'الأجير(ة)' : 'Demandeur'}:</strong> ${escapeHtml(p.employeeName)}</p>
          <p><strong>${isAr ? 'المنصب' : 'Poste'}:</strong> ${escapeHtml(p.jobTitle)}</p>
        </div>
        <div class="info-box">
          <p><strong>${isAr ? 'رقم التسجيل' : 'Matricule'}:</strong> ${escapeHtml(p.employeeMatricule)}</p>
          <p><strong>${isAr ? 'عدد الأيام' : 'Durée'}:</strong> ${escapeHtml(String(data.leaveDays))} ${isAr ? 'أيام عمل' : 'jours ouvrables'}</p>
        </div>
      </div>
      <div class="prose">
        ${
          isAr
            ? `يشرفني أن أطلب من سيادتكم الموافقة على منحي عطلة سنوية مؤدى عنها لمدة <strong>${escapeHtml(String(data.leaveDays))}</strong> أيام عمل، ابتداءً من تاريخ <strong>${escapeHtml(data.leaveStart)}</strong> إلى غاية <strong>${escapeHtml(data.leaveEnd)}</strong>.<br/><br/>السبب / ملاحظات: ${escapeHtml(data.reason || 'عطلة سنوية')}.`
            : `J’ai l’honneur de solliciter votre accord pour bénéficier d’un congé annuel payé de <strong>${escapeHtml(String(data.leaveDays))}</strong> jours ouvrables, du <strong>${escapeHtml(data.leaveStart)}</strong> au <strong>${escapeHtml(data.leaveEnd)}</strong> inclus.<br/><br/>Motif / Observations : ${escapeHtml(data.reason || 'Congé annuel réglementaire')}.`
        }
      </div>
      <div class="signatures">
        <div class="sig-box"><strong>${sigLabels.employee}</strong></div>
        <div class="sig-box"><strong>${isAr ? 'موافقة الإدارة / الموارد البشرية' : 'Accord Direction / RH'}</strong></div>
      </div>
    `;
    return wrapA4Html({
      title,
      lang,
      body,
      companyName: p.companyName,
      companyCity: p.companyCity,
      companyIce: p.companyIce,
      companyRc: p.companyRc,
      companyCnss: p.companyCnss,
      companyAddress: p.companyAddress,
      issueDate: data.issueDate,
    });
  }

  // salary_domiciliation
  const title = isAr
    ? 'التزام بتوطين الأجر'
    : 'ATTESTATION DE DOMICILIATION DE SALAIRE';
  const body = `
    <div class="prose">
      ${
        isAr
          ? `تشهد وتلتزم شركة <strong>${escapeHtml(p.companyName)}</strong> بتحويل الأجر الشهري الصافي للسيد(ة) <strong>${escapeHtml(p.employeeName)}</strong> (CIN: <strong>${escapeHtml(p.employeeCin)}</strong>)، البالغ حالياً <strong>${escapeHtml(formatMoney(pay.netMonthly, lang))}</strong>، بشكل منتظم وغير قابل للإلغاء إلى حسابه(ا) البنكي المفتوح لدى <strong>${escapeHtml(p.bankName)}</strong> تحت رقم RIB:<br/><br/><strong>${escapeHtml(p.rib)}</strong><br/><br/>ولا يمكن تغيير هذا التوطين إلا بعد الحصول على موافقة كتابية مسبقة من المؤسسة البنكية المعنية.`
          : `Nous soussignés, Direction de <strong>${escapeHtml(p.companyName)}</strong>, attestons et nous engageons irrévocablement à virer chaque mois le salaire net de Monsieur/Madame <strong>${escapeHtml(p.employeeName)}</strong> (CIN : <strong>${escapeHtml(p.employeeCin)}</strong>), s’élevant actuellement à <strong>${escapeHtml(formatMoney(pay.netMonthly, lang))}</strong>, sur son compte bancaire ouvert auprès de <strong>${escapeHtml(p.bankName)}</strong> sous le RIB n° :<br/><br/><strong>${escapeHtml(p.rib)}</strong><br/><br/>Ce virement demeurera irrévocable sauf mainlevée écrite de l’établissement bancaire concerné, tant que le salarié fera partie de nos effectifs.`
      }
    </div>
    <div class="signatures">
      <div class="sig-box"><strong>${sigLabels.employer}</strong></div>
    </div>
  `;
  return wrapA4Html({
    title,
    lang,
    body,
    companyName: p.companyName,
    companyCity: p.companyCity,
    companyIce: p.companyIce,
    companyRc: p.companyRc,
    companyCnss: p.companyCnss,
    companyAddress: p.companyAddress,
    issueDate: data.issueDate,
  });
}
