import { MEDIA } from '../lib/media';
import { IM_BY_ID } from './indiamartPhotos';
import type { ComponentModelKey } from '../lib/types';

export const COMPANY_FACTS = {
  name: 'Desai Engineering Works',
  shortName: 'DEW',
  established: '1997',
  legalStatus: 'Sole Proprietorship (Individual)',
  businessNature: 'Manufacturer, Supplier & Exporter',
  leader: 'Mr. Rajesh Desai',
  leaderRole: 'Proprietor / CEO',
  gstNumber: '27AANPD2663H1ZO',
  certification: 'ISO 9001:2015',
  employeeRange: '11 to 50 employees',
  annualTurnover: 'Not publicly disclosed',
  addressLine1: 'S-Block, Plot No. 218, Near Gulave Vasti',
  addressLine2: 'MIDC Bhosari, Pune - 411026, Maharashtra, India',
  fullAddress: 'S-Block, Plot No. 218, Near Gulave Vasti, MIDC Bhosari, Pune - 411026, Maharashtra, India',
  phone: '+91 9422028029',
  phoneHref: 'tel:+919422028029',
  email: 'desaiengg1@gmail.com',
  emailHref: 'mailto:desaiengg1@gmail.com',
  mapsUrl: 'https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7',
  indiamartUrl: 'https://www.indiamart.com/desaiengineeringworkspune/profile.html',
} as const;

export const KEY_VERIFIED_FACTS: Array<{ label: string; value: string; note?: string }> = [
  { label: 'Established', value: '1997', note: 'MIDC Bhosari, Pune' },
  { label: 'Quality Standard', value: 'ISO 9001:2015', note: 'Certified QMS' },
  { label: 'Team Size', value: '11–50', note: 'IndiaMART directory range' },
  { label: 'GSTIN', value: '27AANPD2663H1ZO', note: 'Registered entity' },
];

export const VERIFIED_SERVICES = [
  {
    id: 'srv-cnc-turning',
    title: 'CNC Turning & Precision Machining',
    subtitle: 'Axisymmetric shafts, blanks, sleeves, and bushes',
    description:
      'Dedicated CNC turning job work for automotive and industrial assemblies, executed strictly against customer engineering drawings.',
    capabilities: [
      'Facing, straight and taper turning, internal boring',
      'Grooving, chamfering, and thread machining',
      'Drive gear blanks, gear crank shafts, hub sleeves, and pistons',
      'Production batch review based on submitted CAD drawing',
    ],
    image: IM_BY_ID['im-35'].src,
    surface: IM_BY_ID['im-35'].surface,
  },
  {
    id: 'srv-vmc',
    title: '4-Axis & Standard VMC Job Works',
    subtitle: 'Cast iron, copper, mild steel, and galvanized iron',
    description:
      'Vertical machining center operations covering precision milling, drilling, tapping, slotting, and multi-face fixture machining.',
    capabilities: [
      '4-axis indexed machining and standard vertical milling',
      'Flange bolt patterns, pockets, keyways, and mounting pads',
      'Verified job work across cast iron, copper, MS, and GI',
      'Fixture planning confirmed during engineering review',
    ],
    image: IM_BY_ID['im-63'].src,
    surface: IM_BY_ID['im-63'].surface,
  },
  {
    id: 'srv-bar-traub',
    title: 'Bar Feeder & Traub Machining',
    subtitle: 'Repeatable small turned components and fittings',
    description:
      'Continuous turned production using CNC bar feeder and Traub automatic turning setups for bushes, spacers, adapters, and pins.',
    capabilities: [
      'CNC bar feeder workflows for cylindrical turned components',
      'Traub automatic turning for compact high-repeat parts',
      'Consistent chamfering and bore finishing across batches',
      'Stock bar sourcing aligned with customer material spec',
    ],
    image: IM_BY_ID['im-61'].src,
    surface: IM_BY_ID['im-61'].surface,
  },
];

