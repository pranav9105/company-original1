export type ImGalleryCategory =
  | 'All'
  | 'Automotive Components'
  | 'CNC Turning'
  | 'VMC Machining'
  | 'Bar Feeder & Traub'
  | 'Materials';

export interface ImPhoto {
  id: string;
  src: string;
  title: string;
  category: Exclude<ImGalleryCategory, 'All'>;
  caption: string;
  width: number;
  height: number;
  /** Light studio-cutout photos render cleanly inside a subtle light mat with object-contain. */
  surface: 'dark' | 'light';
  /** Verified origin tag from IndiaMART listing. */
  originNote?: string;
}

/**
 * Curated, visually deduplicated set of authentic shop-floor, machining,
 * and product photographs collected from Desai Engineering Works' IndiaMART profile
 * (https://www.indiamart.com/desaiengineeringworkspune/profile.html).
 *
 * All 48 unique downloaded machining & product originals are stored locally in
 * /public/indiamart/ and indexed in /public/indiamart/manifest.json.
 */
export const INDIAMART_PHOTOS: ImPhoto[] = [
  // ── Automotive Components (actual product photographs) ──────────────────
  {
    id: 'im-15',
    src: '/indiamart/components/15-product-jpeg.jpg',
    title: 'Guide Roller Assembly — Production Batch',
    category: 'Automotive Components',
    caption: 'Stacked production trays of machined Guide Roller Assemblies photographed on the shop floor.',
    width: 1000,
    height: 750,
    surface: 'dark',
  },
  {
    id: 'im-23',
    src: '/indiamart/components/23-shift-rail.jpg',
    title: 'Gear Shift Rail',
    category: 'Automotive Components',
    caption: 'Precision machined automotive shift rail with cross-drilled holes.',
    width: 1000,
    height: 750,
    surface: 'dark',
  },
  {
    id: 'im-17',
    src: '/indiamart/components/17-speedo-body-adapter.jpg',
    title: 'Speedo Body Adapter',
    category: 'Automotive Components',
    caption: 'Threaded and flanged Speedo Body Adapter manufactured for automotive assemblies.',
    width: 1000,
    height: 750,
    surface: 'dark',
  },
  {
    id: 'im-27',
    src: '/indiamart/components/27-flange-precision-component.jpg',
    title: 'Flange Precision Component',
    category: 'Automotive Components',
    caption: 'CNC turned precision flange showing stepped hub, bore, and faced surface finish.',
    width: 1000,
    height: 750,
    surface: 'dark',
  },
  {
    id: 'im-60',
    src: '/indiamart/components/60-forged.jpg',
    title: 'Forged vs. Machined Automotive Components',
    category: 'Automotive Components',
    caption: 'Side-by-side comparison of raw forged blanks and finish-machined automotive components.',
    width: 1000,
    height: 750,
    surface: 'dark',
  },
  {
    id: 'im-48',
    src: '/indiamart/components/48-automotive-turned-components.png',
    title: 'Automotive Turned Component',
    category: 'Automotive Components',
    caption: 'Precision turned cylindrical housing with external thread and concentric inner bore.',
    width: 1000,
    height: 831,
    surface: 'light',
  },
  {
    id: 'im-41',
    src: '/indiamart/components/41-gear-shift-rail.png',
    title: 'Precision Turned Sleeve',
    category: 'Automotive Components',
    caption: 'Stepped metallic sleeve component finished on CNC turning setup.',
    width: 1000,
    height: 735,
    surface: 'light',
  },
  {
    id: 'im-68',
    src: '/indiamart/components/68-ss-bush.jpg',
    title: 'Hexagonal Stainless Steel Bush',
    category: 'Automotive Components',
    caption: 'Externally and internally threaded hexagonal stainless steel reducing bush.',
    width: 500,
    height: 500,
    surface: 'light',
  },
  {
    id: 'im-38',
    src: '/indiamart/components/38-npt-hex-bushing.jpg',
    title: 'NPT Hex Bushing',
    category: 'Automotive Components',
    caption: 'Precision threaded hex nipple / bushing fitting from the IndiaMART catalogue.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-64',
    src: '/indiamart/components/64-hydraulic-hose-connector.jpg',
    title: 'Hydraulic Hose Connectors',
    category: 'Automotive Components',
    caption: 'Graduated range of machined stainless steel threaded hose connectors.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-32',
    src: '/indiamart/components/32-brass-machined-components.png',
    title: 'Brass Machined Components',
    category: 'Automotive Components',
    caption: 'Knurled flanged threaded inserts and brass turned fasteners.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-59',
    src: '/indiamart/components/59-stainless-steel-reducing-bush.png',
    title: 'Stainless Steel / MS Reducing Bush',
    category: 'Automotive Components',
    caption: 'Compact turned reducing bush listed on the IndiaMART catalogue.',
    width: 500,
    height: 500,
    surface: 'light',
  },

  // ── CNC Turning & Shop-Floor Production ─────────────────────────────────
  {
    id: 'im-26',
    src: '/indiamart/cnc/26-product-jpeg.jpg',
    title: 'CNC Turned Collars — Shop-Floor Batch',
    category: 'CNC Turning',
    caption: 'Freshly machined flanged, grooved, and internally threaded components staged on the shop floor.',
    width: 1000,
    height: 563,
    surface: 'dark',
  },
  {
    id: 'im-24',
    src: '/indiamart/cnc/24-product-jpeg.jpg',
    title: 'CNC Turned Threaded Components — Batch Bin',
    category: 'CNC Turning',
    caption: 'Completed production lot of precision turned and threaded parts ready for inspection.',
    width: 750,
    height: 1000,
    surface: 'dark',
  },
  {
    id: 'im-21',
    src: '/indiamart/cnc/21-product-jpeg.jpg',
    title: 'CNC Turned Stepped Housing',
    category: 'CNC Turning',
    caption: 'Close-up of internal bore finish and external grooves on a CNC turned housing.',
    width: 1000,
    height: 563,
    surface: 'dark',
  },
  {
    id: 'im-35',
    src: '/indiamart/cnc/35-cnc-turning-jobwork-service.jpg',
    title: 'CNC Turning Chuck Operation',
    category: 'CNC Turning',
    caption: 'Live external grooving and profile turning of a stepped component held in a CNC chuck.',
    width: 1000,
    height: 1000,
    surface: 'dark',
  },
  {
    id: 'im-52',
    src: '/indiamart/cnc/52-machine-job-work.jpg',
    title: 'Machine Job Work — Pocket Milling',
    category: 'CNC Turning',
    caption: 'Angled spindle head finishing precision pockets and bosses during machining job work.',
    width: 1000,
    height: 1000,
    surface: 'dark',
  },
  {
    id: 'im-54',
    src: '/indiamart/cnc/54-cnc-turning-jobwork-service.png',
    title: 'CNC Turned Flanged Sleeve',
    category: 'CNC Turning',
    caption: 'Precision bored flanged sleeve with face-drilled mounting holes.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-51',
    src: '/indiamart/cnc/51-precision-job-work.jpg',
    title: 'Precision Threaded Block Job Work',
    category: 'CNC Turning',
    caption: 'Multi-face machined block with axial and cross-drilled threaded ports.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },

  // ── VMC Machining ───────────────────────────────────────────────────────
  {
    id: 'im-63',
    src: '/indiamart/vmc/63-vmc-machine-job-work.jpg',
    title: 'VMC Machined Flywheel / Flange Plate',
    category: 'VMC Machining',
    caption: 'Actual shop-floor photograph of a faced and multi-hole drilled cast-iron component.',
    width: 1000,
    height: 750,
    surface: 'dark',
  },
  {
    id: 'im-49',
    src: '/indiamart/vmc/49-vmc-machined-components.png',
    title: 'VMC Machined Automotive Housing',
    category: 'VMC Machining',
    caption: 'Multi-pocket cast housing finished with precision bore and peripheral bolt holes.',
    width: 1000,
    height: 785,
    surface: 'light',
  },
  {
    id: 'im-56',
    src: '/indiamart/vmc/56-4-axis-vmc-machined-components.jpg',
    title: '4-Axis VMC Machined Manifold Block',
    category: 'VMC Machining',
    caption: 'Multi-face machined block featuring precision bores and cross-tapped mounting holes.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-43',
    src: '/indiamart/materials/43-vmc-machining-service-material-galvanized-iron-gi.jpg',
    title: 'VMC Machined Bracket — GI Job Work',
    category: 'VMC Machining',
    caption: 'Slotted and bored structural bracket machined under VMC job work services.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-47',
    src: '/indiamart/materials/47-vmc-machining-service-material-stainless-steel-ss.jpg',
    title: 'VMC Spindle Milling — Stainless Steel',
    category: 'VMC Machining',
    caption: 'Vertical spindle milling a clamped stainless steel block with coolant nozzles.',
    width: 1000,
    height: 1000,
    surface: 'dark',
  },
  {
    id: 'im-33',
    src: '/indiamart/materials/33-vmc-machining-service-material-titanium.jpg',
    title: 'Precision Boring Ring on VMC Setup',
    category: 'VMC Machining',
    caption: 'Single-point boring bar finishing the internal diameter of a precision clamped ring.',
    width: 1000,
    height: 1000,
    surface: 'dark',
  },

  // ── Bar Feeder & Traub ──────────────────────────────────────────────────
  {
    id: 'im-61',
    src: '/indiamart/traub-bar/61-cnc-bar-feeder-machined-component.jpg',
    title: 'CNC Bar Feeder Machined Components',
    category: 'Bar Feeder & Traub',
    caption: 'Assortment of hexagonal standoffs, threaded studs, knurled inserts, and compact turned parts.',
    width: 1000,
    height: 606,
    surface: 'light',
  },
  {
    id: 'im-62',
    src: '/indiamart/components/62-a.jpg',
    title: 'Aluminium Turned & Machined Components',
    category: 'Bar Feeder & Traub',
    caption: 'Compact precision turned flanges, sleeves, fittings, and threaded aluminium parts.',
    width: 1000,
    height: 669,
    surface: 'light',
  },
  {
    id: 'im-16',
    src: '/indiamart/traub-bar/16-traub-components.jpg',
    title: 'Traub Precision Machined Components',
    category: 'Bar Feeder & Traub',
    caption: 'Small repeatable turned components listed under Traub machining services.',
    width: 500,
    height: 500,
    surface: 'light',
  },

  // ── Materials Showcase ──────────────────────────────────────────────────
  {
    id: 'im-44',
    src: '/indiamart/materials/44-vmc-machining-service-material-copper.jpg',
    title: 'Copper Machined Components',
    category: 'Materials',
    caption: 'Range of turned shafts, rings, flanges, and milled blocks machined in copper.',
    width: 1000,
    height: 749,
    surface: 'light',
  },
  {
    id: 'im-25',
    src: '/indiamart/cnc/25-iron-forgings-components.jpg',
    title: 'Copper Threaded Flanged Sleeve',
    category: 'Materials',
    caption: 'Precision turned and internally threaded copper flange component.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-45',
    src: '/indiamart/materials/45-vmc-machining-service-material-brass.jpg',
    title: 'Brass VMC & Turned Components',
    category: 'Materials',
    caption: 'Knurled brass collars, threaded fittings, and precision turned bushings.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-53',
    src: '/indiamart/cnc/53-brass-cnc-turned-bush.jpg',
    title: 'Brass CNC Turned Hex Bush',
    category: 'Materials',
    caption: 'Externally threaded brass hexagonal bush produced by CNC turning.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-42',
    src: '/indiamart/materials/42-vmc-machining-service-material-aluminum.jpg',
    title: 'Aluminium VMC Machined Brackets',
    category: 'Materials',
    caption: 'Contoured and drilled aluminium bracket pair machined on a VMC.',
    width: 1000,
    height: 1000,
    surface: 'light',
  },
  {
    id: 'im-28',
    src: '/indiamart/materials/28-cnc-turning-machining-service-material-stainless-steel-ss.png',
    title: 'Stainless Steel & Multi-Alloy Turned Assortment',
    category: 'Materials',
    caption: 'Overview of turned shafts, flanged hubs, bushes, and threaded fittings across SS and brass.',
    width: 746,
    height: 500,
    surface: 'light',
  },
];

export const IM_BY_ID: Record<string, ImPhoto> = Object.fromEntries(
  INDIAMART_PHOTOS.map((p) => [p.id, p])
);

/** Maps verified product IDs/names to their closest authentic IndiaMART photograph. */
export const PRODUCT_PHOTO_MAP: Record<string, ImPhoto> = {
  'prod-gear-drive': IM_BY_ID['im-26'],
  'prod-gear-crank-shaft': IM_BY_ID['im-35'],
  'prod-drive-gear-blank': IM_BY_ID['im-60'],
  'prod-hub-sleeve': IM_BY_ID['im-21'],
  'prod-damper-piston': IM_BY_ID['im-48'],
  'prod-cylinder-damper': IM_BY_ID['im-15'],
  'prod-shift-rail': IM_BY_ID['im-23'],
  'prod-speedo-adapter': IM_BY_ID['im-17'],
  'prod-ss-bushes': IM_BY_ID['im-68'],
  'prod-flanges': IM_BY_ID['im-27'],
  'prod-traub-components': IM_BY_ID['im-62'],
  'prod-bar-feeder': IM_BY_ID['im-61'],
};

/** Maps machine category IDs to distinct authentic IndiaMART photographs. */
export const MACHINE_PHOTO_MAP: Record<string, ImPhoto> = {
  'mac-cnc-turning': IM_BY_ID['im-35'],
  'mac-vmc-4axis': IM_BY_ID['im-56'],
  'mac-vmc-standard': IM_BY_ID['im-63'],
  'mac-cnc-bar-feeder': IM_BY_ID['im-61'],
  'mac-traub': IM_BY_ID['im-62'],
  'mac-inspection': IM_BY_ID['im-24'],
};

/** Maps verified material entries to distinct authentic IndiaMART photographs. */
export const MATERIAL_PHOTO_MAP: Record<string, ImPhoto> = {
  'mat-mild-steel': IM_BY_ID['im-54'],
  'mat-stainless-steel': IM_BY_ID['im-47'],
  'mat-cast-iron': IM_BY_ID['im-63'],
  'mat-copper': IM_BY_ID['im-44'],
  'mat-gi': IM_BY_ID['im-43'],
  'mat-custom': IM_BY_ID['im-42'],
};

export function getPhotoForProduct(productId: string, fallbackName?: string): ImPhoto | undefined {
  if (PRODUCT_PHOTO_MAP[productId]) return PRODUCT_PHOTO_MAP[productId];
  const n = (fallbackName || '').toLowerCase();
  if (n.includes('shift')) return IM_BY_ID['im-23'];
  if (n.includes('speedo')) return IM_BY_ID['im-17'];
  if (n.includes('flange')) return IM_BY_ID['im-27'];
  if (n.includes('bush')) return IM_BY_ID['im-68'];
  if (n.includes('traub')) return IM_BY_ID['im-62'];
  if (n.includes('bar')) return IM_BY_ID['im-61'];
  if (n.includes('roller')) return IM_BY_ID['im-15'];
  if (n.includes('damper') || n.includes('piston')) return IM_BY_ID['im-48'];
  if (n.includes('sleeve')) return IM_BY_ID['im-21'];
  if (n.includes('gear')) return IM_BY_ID['im-26'];
  return IM_BY_ID['im-24'];
}

export const IM_GALLERY_CATEGORIES: ImGalleryCategory[] = [
  'All',
  'Automotive Components',
  'CNC Turning',
  'VMC Machining',
  'Bar Feeder & Traub',
  'Materials',
];
