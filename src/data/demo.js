// ─────────────────────────────────────────────
// AAVIZA QUOTE AGENT — DEMO DATA
// ─────────────────────────────────────────────

export const VENDORS = {
  MITHRA:  { name:'MITHRA ELECTRICAL',  person:'Rajesh Kumar',   email:'rajesh@mithrael.com',       phone:'+91 98450 11234', currency:'INR', lt:'2 wks', reliability:98, color:'#0ABFCC', commodities:['Wire','Cable'] },
  ANAND:   { name:'ANAND TRADING',      person:'Suresh Babu',    email:'suresh@anandtrading.in',    phone:'+91 98450 55678', currency:'INR', lt:'3 wks', reliability:91, color:'#0891B2', commodities:['Wire'] },
  PUNITH:  { name:'PUNITH ENTERPRISES', person:'Punith Kumar',   email:'punith@punithel.com',       phone:'+91 80 4567 1234', currency:'INR', lt:'1 wk',  reliability:95, color:'#3DDDC4', commodities:['Terminal','Connector'] },
  WURTH:   { name:'WURTH ELEKTRONIK',   person:'Priya Sharma',   email:'india@wurth.com',           phone:'+91 80 6677 8899', currency:'EUR', lt:'3 wks', reliability:99, color:'#8B5CF6', commodities:['Terminal','Connector','HST'] },
  SRITEK:  { name:'SRITEK SOLUTIONS',   person:'Sridhar Rao',    email:'sritek@sritek.in',          phone:'+91 98450 99001', currency:'INR', lt:'1 wk',  reliability:97, color:'#10B981', commodities:['HST','Solder'] },
};

export const BOM = [
  { code:'W26R',  desc:'Wire 26AWG Red 600V FR',           uom:'MTR',  qtySet:45.0,  cat:'Wire',      vendors:['MITHRA','ANAND'],   sole:false },
  { code:'W26B',  desc:'Wire 26AWG Black 600V FR',          uom:'MTR',  qtySet:38.0,  cat:'Wire',      vendors:['MITHRA','ANAND'],   sole:false },
  { code:'W18GY', desc:'Wire 18AWG Green/Yellow 600V',      uom:'MTR',  qtySet:22.0,  cat:'Wire',      vendors:['MITHRA','ANAND'],   sole:false },
  { code:'T15O',  desc:'Terminal AMP 1.5mm Open Barrel',    uom:'EA',   qtySet:18,    cat:'Terminal',  vendors:['PUNITH','WURTH'],   sole:false },
  { code:'T25O',  desc:'Terminal AMP 2.5mm Open Barrel',    uom:'EA',   qtySet:12,    cat:'Terminal',  vendors:['PUNITH','WURTH'],   sole:false },
  { code:'CM6M',  desc:'Connector Molex 6P Male Housing',   uom:'EA',   qtySet:4,     cat:'Connector', vendors:['PUNITH','WURTH'],   sole:false },
  { code:'CM6F',  desc:'Connector Molex 6P Female Housing', uom:'EA',   qtySet:4,     cat:'Connector', vendors:['PUNITH','WURTH'],   sole:false },
  { code:'HST4B', desc:'HST 4mm Black Dual Wall 1M',        uom:'MTR',  qtySet:3.5,   cat:'HST',       vendors:['SRITEK'],           sole:true  },
  { code:'SW1',   desc:'Solder Wire 1mm 60/40',             uom:'GMS',  qtySet:5,     cat:'Solder',    vendors:['SRITEK'],           sole:true  },
];

export const VENDOR_QUOTES = {
  MITHRA: { W26R:48.50,  W26B:48.50,  W18GY:72.00, repliedAt:'10:38 AM', lt:'2 wks' },
  ANAND:  { W26R:51.20,  W26B:51.20,  W18GY:75.50, repliedAt:'11:12 AM', lt:'3 wks' },
  PUNITH: { T15O:12.80,  T25O:18.50,  CM6M:34.00,  CM6F:33.50, repliedAt:'10:54 AM', lt:'1 wk' },
  WURTH:  { T15O:14.58,  T25O:20.96,  CM6M:31.50,  CM6F:30.80, repliedAt:'12:20 PM', lt:'3 wks' },
  SRITEK: { HST4B:8.50,  SW1:0.285,   repliedAt:'10:34 AM (sole)', lt:'1 wk' },
};