export interface MaterialEntry {
  id: string;
  name: string;
  code: string;
  verifiedStatus: string;
  typicalParts: string;
  processes: string;
  note: string;
}

export const VERIFIED_MATERIALS: MaterialEntry[] = [
  {
    id: 'mat-mild-steel',
    name: 'Mild Steel (MS)',
    code: 'MS',
    verifiedStatus: 'Listed on company profile',
    typicalParts: 'Turned components, blanks, sleeves, flanges, VMC job work',
    processes: 'CNC Turning, 4-Axis & Standard VMC, Bar Feeder, Traub',
    note: 'Specific grades (e.g., bar or forging condition) are selected per customer drawing.',
  },
  {
    id: 'mat-stainless-steel',
    name: 'Stainless Steel (SS)',
    code: 'SS',
    verifiedStatus: 'Listed on company profile',
    typicalParts: 'Stainless steel bushes, precision shafts, adapters, corrosion-resistant fittings',
    processes: 'CNC Turning, Bar Feeder Machining, Traub Machining',
    note: 'Exact SS alloy grade and finish requirements are verified at RFQ stage.',
  },
  {
    id: 'mat-cast-iron',
    name: 'Cast Iron',
    code: 'CI',
    verifiedStatus: 'Listed for VMC job works',
    typicalParts: 'Housings, machined flanges, automotive brackets, cast job work',
    processes: 'VMC Machine Job Works, 4-Axis VMC, Facing & Boring',
    note: 'Casting datum strategy and machining allowances reviewed from customer CAD.',
  },
  {
    id: 'mat-copper',
    name: 'Copper',
    code: 'Cu',
    verifiedStatus: 'Listed for VMC job works',
    typicalParts: 'Electrical/engineering rings, sleeves, precision milled copper blocks',
    processes: 'VMC Job Works, CNC Turning, Bar-Fed Turning',
    note: 'Surface handling and burr-free finishing confirmed prior to production.',
  },
  {
    id: 'mat-gi',
    name: 'Galvanized Iron (GI)',
    code: 'GI',
    verifiedStatus: 'Listed for VMC job works',
    typicalParts: 'Coated brackets, structural mounting parts, drilled plates',
    processes: 'VMC Machine Job Works, Drilling & Milling',
    note: 'Post-machining coating touch-up requirements confirmed with buyer.',
  },
  {
    id: 'mat-custom',
    name: 'Custom Drawing-Specified Grades',
    code: 'CUSTOM',
    verifiedStatus: 'Subject to RFQ review',
    typicalParts: 'Gear drives, damper pistons, shift rails, specialty assemblies',
    processes: 'Confirmed after drawing & raw material availability check',
    note: 'Unverified alloy claims are not published here; attach your spec sheet with your RFQ.',
  },
];

