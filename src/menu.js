// Whole menu tree from the flowcharts. Later this can be loaded from the Python backend.
const leaves = (...names) => names.map((n) => ({ n }))

export const MENU = [
  {
    n: 'Data Input',
    c: [
      {
        n: 'Accounts & Financial Management',
        noArrow: true, // no small arrow shown on this item
        c: [
          { n: 'Accounting Master', c: leaves('New Master Ledger', 'Modify Ledger', 'View Ledger', 'View Ledger Group', 'Opening Pending Bills', 'Opening Balances') },
          { n: 'Journal Voucher' },
          {
            n: 'Payment Voucher',
            c: [
              { n: 'Payments Received', c: leaves('Received Outward Bills', 'Received Directly Cheque', 'Received Directly Cash') },
              { n: 'Payments Issued', c: leaves('Issued Inward Bills', 'Issued Directly Cheque', 'Issued Directly Cash') },
              { n: 'Return Cheque Entry' },
            ],
          },
          { n: 'Taxable Fixed Assets' },
          { n: 'Bank Reconciliation' },
        ],
      },
      {
        n: 'Operations & Inventory Management',
        hl: true, // highlighted: the part being developed
        c: [
          { n: 'Product Master Setup', hl: true, c: [{ n: 'New Product Ledger', hl: true }, ...leaves('Modify Product Ledger', 'Product Group List', 'Product Price Labelling', 'Product Error - Duplicate', 'Tax Rate Modify')] },
          { n: 'Product Planning & Control' },
          { n: 'Outward Invoice (Sales)' },
          { n: 'Reference Master' },
        ],
      },
      { n: 'Human Resource Management' },
      { n: 'Customer Relationship Management' },
      { n: 'Service Industry Management' },
      { n: 'Time & Task Management' },
    ],
  },
  { n: 'Global Trade' },
  {
    n: 'Reports',
    c: [
      { n: 'Daily Account Books' },
      { n: 'Ledger Account Books' },
      { n: 'Sales Tax and TDS Reports' },
      { n: 'Management Information' },
      {
        n: 'Total Quality Management (TQM)',
        c: leaves(
          'Product Wise Ledger', 'Product - Material Adjustment', 'Product Wise Cost and Sales', 'Product Wise Profit',
          'Product Wise Expiry Date', 'Trader & Supply Group Wise Turnover', 'All Product Summary - Price List',
          'All Product Summary - Cost List', 'Overall Purchase & Sales', 'Re- Order Level', 'Opening Stock & Value',
          'Closing Stock & Value',
        ),
      },
      { n: 'Service Industry Information', off: true }, // greyed out in the original software
      { n: 'Financial Model Information' },
    ],
  },
  { n: 'Modify' },
  { n: 'Progress' },
  { n: 'Settings' },
  { n: 'Dashboard' },
]