export const COMPARISON = [
  { code:'W26R',  desc:'Wire 26AWG Red',         MITHRA:48.50, ANAND:51.20, scores:{MITHRA:87,ANAND:71}, rec:'MITHRA' },
  { code:'W26B',  desc:'Wire 26AWG Black',        MITHRA:48.50, ANAND:51.20, scores:{MITHRA:87,ANAND:71}, rec:'MITHRA' },
  { code:'W18GY', desc:'Wire 18AWG Grn/Yel',     MITHRA:72.00, ANAND:75.50, scores:{MITHRA:84,ANAND:73}, rec:'MITHRA' },
  { code:'T15O',  desc:'Terminal 1.5mm',          PUNITH:12.80, WURTH:14.58, scores:{PUNITH:88,WURTH:76}, rec:'PUNITH' },
  { code:'T25O',  desc:'Terminal 2.5mm',          PUNITH:18.50, WURTH:20.96, scores:{PUNITH:85,WURTH:74}, rec:'PUNITH' },
  { code:'CM6M',  desc:'Connector Molex 6P Male', PUNITH:34.00, WURTH:31.50, scores:{PUNITH:72,WURTH:79}, rec:'WURTH'  },
  { code:'CM6F',  desc:'Connector Molex 6P Fem',  PUNITH:33.50, WURTH:30.80, scores:{PUNITH:73,WURTH:80}, rec:'WURTH'  },
  { code:'HST4B', desc:'HST 4mm Black',           SRITEK:8.50,               scores:{SRITEK:100},         rec:'SRITEK', sole:true },
  { code:'SW1',   desc:'Solder Wire 1mm',         SRITEK:0.285,              scores:{SRITEK:100},         rec:'SRITEK', sole:true },
];

export const LABOUR_OPS = [
  { op:'Manual Cable Cut',          cycles:14, cycleTime:0.50 },
  { op:'Wire Stripping (both ends)',cycles:28, cycleTime:0.30 },
  { op:'Crimping (terminals)',      cycles:22, cycleTime:0.80 },
  { op:'Housing Insertion',         cycles:16, cycleTime:0.60 },
  { op:'Connector Assembly',        cycles:8,  cycleTime:1.00 },
  { op:'Soldering',                 cycles:6,  cycleTime:1.20 },
  { op:'HST Shrinking',             cycles:8,  cycleTime:0.40 },
  { op:'Marking & Ferrule',         cycles:10, cycleTime:0.30 },
  { op:'Continuity Testing',        cycles:1,  cycleTime:5.00 },
  { op:'Visual Inspection',         cycles:1,  cycleTime:3.00 },
  { op:'Packing & Labelling',       cycles:1,  cycleTime:3.00 },
];

// Default vendor map: commodity → [vendorKeys] — editable in Step 3
export const DEFAULT_VENDOR_MAP = {
  Wire:      ['MITHRA', 'ANAND'],
  Terminal:  ['PUNITH', 'WURTH'],
  Connector: ['PUNITH', 'WURTH'],
  HST:       ['SRITEK'],
  Solder:    ['SRITEK'],
};


export const COST_BASE = {
  material: 197.37,
  labour:   33.33,
  packing:  0.50,
  scrap:    3.95,    // 2% of material
  freight:  9.39,    // 4.76% of material
  engOH:    5.00,
  inventory:3.95,    // 2% of material
};

export const DEMO_JOB = {
  id: 'RFQ-2026-031',
  customer: 'Schneider Electric India Pvt. Ltd.',
  contact: 'Rajesh Kumar',
  email: 'rajesh.kumar@schneider-electric.com',
  phone: '+91 98400 11122',
  project: 'Control Panel Cable Assembly — Bangalore Plant Upgrade',
  fgPart: 'PELWCASERSM24R3W',
  revision: 'A',
  lotQty: 500,
  annualQty: 5000,
  reqDate: '01 Apr 2026',
  incoterm: 'Ex-Works Bangalore',
  rfqDate: '28 Mar 2026',
  drawingRecd: false,
  bomRecd: true,
  rohsRecd: false,
  status: 'active',
  currentStep: 1,
};

export const STEPS = [
  { id:1, name:'Enquiry Intake',    short:'Intake',    icon:'📩', sub:'Parse & verify RFQ',        approval:false, tabs:['Enquiry Review','Customer Details'] },
  { id:2, name:'BOM Parsing',       short:'BOM',       icon:'📐', sub:'Map & classify components',  approval:false, tabs:['Engg BOM','BOM Costing','Master'] },
  { id:3, name:'Vendor Mapping',    short:'Mapping',   icon:'🗺', sub:'Review & approve vendor list', approval:true,  tabs:['Vendor Rules','Commodity Map'] },
  { id:4, name:'RFQ Dispatch',      short:'Dispatch',  icon:'📧', sub:'Send vendor enquiries',      approval:false, tabs:['Outbound Email','RFQ Tracker'] },
  { id:5, name:'Quote Collection',  short:'Collection',icon:'📥', sub:'Receive & log vendor quotes',approval:false, tabs:['Inbox Monitor','Comparison Matrix'] },
  { id:6, name:'Vendor Scoring',    short:'Scoring',   icon:'⚖️', sub:'Compare & select vendors',   approval:true,  tabs:['Comparison Matrix','Vendor Selection'] },
  { id:7, name:'Labour Calc',       short:'Labour',    icon:'🔧', sub:'Auto-assign operations',     approval:false, tabs:['Labour Costing'] },
  { id:8, name:'Cost Rollup',       short:'Costing',   icon:'🧮', sub:'Summary, margin & price',    approval:true,  tabs:['Summary','Quote Tab'] },
  { id:9, name:'Quote Output',      short:'Output',    icon:'📤', sub:'PDF document & email draft', approval:false, tabs:['PDF','Email Draft','Audit'] },
];