export const VERIFIED_INDUSTRIES = [
  {
    id: 'ind-automotive',
    title: 'Automotive Manufacturing',
    description:
      'Supply of precision turned components, drive gear blanks, hub sleeves, damper pistons, shift rails, and machined flanges for automotive assemblies.',
    examples: 'Gear Drives · Damper Pistons · Hub Sleeves · Shift Rails',
    note: 'Specific customer and OEM names are strictly confidential and withheld.',
  },
  {
    id: 'ind-engineering',
    title: 'General & Industrial Engineering',
    description:
      'Contract CNC turning and VMC job work supporting mechanical sub-assemblies, industrial fittings, bushes, and custom machined parts.',
    examples: 'Flanges · Stainless Bushes · Adapters · VMC Job Work',
    note: 'Manufactured strictly against approved buyer drawings and sample specifications.',
  },
  {
    id: 'ind-job-work',
    title: 'Precision Machining Job Work',
    description:
      'Flexible machining execution across cast iron, mild steel, copper, galvanized iron, and stainless steel on CNC turning and VMC setups.',
    examples: '4-Axis VMC · Standard VMC · CNC Bar Feeder · Traub Turning',
    note: 'Capacity and delivery schedules are confirmed directly per inquiry.',
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Facility' | 'CNC Turning' | 'VMC Machining' | 'Components' | 'Quality';
  caption: string;
  image: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Precision Manufacturing Environment',
    category: 'Facility',
    caption: 'Illustrative industrial CNC & VMC machining bay atmosphere representing our Pune precision engineering focus.',
    image: MEDIA.facility,
  },
  {
    id: 'gal-2',
    title: 'CNC Turning Operations',
    category: 'CNC Turning',
    caption: 'Precision external turning and grooving on cylindrical steel automotive components.',
    image: MEDIA.turning,
  },
  {
    id: 'gal-3',
    title: '4-Axis VMC Fixture Machining',
    category: 'VMC Machining',
    caption: 'Multi-face milling and drilling of cast-iron automotive flange geometry on a rotary VMC setup.',
    image: MEDIA.vmc,
  },
  {
    id: 'gal-4',
    title: 'Automotive Component Lineup',
    category: 'Components',
    caption: 'Drive gear blanks, damper pistons, flanges, bushes, and turned shaft silhouettes.',
    image: MEDIA.parts_studio,
  },
  {
    id: 'gal-5',
    title: 'Dimensional Quality Inspection',
    category: 'Quality',
    caption: 'Precision measurement verification workflow aligned with ISO 9001:2015 practices.',
    image: MEDIA.quality,
  },
  {
    id: 'gal-6',
    title: 'Bar-Fed Turned Sleeves & Bushes',
    category: 'Components',
    caption: 'High-repeat stainless steel bushes and copper rings staged neatly in production trays.',
    image: MEDIA.bar_feeder,
  },
  {
    id: 'gal-7',
    title: 'Shop-Floor Machining Bay',
    category: 'Facility',
    caption: 'Precision industrial floor layout supporting turned component workflows.',
    image: MEDIA.legacyPlant,
  },
  {
    id: 'gal-8',
    title: 'Machined Component Detail',
    category: 'CNC Turning',
    caption: 'Fine concentric surface finish across turned automotive parts.',
    image: MEDIA.legacyTurning,
  },
  {
    id: 'gal-9',
    title: 'Precision Turned Assemblies',
    category: 'Components',
    caption: 'Representative collection of turned metallic automotive parts.',
    image: MEDIA.legacyComponents,
  },
];

export const MODEL_PRESETS: Array<{
  key: ComponentModelKey;
  label: string;
  subtitle: string;
  process: string;
  materialNote: string;
}> = [
  {
    key: 'gear_blank',
    label: 'Drive Gear Blank',
    subtitle: 'Powertrain component',
    process: 'CNC Turning',
    materialNote: 'Mild steel / alloy steel per drawing',
  },
  {
    key: 'damper_piston',
    label: 'Damper Assembly Piston',
    subtitle: 'Suspension component',
    process: 'CNC Precision Turning',
    materialNote: 'Per customer engineering drawing',
  },
  {
    key: 'hub_sleeve',
    label: 'Hub Sleeve',
    subtitle: 'Concentric turned sleeve',
    process: 'CNC Turning & VMC Operations',
    materialNote: 'Per customer engineering drawing',
  },
  {
    key: 'ss_bush',
    label: 'Stainless Steel Bush',
    subtitle: 'Precision turned bush',
    process: 'Bar Feeder / Traub Turning',
    materialNote: 'Stainless Steel (SS)',
  },
  {
    key: 'flange',
    label: 'Machined Flange',
    subtitle: 'Turned & bolted flange',
    process: 'CNC Turning & VMC Drilling',
    materialNote: 'Cast Iron, MS, SS, or GI',
  },
  {
    key: 'crank_shaft',
    label: 'Gear Crank Shaft',
    subtitle: 'Stepped automotive shaft',
    process: 'CNC Turning & Precision Machining',
    materialNote: 'Per customer engineering drawing',
  },
];
