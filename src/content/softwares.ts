// Software NEXA works in. Logos are in public/images/softwares. They are trademarks of their owners; the site shows
// a disclaimer that NEXA is not affiliated with or endorsed by them. Add a tool by dropping its SVG in the folder and adding a line here.
export type Software = { name: string; file: string; group: string };

export const softwareGroups: Record<string, string> = {
  accounting: 'Accounting and ERP',
  payables: 'Payables, receipts and expenses',
  payroll: 'Payroll and HR',
  reporting: 'Reporting and analysis',
};

export const softwares: Software[] = [
  { name: 'Xero', file: 'xero.svg', group: 'accounting' },
  { name: 'MYOB', file: 'myob.svg', group: 'accounting' },
  { name: 'QuickBooks Online', file: 'quickbooks-online.svg', group: 'accounting' },
  { name: 'Sage', file: 'sage.svg', group: 'accounting' },
  { name: 'NetSuite', file: 'netsuite.svg', group: 'accounting' },
  { name: 'Dext', file: 'dext.svg', group: 'payables' },
  { name: 'Hubdoc', file: 'hubdoc.svg', group: 'payables' },
  { name: 'BILL', file: 'bill.svg', group: 'payables' },
  { name: 'ApprovalMax', file: 'approvalmax.svg', group: 'payables' },
  { name: 'Expensify', file: 'expensify.svg', group: 'payables' },
  { name: 'Employment Hero', file: 'employment-hero.svg', group: 'payroll' },
  { name: 'Gusto', file: 'gusto.svg', group: 'payroll' },
  { name: 'ADP', file: 'adp.svg', group: 'payroll' },
  { name: 'Deel', file: 'deel.svg', group: 'payroll' },
  { name: 'Microsoft Excel', file: 'microsoft-excel.svg', group: 'reporting' },
  { name: 'Power BI', file: 'power-bi.svg', group: 'reporting' },
  { name: 'Fathom', file: 'fathom.svg', group: 'reporting' },
  { name: 'Spotlight Reporting', file: 'spotlight-reporting.svg', group: 'reporting' },
];
