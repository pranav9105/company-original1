import { 
  AutomotivePart, 
  MaterialOption, 
  MachineEquipment,
  CapabilityItem,
  QualitativeStat,
  QualityPillar,
  QualityEquipment,
  ShopFloorItem,
  ProcessStageItem,
  AutomotiveApplication,
  WhyDesaiPillar
} from '../types';

export const MATERIALS: MaterialOption[] = [
  {
    id: 'steel-20mncr5',
    name: 'Case-Hardened Alloy Steel',
    grade: '20MnCr5 / EN353',
    category: 'Alloy Steel',
    colorHex: '#848d9a',
    roughness: 0.28,
    metalness: 0.92,
    density: 7.85,
    tensileStrength: '1000 - 1300 MPa',
    hardness: '58 - 62 HRC (Case depth 0.8-1.2mm)',
    applications: ['Automotive Transmission Gears', 'Drive Splines', 'Synchronizer Hubs', 'Pinion Shafts'],
    description: 'High-fatigue case hardening chrome-manganese alloy engineered for intense tooth-bending strength and wear-resistant gear contacts.'
  },
  {
    id: 'stainless-316l',
    name: 'Austenitic Stainless Steel',
    grade: 'AISI 316L / DIN 1.4404',
    category: 'Stainless Steel',
    colorHex: '#cbd5e1',
    roughness: 0.22,
    metalness: 0.95,
    density: 8.0,
    tensileStrength: '550 - 700 MPa',
    hardness: '180 - 220 HB',
    applications: ['Speedo Sensors', 'Fuel Injection Adapters', 'Brake Hydraulic Couplings', 'Exhaust Mounts'],
    description: 'Molybdenum-alloyed austenitic stainless steel offering superior pitting resistance, cryogenic toughness, and pristine surface finishing.'
  },
  {
    id: 'aluminum-6061',
    name: 'Aerospace & Auto Aluminum',
    grade: '6061-T6 Precipitation Hardened',
    category: 'Aluminum',
    colorHex: '#e2e8f0',
    roughness: 0.35,
    metalness: 0.88,
    density: 2.7,
    tensileStrength: '310 MPa',
    hardness: '95 HRB',
    applications: ['Lightweight EV Sensor Housings', 'Manifold Connectors', 'Suspension Valve Caps'],
    description: 'Structural magnesium-silicon aluminum with exceptional strength-to-weight ratio, optimal thermal dissipation, and corrosion immunity.'
  },
  {
    id: 'bronze-sae660',
    name: 'Bearing Phosphor Bronze',
    grade: 'SAE 660 / CuSn7Zn4Pb7',
    category: 'Copper Alloy',
    colorHex: '#d97706',
    roughness: 0.3,
    metalness: 0.85,
    density: 8.9,
    tensileStrength: '240 - 320 MPa',
    hardness: '70 - 85 HB',
    applications: ['Transmission Shift Bushings', 'Steering Knuckle Sleeves', 'Hydraulic Guide Rings'],
    description: 'Low-friction bearing bronze with embedded self-lubricating lead dispersion, resisting micro-welding in unlubricated starts.'
  },
  {
    id: 'nitride-black',
    name: 'Gas Nitrided Black QPQ',
    grade: 'EN19 / 42CrMo4 Nitrided',
    category: 'Coating',
    colorHex: '#1e293b',
    roughness: 0.18,
    metalness: 0.75,
    density: 7.85,
    tensileStrength: '950 - 1150 MPa',
    hardness: '650 - 750 HV0.5',
    applications: ['Damper Piston Rods', 'High-Speed Camshaft Pins', 'Steering Sector Shafts'],
    description: 'Thermo-chemical ferritic nitrocarburizing providing deep black micro-hardness, corrosion resistance exceeding 240hr salt spray, and ultra-low friction coefficient.'
  },
  {
    id: 'titanium-gr5',
    name: 'Titanium Grade 5 (Ti-6Al-4V)',
    grade: 'Ti-6Al-4V / ASTM B348',
    category: 'Superalloy',
    colorHex: '#94a3b8',
    roughness: 0.25,
    metalness: 0.9,
    density: 4.43,
    tensileStrength: '950 - 1100 MPa',
    hardness: '36 HRC',
    applications: ['Motorsport Valvetrain Components', 'Turbocharger Wastegate Spindles', 'High-Performance EV Hubs'],
    description: 'Alpha-beta titanium alloy combining extraordinary specific strength, endurance up to 400°C, and fatigue toughness.'
  }
];

export const AUTOMOTIVE_PARTS: AutomotivePart[] = [
  {
    id: 'gear-blank',
    title: 'Drive Gear Blank & Helical Pinion',
    category: 'Transmission',
    partNumber: 'DE-GB-7429',
    primaryMaterial: 'steel-20mncr5',
    tolerances: '±0.005 mm (5 microns)',
    surfaceFinish: 'Ra 0.4 µm (Ground bore)',
    cycleTimeAvg: '85 seconds',
    primaryMachining: ['CNC 2-Axis Precision Turning', 'Internal Spline Broaching', 'Hobbing Relieving', 'Cylindrical ID/OD Grinding'],
    clientSector: 'Manual & Dual-Clutch Transmissions (Supplied to Global Tier-1 Automotive Systems)',
    description: 'High-torque transmission drive gear blank machined from forged alloy billets. Features pre-hobbed concentric tooth blanks, induction-ready tooth profiles, and mirror-ground bearing bore.',
    dimensions: {
      outerDiameter: 'Ø 118.50 mm',
      length: '46.20 mm',
      boreDiameter: 'Ø 35.000 (+0.008/-0.000) mm',
      weight: '1.42 kg'
    },
    features: [
      'Induction case hardening up to 60 HRC',
      'True radial runout within 0.004 mm',
      'Splined hub drive keyway interface',
      'Balanced for up to 8,500 RPM operation'
    ],
    recommendedMaterials: ['steel-20mncr5', 'nitride-black', 'titanium-gr5']
  },
  {
    id: 'hub-sleeve',
    title: 'Synchronizer Hub Sleeve & Collar',
    category: 'Drivetrain',
    partNumber: 'DE-HS-5120',
    primaryMaterial: 'steel-20mncr5',
    tolerances: '±0.008 mm',
    surfaceFinish: 'Ra 0.6 µm',
    cycleTimeAvg: '68 seconds',
    primaryMachining: ['Multi-Tasking CNC Turning', 'VMC Precision Slotting', 'Case Carburizing', 'Precision Honing'],
    clientSector: 'Commercial & Passenger Vehicle Gearboxes (Supplied to Global Drivetrain Tier-1s)',
    description: 'Precision synchronizer sliding sleeve with internal helical splines and external shift fork selector groove. Flawless engagement chamfers prevent gear clashes during shift synchronization.',
    dimensions: {
      outerDiameter: 'Ø 84.00 mm',
      length: '28.50 mm',
      boreDiameter: 'Ø 62.00 mm internal spline',
      weight: '0.68 kg'
    },
    features: [
      'Shift fork detent groove with micro-finish',
      'Internal involute spline teeth profile',
      'Zero tooth tip burrs after deburring brush cycle',
      '100% CMM pitch & profile verified'
    ],
    recommendedMaterials: ['steel-20mncr5', 'nitride-black']
  },
  {
    id: 'speedo-adapter',
    title: 'Speedo Body Adapter & Sensor Spindle',
    category: 'Sensors & Hydraulics',
    partNumber: 'DE-SA-3304',
    primaryMaterial: 'stainless-316l',
    tolerances: '±0.005 mm (Thread class 6g)',
    surfaceFinish: 'Ra 0.3 µm',
    cycleTimeAvg: '52 seconds',
    primaryMachining: ['Swiss CNC Sliding Head Lathe', 'Thread Whirling M22x1.5', 'Cross-Hole Micro-Drilling', 'Passivation'],
    clientSector: 'Speedometer Drives & Electronic Hall-Effect Sensors (Tier-1 Automotive Instrument Systems)',
    description: 'Corrosion-proof stainless adapter body connecting mechanical gear drives or magnetic impulse wheels into transmission casing. Features rolled metric threading and double O-ring sealing channels.',
    dimensions: {
      outerDiameter: 'Ø 28.00 mm',
      length: '64.00 mm',
      boreDiameter: 'Ø 9.50 mm sensor cavity',
      weight: '0.19 kg'
    },
    features: [
      'Hermetic sealing with dual viton O-ring grooves',
      'Class 6g single-point CNC rolled threads',
      'Micro cross-drilled lubrication gallery (Ø1.2mm)',
      'High corrosion resistance in brake fluid/oil spray'
    ],
    recommendedMaterials: ['stainless-316l', 'aluminum-6061', 'bronze-sae660']
  },
  {
    id: 'shift-rail',
    title: 'Precision Transmission Shift Rail',
    category: 'Transmission',
    partNumber: 'DE-SR-9118',
    primaryMaterial: 'nitride-black',
    tolerances: '±0.004 mm (Straightness < 0.01 mm)',
    surfaceFinish: 'Ra 0.2 µm (Centreless ground)',
    cycleTimeAvg: '94 seconds',
    primaryMachining: ['Bar-Feed CNC Turning', '4-Axis VMC End Milling', 'Induction Hardening', 'Centreless Superfinishing'],
    clientSector: 'Heavy Commercial Transmissions & Agricultural Tractors',
    description: 'Induction hardened and QPQ nitrided selector rail with precision CNC-milled detent notches, interlock cross-holes, and roll-pin pockets. Guarantees smooth, tactile shift gating without play.',
    dimensions: {
      outerDiameter: 'Ø 16.00 mm',
      length: '245.00 mm',
      weight: '0.38 kg'
    },
    features: [
      'Multi-position detent pockets (3-gear positions)',
      'Centerless ground OD for tight guide bush fit',
      'Nitrided surface layer > 700 HV prevents galling',
      'Straightness tolerance of 0.010 mm across 245 mm'
    ],
    recommendedMaterials: ['nitride-black', 'steel-20mncr5']
  },
  {
    id: 'damper-rod',
    title: 'Cylinder Damper Piston Rod & Valve Cap',
    category: 'Steering & Suspension',
    partNumber: 'DE-DR-4102',
    primaryMaterial: 'nitride-black',
    tolerances: '±0.003 mm',
    surfaceFinish: 'Ra 0.08 µm (Micro-crack Chrome/QPQ)',
    cycleTimeAvg: '76 seconds',
    primaryMachining: ['High-Speed CNC Lathe', 'Friction Welding Preparation', 'Superfinishing Tape Polish', 'Hard Chrome/QPQ'],
    clientSector: 'Shock Absorber & Strut Manufacturers (Supplied to Suspension Tier-1s)',
    description: 'Hydraulic mono-tube damper rod subjected to millions of cyclic oscillations. Finished to a sub-micron Ra 0.08 mirror polish to preserve nitrogen gas and hydraulic fluid seals over 100,000+ km.',
    dimensions: {
      outerDiameter: 'Ø 22.00 mm',
      length: '185.00 mm',
      boreDiameter: 'Ø 8.00 mm internal valve stem',
      weight: '0.54 kg'
    },
    features: [
      'Superfinished seal journal (Ra 0.08 µm max)',
      'High yield buckling resistance > 1200 MPa',
      'Wrench flats milled on CNC VMC indexer',
      '500-hour ASTM B117 salt-spray rating'
    ],
    recommendedMaterials: ['nitride-black', 'steel-20mncr5', 'titanium-gr5']
  },
  {
    id: 'flange-pin',
    title: 'Steering Flange Pin & Knuckle Spindle',
    category: 'Steering & Suspension',
    partNumber: 'DE-FP-8840',
    primaryMaterial: 'aluminum-6061',
    tolerances: '±0.006 mm (Taper 1:8 precision ground)',
    surfaceFinish: 'Ra 0.4 µm',
    cycleTimeAvg: '60 seconds',
    primaryMachining: ['Twin-Spindle CNC Turning', 'PCD Taper Turning', 'VMC 4-Hole Bolt Circle Pitch Drill', 'Anodizing'],
    clientSector: 'Steering Systems & Electric Vehicle Subframes (Supplied to Automotive Tier-1 & EV Systems)',
    description: 'Precision tapered steering linkage pin combining high shear strength with tight concentricity. Designed for ball-joint press fits in high-demand suspension knuckles.',
    dimensions: {
      outerDiameter: 'Ø 58.00 mm flange',
      length: '92.00 mm',
      boreDiameter: 'Ø 18.00 mm taper',
      weight: '0.41 kg'
    },
    features: [
      'Precision DIN 748 Morse/automotive taper matching',
      'Multi-bolt flange PCD with pitch accuracy < 0.01mm',
      'Stress-relieving undercut transition radius',
      'Magnetic particle crack inspected (MPI 100%)'
    ],
    recommendedMaterials: ['aluminum-6061', 'steel-20mncr5', 'bronze-sae660']
  },
  {
    id: 'gear-crankshaft',
    title: 'Gear Crank Shafts',
    category: 'Engine & Powertrain',
    partNumber: 'DE-GCS-1082',
    primaryMaterial: 'steel-20mncr5',
    tolerances: '±0.005 mm (Concentricity < 0.006 mm)',
    surfaceFinish: 'Ra 0.25 µm (Superfinished journals)',
    cycleTimeAvg: '110 seconds',
    primaryMachining: ['CNC Multi-Axis Turning', 'Induction Journal Hardening', 'Spline Milling', 'Precision Cylindrical Grinding'],
    clientSector: 'Internal Combustion Engines, Auxiliary Drives & Compressors',
    description: 'Precision forged steel gear crank shaft with micro-finished bearing journals, dynamic balancing counterweight relief, and integrated helical drive gear teeth.',
    dimensions: {
      outerDiameter: 'Ø 42.00 mm',
      length: '210.00 mm',
      boreDiameter: 'Ø 14.00 mm oil gallery',
      weight: '1.85 kg'
    },
    features: [
      'Induction hardened crankpin and main journal bearings',
      'High torsional rigidity against high cyclic fatigue',
      'Cross-drilled micro-lubrication oil passages',
      '100% magnetic particle crack testing certified'
    ],
    recommendedMaterials: ['steel-20mncr5', 'nitride-black']
  },
  {
    id: 'gear-drive',
    title: 'Gear Drives',
    category: 'Transmission',
    partNumber: 'DE-GD-6204',
    primaryMaterial: 'steel-20mncr5',
    tolerances: '±0.006 mm',
    surfaceFinish: 'Ra 0.4 µm',
    cycleTimeAvg: '72 seconds',
    primaryMachining: ['High-Speed CNC Turning', 'Gear Hobbing', 'Deburring & Chamfering', 'Carburizing & Quenching'],
    clientSector: 'Commercial Vehicle Drivelines, Reducers & PTO Drives',
    description: 'Precision-machined automotive drive gear with involute tooth profile designed for smooth tooth contact, minimal backlash, and high torque transmission.',
    dimensions: {
      outerDiameter: 'Ø 96.00 mm',
      length: '38.00 mm',
      boreDiameter: 'Ø 28.00 mm keyed bore',
      weight: '1.15 kg'
    },
    features: [
      'Ground tooth root radius preventing stress concentrations',
      'Case-hardened 58-62 HRC wear resistance',
      'Low transmission noise level < 68 dB',
      'Concentricity verified on 3D CMM'
    ],
    recommendedMaterials: ['steel-20mncr5', 'nitride-black']
  },
  {
    id: 'damper-piston',
    title: 'Damper Assembly Pistons',
    category: 'Steering & Suspension',
    partNumber: 'DE-DP-2041',
    primaryMaterial: 'aluminum-6061',
    tolerances: '±0.004 mm',
    surfaceFinish: 'Ra 0.2 µm',
    cycleTimeAvg: '48 seconds',
    primaryMachining: ['High-Precision CNC Turning', 'Multi-Orifice Micro-Drilling', 'PCD Facing', 'Hard Anodizing'],
    clientSector: 'Automotive Shock Absorbers & Hydraulic Dampers',
    description: 'Precision turned automotive damper piston with calibrated fluid orifices, valve shim seat lands, and Teflon guide-band seal retention groove.',
    dimensions: {
      outerDiameter: 'Ø 36.00 mm',
      length: '18.00 mm',
      boreDiameter: 'Ø 10.00 mm rod mounting bore',
      weight: '0.08 kg'
    },
    features: [
      'Precision orifice metering ports for hydraulic damping curves',
      'Flat valve seat surface within 0.003 mm',
      'Hard anodized wear surface for extended valve life',
      'Sub-micron seal seating finish'
    ],
    recommendedMaterials: ['aluminum-6061', 'bronze-sae660', 'stainless-316l']
  },
  {
    id: 'cylinder-damper',
    title: 'Cylinder Damper Assemblies',
    category: 'Steering & Suspension',
    partNumber: 'DE-CD-5509',
    primaryMaterial: 'nitride-black',
    tolerances: '±0.005 mm',
    surfaceFinish: 'Ra 0.1 µm (Mirror ground)',
    cycleTimeAvg: '140 seconds',
    primaryMachining: ['CNC Lathe Turning', 'VMC Precision End Profiling', 'QPQ Liquid Nitriding', 'Sub-Assembly & Torque Testing'],
    clientSector: 'Heavy Commercial, Cabin & Suspension Damper Systems',
    description: 'Complete machined damper cylinder body and rod sub-assembly featuring honed pressure tube, sealed rod guide, and end mount bracket.',
    dimensions: {
      outerDiameter: 'Ø 50.00 mm body / Ø 20.00 mm rod',
      length: '260.00 mm',
      weight: '1.92 kg'
    },
    features: [
      'Deep liquid nitrocarburized corrosion protection',
      'High-pressure gas chamber integrity tested to 40 bar',
      'Integrated elastomer bump-stop collar',
      'Tested for zero leakage over 2 million cycles'
    ],
    recommendedMaterials: ['nitride-black', 'steel-20mncr5']
  },
  {
    id: 'cnc-turn-part',
    title: 'CNC Turn Parts',
    category: 'Sensors & Hydraulics',
    partNumber: 'DE-TP-9031',
    primaryMaterial: 'stainless-316l',
    tolerances: '±0.005 mm',
    surfaceFinish: 'Ra 0.4 µm',
    cycleTimeAvg: '42 seconds',
    primaryMachining: ['Swiss CNC Precision Turning', 'Single-Point Threading', 'Undercutting', 'Vibratory Finishing'],
    clientSector: 'Automotive Fluid Connectors, Bushings & Sensor Bodies',
    description: 'High-volume precision CNC turned components engineered from stainless, alloy steel, or brass with tight concentricities and flawless thread engagement.',
    dimensions: {
      outerDiameter: 'Ø 32.00 mm',
      length: '54.00 mm',
      boreDiameter: 'Ø 12.00 mm through-bore',
      weight: '0.22 kg'
    },
    features: [
      'High repeatability across 50,000+ unit batches',
      'Single-setup turning and threading eliminates eccentricities',
      'Micro-deburred fluid cross-ports',
      'Passivated for lifetime corrosion resistance'
    ],
    recommendedMaterials: ['stainless-316l', 'steel-20mncr5', 'aluminum-6061', 'bronze-sae660']
  },
  {
    id: 'cnc-component',
    title: 'CNC Components',
    category: 'Engine & Powertrain',
    partNumber: 'DE-CC-4015',
    primaryMaterial: 'steel-20mncr5',
    tolerances: '±0.005 mm',
    surfaceFinish: 'Ra 0.35 µm',
    cycleTimeAvg: '65 seconds',
    primaryMachining: ['Multi-Axis CNC Machining', 'Deep Hole Gun Drilling', 'Keyway Broaching', 'Surface Finishing'],
    clientSector: 'General Automotive, Commercial Vehicles & Industrial Engineering',
    description: 'Custom-engineered precision CNC components manufactured to exact engineering drawings, featuring complex geometries, stepped diameters, and internal bores.',
    dimensions: {
      outerDiameter: 'Ø 64.00 mm',
      length: '88.00 mm',
      boreDiameter: 'Ø 22.00 mm stepped bore',
      weight: '0.95 kg'
    },
    features: [
      'Custom tooling fixtures for rapid batch changeovers',
      'Multi-diameter concentricity held within 0.005 mm',
      'Full material traceability with Heat-Code laser marking',
      '100% dimensional inspection reports supplied'
    ],
    recommendedMaterials: ['steel-20mncr5', 'aluminum-6061', 'stainless-316l', 'titanium-gr5']
  },
  {
    id: 'flange',
    title: 'Flanges',
    category: 'Steering & Suspension',
    partNumber: 'DE-FL-7023',
    primaryMaterial: 'steel-20mncr5',
    tolerances: '±0.008 mm (PCD ±0.01 mm)',
    surfaceFinish: 'Ra 0.6 µm',
    cycleTimeAvg: '75 seconds',
    primaryMachining: ['Heavy-Duty CNC Facing & Turning', 'VMC Precision PCD Hole Drilling', 'Counterboring', 'Protective Coating'],
    clientSector: 'Automotive Exhaust, Driveshafts & Suspension Knuckles',
    description: 'Heavy-duty automotive mounting flanges machined with precision bolt circles (PCD), pilot hub spigots, and seal face grooves.',
    dimensions: {
      outerDiameter: 'Ø 125.00 mm',
      length: '32.00 mm',
      boreDiameter: 'Ø 45.00 mm pilot register',
      weight: '1.60 kg'
    },
    features: [
      'Precision machined bolt circle PCD with true position < 0.02 mm',
      'Flat gasket sealing face within 0.015 mm total indicator reading',
      'High resistance to engine vibration and thermal cycling',
      'Chamfered mounting bolt holes for rapid assembly'
    ],
    recommendedMaterials: ['steel-20mncr5', 'aluminum-6061', 'stainless-316l']
  }
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'cnc-turning',
    code: '01',
    badge: 'High Precision',
    title: 'CNC Turning & Multi-Axis Chucking',
    description: 'Equipped with heavy-duty slant-bed CNC turning centers (Ace Micromatic and Doosan Lynx), our turning cells produce transmission gears, shafts, pins, and adapters with mirror finishes and strict radial runouts.',
    specs: ['Capacity: Up to Ø350 mm × 550 mm', 'Tolerance: ±0.003 mm repeatability', 'Spindles: Up to 6,000 RPM high torque']
  },
  {
    id: 'vmc-machining',
    code: '02',
    badge: '4-Axis Capability',
    title: 'VMC Prismatic Machining',
    description: 'Our CNC VMC infrastructure excels at intricate contouring, precision pocket milling, cross-hole drilling, detent notch profiling, and bolt pitch patterns in forged, cast, and bar-stock alloys.',
    specs: ['Table: 900 × 450 mm with 4th-Axis Rotary Table', '10,000 RPM BT40 Direct-Drive Spindle', 'Positioning accuracy within ±0.004 mm']
  },
  {
    id: 'automotive-production',
    code: '03',
    badge: 'Serial Manufacturing',
    title: 'Automotive Component Serial Production',
    description: 'Manufacturing synchronizer sleeves, shift rails, speedo bodies, damper pistons, and gear blanks conforming to rigorous Tier-1 automotive engineering standards.',
    specs: ['Batch Volumes: 1,000 to 50,000+ units/month', 'Defect PPM target: < 25 PPM standard', 'PPAP Level 3 full documentation packages']
  },
  {
    id: 'custom-jobwork',
    code: '04',
    badge: 'Rapid Prototyping',
    title: 'Custom CNC Job Work & Tooling',
    description: 'From prototype sampling to scheduled batch job work, our experienced toolmakers and CNC programmers optimize cutter paths for cost-effective manufacturing without compromising tolerances.',
    specs: ['Lead times: 2-3 weeks for bespoke job work', 'CAD Formats: STEP, IGES, DXF, DWG, PDF', 'Dedicated quick-change tooling fixtures']
  },
  {
    id: 'precision-engineering',
    code: '05',
    badge: 'Sub-Micron Control',
    title: 'Precision GD&T Engineering',
    description: 'Integrating CAD/CAM software, in-process gauging, and temperature-stabilized metrology to ensure consistent compliance across dimensional true position, roundness, and concentricity.',
    specs: ['Tolerances: Down to ±0.003 mm precision', 'Surface Finish: Ra 0.08 µm to 0.4 µm ground', 'Statistical Process Control Cpk > 1.67']
  },
  {
    id: 'turnkey-components',
    code: '06',
    badge: 'Turnkey Supply',
    title: 'Component Lifecycle & Assembly',
    description: 'Complete turnkey component supply chain covering roughing, finishing, case hardening, QPQ liquid nitriding, grinding, ultrasonic cleaning, and protective packaging ready for OEM assembly lines.',
    specs: ['Raw stock: Forged billets, bar stock & extrusions', 'In-line QPQ nitriding, carburizing & induction', 'Ultrasonic degreasing & anti-corrosion VCI pack']
  }
];

export const CAPABILITIES_DATA = CAPABILITIES;

export const PROCESS_STAGES: ProcessStageItem[] = [
  {
    step: '01',
    title: 'RAW MATERIAL',
    subtitle: 'Alloy Billets & Forged Blanks',
    machine: 'Raw Material Testing Lab',
    description: 'Certified mill test raw materials (20MnCr5, EN353, AISI 316L, 6061-T6) inspected with optical spectrometer and ultrasonic flaw detection.',
    specs: 'MTC 3.1 Certified • 100% Heat-Code Serialization',
    details: ['Spectrometer chemical verification', 'Ultrasonic subsurface crack inspection', 'Bar stock straightness & runout check']
  },
  {
    step: '02',
    title: 'MACHINING',
    subtitle: 'CNC Turning & Facing',
    machine: 'Ace Micromatic Super Jobber Cells',
    description: 'High-speed CNC roughing and semi-finishing on rigid slant-bed lathes, establishing concentric reference diameters and face datums.',
    specs: 'Feed Rate Optimization • High-Pressure Coolant',
    details: ['Slant-bed vibration dampening turning', 'Carbide insert multi-pass roughing', 'First-piece digital micrometer approval']
  },
  {
    step: '03',
    title: 'PRECISION PROCESSING',
    subtitle: 'VMC Milling, Splines & Keyways',
    machine: 'AMS 4-Axis Vertical Machining Centers',
    description: 'Multi-axis machining centers execute complex prismatic geometry, helical gear teeth, internal splines, detents, and precision PCD bolt circles.',
    specs: '4th-Axis Rotary Indexing • Carbide & PCD Tooling',
    details: ['Helical spline milling with 4th-axis indexer', 'Detent pocket contouring & deburring', 'Class 6g single-point thread whirling']
  },
  {
    step: '04',
    title: 'INSPECTION',
    subtitle: 'In-Process Dimensional Profiling',
    machine: 'Shop Floor Inspection Stations',
    description: 'First-piece approval and periodic shop-floor verification using digital micrometers, air gauges, bore gauges, and Mitutoyo surface profilometers.',
    specs: 'Statistical Process Control • Cpk > 1.67 Target',
    details: ['Bore air-gauging with sub-micron resolution', 'Mitutoyo SJ-410 surface roughness checks', 'Hourly SPC chart recording on shop floor']
  },
  {
    step: '05',
    title: 'QUALITY CONTROL',
    subtitle: '3D CMM & Metrology Lab',
    machine: 'Mitutoyo Crysta-Apex CNC CMM Lab',
    description: 'Climate-controlled metrology lab (20°C ± 1°C) utilizing CNC Coordinate Measuring Machine for complete 3D GD&T validation against CAD models.',
    specs: 'Sub-Micron CMM Resolution • Full Inspection Reports',
    details: ['Full 3D CAD-to-part GD&T profile scan', 'Concentricity, runout & cylindricity check', 'Automated PPAP dimensional inspection report']
  },
  {
    step: '06',
    title: 'FINAL COMPONENT',
    subtitle: 'Finished Automotive Component',
    machine: 'Ultrasonic Cleaning & Packing Line',
    description: 'Ultrasonic degreasing, rust-preventive treatment, protective packaging, and dispatch to automotive assembly lines with zero defects.',
    specs: 'PPM < 25 Standards • JIT Daily Deliveries',
    details: ['Multi-stage ultrasonic wash & solvent degrease', 'De-watering rust preventive dipping (VCI)', 'Barcoded batch labeling with serial numbers']
  }
];

export const WHY_DESAI_PILLARS: WhyDesaiPillar[] = [
  {
    id: 'pillar-1',
    title: 'PRECISION',
    tagline: 'Micron-Level Tolerances',
    description: 'Engineering automotive components to tolerances within ±0.003 mm and surface finishes down to Ra 0.08 µm, verified by Mitutoyo CNC 3D CMM metrology.',
    icon: 'Crosshair',
    metric: '±0.003 mm',
    metricLabel: 'Capability Limit'
  },
  {
    id: 'pillar-2',
    title: 'CONSISTENCY',
    tagline: 'Repeatable Production Runs',
    description: 'Rigorous statistical process control (Cpk > 1.67) and temperature-controlled machining guarantees every single part across 50,000+ unit batches matches the approved sample.',
    icon: 'Repeat',
    metric: 'Cpk > 1.67',
    metricLabel: 'Process Capability'
  },
  {
    id: 'pillar-3',
    title: 'ENGINEERING',
    tagline: 'Technical Shop Floor Expertise',
    description: 'Decades of tooling and machining engineering in Pune automotive hub, providing Design for Manufacturability (DFM) drawing reviews and cycle-time optimization.',
    icon: 'Cog',
    metric: 'Bhosari, Pune',
    metricLabel: 'Automotive Hub'
  },
  {
    id: 'pillar-4',
    title: 'RELIABILITY',
    tagline: 'Dependable B2B Partnerships',
    description: 'Trusted supplier to leading Tier-1 and Tier-2 automotive manufacturers with over 15 years of continuous preferred-supplier relationships and zero-defect records.',
    icon: 'Shield',
    metric: '100% On-Time',
    metricLabel: 'Supply Delivery'
  }
];

export const AUTOMOTIVE_APPLICATIONS: AutomotiveApplication[] = [
  {
    id: 'powertrain',
    system: 'Powertrain & Engine Systems',
    title: 'POWERTRAIN',
    description: 'Gear crank shafts, sensor ports, and oil pump drive gears engineered to endure high cyclic combustion pressures and thermal stresses.',
    requirements: 'High torsional shear strength, case carburizing 58-62 HRC, tight pilot concentricity within 0.005 mm.',
    parts: ['Gear Crank Shafts', 'CNC Components', 'Lubrication Ports'],
    components: ['Gear Crank Shafts', 'CNC Components', 'Lubrication Ports']
  },
  {
    id: 'transmission',
    system: 'Transmission & Gearbox Systems',
    title: 'TRANSMISSION',
    description: 'Drive gear blanks, synchronizer hub sleeves, shift rails, and gear drives ensuring smooth torque transfer, zero tooth play, and crisp gear engagement.',
    requirements: 'Dynamic torsional fatigue resistance, case-hardened contact surfaces, and concentricity within 0.005 mm.',
    parts: ['Drive Gear Blanks', 'Synchronizer Hub Sleeves', 'Shift Rails', 'Gear Drives'],
    components: ['Drive Gear Blanks', 'Synchronizer Hub Sleeves', 'Shift Rails', 'Gear Drives']
  },
  {
    id: 'chassis',
    system: 'Chassis & Suspension Systems',
    title: 'CHASSIS & SUSPENSION',
    description: 'Hydraulic damper piston rods, cylinder damper assemblies, and steering flange pins subjected to high dynamic fatigue and harsh road vibrations.',
    requirements: 'Mirror surface finish Ra 0.08 µm, high yield buckling strength, and hermetic hydraulic sealing tolerance.',
    parts: ['Damper Assembly Pistons', 'Cylinder Damper Assemblies', 'Steering Flange Pins', 'Flanges'],
    components: ['Damper Assembly Pistons', 'Cylinder Damper Assemblies', 'Steering Flange Pins', 'Flanges']
  },
  {
    id: 'driveline',
    system: 'Driveline & Differential Systems',
    title: 'DRIVELINE',
    description: 'Splined drive couplers, flange connectors, and universal joint hubs transferring engine torque from gearbox to vehicle axles.',
    requirements: 'Involute spline pitch accuracy, true runout < 0.008 mm, balanced dynamic rotation at 6,000 RPM.',
    parts: ['Gear Drives', 'Drive Gear Blanks', 'Mounting Flanges'],
    components: ['Gear Drives', 'Drive Gear Blanks', 'Mounting Flanges']
  },
  {
    id: 'sensors',
    system: 'Sensors & Hydraulic Actuators',
    title: 'AUTOMOTIVE COMPONENTS',
    description: 'Speedometer sensor body adapters, hydraulic valve sleeves, and precision turned parts with hermetic viton O-ring channels and Class 6g threads.',
    requirements: 'Porous-free bar stock, hermetic O-ring groove geometry, micro-machined cross galleries.',
    parts: ['Speedo Body Adapters', 'CNC Turn Parts', 'Sensor Spindles'],
    components: ['Speedo Body Adapters', 'CNC Turn Parts', 'Sensor Spindles']
  },
  {
    id: 'industrial',
    system: 'Custom Industrial Engineering',
    title: 'INDUSTRIAL ENGINEERING',
    description: 'Custom CNC job work, heavy-duty turned components, and precision mechanical parts for agricultural equipment, commercial vehicles, and pumps.',
    requirements: 'Rapid batch changeovers, versatile alloy compatibility (alloy steels, stainless, bronzes), MTC 3.1 certification.',
    parts: ['Custom CNC Job Work', 'CNC Components', 'Machined Flanges'],
    components: ['Custom CNC Job Work', 'CNC Components', 'Machined Flanges']
  }
];

export const MACHINE_FLEET: MachineEquipment[] = [
  {
    id: 'm1',
    name: 'Ace Micromatic Super Jobber CNC Lathe',
    type: 'CNC Lathe',
    model: 'Super Jobber 500 / Fanuc Oi-TF',
    controlSystem: 'Fanuc 0i-TF Plus 2-Axis Controller',
    capacity: 'Max Turning Ø 320 mm × Length 500 mm',
    spindleRpm: '4,500 RPM (11 kW high-torque spindle)',
    accuracy: 'Positioning ±0.003 mm | Repeatability ±0.002 mm',
    count: 5,
    imageAlt: 'High-precision CNC turning lathe with Fanuc CNC panel',
    keyCapability: 'Dedicated for high-volume automotive turned parts, shift rails, and gear blanks.'
  },
  {
    id: 'm2',
    name: 'Doosan Lynx 2100 Heavy-Duty Turning Center',
    type: 'CNC Lathe',
    model: 'Lynx 2100LB High Precision',
    controlSystem: 'Doosan Fanuc i-Series',
    capacity: 'Max Turning Ø 350 mm × Length 550 mm',
    spindleRpm: '6,000 RPM high-speed dynamic spindle',
    accuracy: 'Linear optical glass scales ±0.0025 mm',
    count: 3,
    imageAlt: 'Doosan Lynx high performance turning center',
    keyCapability: 'Rigid cast-iron slant bed absorbing harmonic vibration for Ra 0.2 micron finishes.'
  },
  {
    id: 'm3',
    name: 'Vertical Machining Center (VMC) 4-Axis',
    type: 'Vertical Machining Center (VMC)',
    model: 'AMS MCV-450 with 4th Axis Rotary Table',
    controlSystem: 'Siemens 828D / Fanuc CNC',
    capacity: 'Table 900 × 450 mm | X/Y/Z 650/450/500 mm',
    spindleRpm: '10,000 RPM BT40 Direct-Drive Spindle',
    accuracy: 'Positioning ±0.004 mm | Indexing ±5 arc sec',
    count: 2,
    imageAlt: '4-Axis Vertical Machining Center with Renishaw probe',
    keyCapability: 'Complex automotive prismatic machining, shift rail cross pockets, and flange drilling.'
  },
  {
    id: 'm4',
    name: 'Carl Zeiss / Mitutoyo 3D Coordinate Measuring Machine (CMM)',
    type: 'Inspection & Metrology',
    model: 'Mitutoyo Crysta-Apex CNC CMM',
    controlSystem: 'MCOSMOS Metrology Software Suite',
    capacity: 'Measuring Volume 700 × 1000 × 600 mm',
    spindleRpm: 'Renishaw PH10M Motorized Probe Head',
    accuracy: 'E0,MPE = 1.7 + 3L/1000 µm (Sub-micron precision)',
    count: 1,
    imageAlt: 'Mitutoyo 3D Coordinate Measuring Machine probing automotive gear',
    keyCapability: '100% CAD-to-part GD&T verification, SPC Cpk analysis, and automated PPAP reports.'
  },
  {
    id: 'm5',
    name: 'Mitutoyo Surftest & Roundtest Station',
    type: 'Inspection & Metrology',
    model: 'Surftest SJ-410 & Roundtest RA-120',
    controlSystem: 'Mitutoyo Dedicated Data Processor',
    capacity: 'Surface roughness Ra, Rz, Rq down to 0.01 µm',
    spindleRpm: 'Air bearing rotary table for 0.02 µm runout',
    accuracy: 'Resolution 0.0001 mm | Stylus 2 µm diamond',
    count: 2,
    imageAlt: 'Surface roughness tester analyzing ground surface finish',
    keyCapability: 'Automotive damper rod and seal surface verification (Ra 0.08 µm certified).'
  }
];

export const CLIENT_PARTNERS = [
  {
    name: 'Global Tier-1 Powertrain & Vision Leader',
    tier: 'Tier-1 Global Supplier',
    category: 'Gearshift Systems, Speedo Adapters & Vision Tech',
    relationship: '15+ Years Preferred Supplier',
    badge: 'Zero-Defect Excellence Award'
  },
  {
    name: 'Global Drivetrain Systems Major',
    tier: 'Tier-1 Drivetrain Systems',
    category: 'Transmission Hub Sleeves, Transfer Case Parts',
    relationship: 'Strategic Machining Partner',
    badge: '100% On-Time Delivery'
  },
  {
    name: 'Premier Automotive Suspension Systems',
    tier: 'Tier-1 Suspension Systems',
    category: 'Shock Absorber Shafts & Damper Assemblies',
    relationship: 'Precision Ground Rods Supplier',
    badge: 'IATF Process Compliant'
  },
  {
    name: 'Precision Automotive Systems OEM',
    tier: 'Precision Auto Systems',
    category: 'Transmission Sync Gears & Steering Pins',
    relationship: 'Volume Production Partner',
    badge: 'PPM < 25 Champion'
  }
];

export const QUALITY_STANDARDS = [
  {
    title: 'ISO 9001:2015 Certified',
    code: 'Cert No. DEW-QMS-2024',
    description: 'Certified Quality Management System covering CNC turning, VMC machining, and assembly of automotive precision components.'
  },
  {
    title: 'IATF 16949 Compliant Processes',
    code: 'Automotive Standard',
    description: 'Rigorous APQP, FMEA, MSA, SPC (Cpk > 1.67), and PPAP Level 1-5 documentation readiness for global automotive OEMs.'
  },
  {
    title: 'Sub-5-Micron Tolerance Control',
    code: '±0.005 mm Capability',
    description: 'Temperature-controlled inspection room maintaining strict 20°C ± 1°C for micrometer and CMM measuring consistency.'
  },
  {
    title: 'Traceability & Zero PPM Mindset',
    code: 'Heat-Code Serialization',
    description: 'Full raw-material mill test certificate (MTC) tracking from forged bar to finished automotive packaging.'
  }
];

export const QUALITATIVE_STATS: QualitativeStat[] = [
  {
    metric: '±0.003 mm',
    title: 'Tolerance Capability',
    description: 'Continuous CNC machining precision verified by 3D CMM.'
  },
  {
    metric: '< 25 PPM',
    title: 'Defect Rate Standard',
    description: 'Automotive tier-1 quality rating across volume serial batches.'
  },
  {
    metric: 'Cpk > 1.67',
    title: 'Process Capability',
    description: 'Statistical process control on all critical automotive dimensions.'
  },
  {
    metric: '20+ Years',
    title: 'Engineering Legacy',
    description: 'Trusted automotive precision supplier in Bhosari MIDC, Pune.'
  }
];

export const QUALITY_PILLARS: QualityPillar[] = [
  {
    id: 1,
    title: 'Incoming Material Validation',
    description: 'Every forged billet and alloy bar is logged with MTC 3.1 certificates, spectrometer chemical tests, and ultrasonic flaw audits.',
    standard: 'ISO 9001:2015 Clause 8.4'
  },
  {
    id: 2,
    title: 'First-Piece & In-Process SPC',
    description: 'Digital air gauges and micrometers monitor critical dimensions hourly with automated Cpk > 1.67 statistical control limits.',
    standard: 'Statistical Process Control'
  },
  {
    id: 3,
    title: 'Climate-Controlled 3D CMM Metrology',
    description: 'A 20°C ± 1°C cleanroom houses our Mitutoyo CNC Coordinate Measuring Machine for sub-micron GD&T CAD-comparison reports.',
    standard: 'Mitutoyo MCOSMOS Metrology'
  },
  {
    id: 4,
    title: 'Surface Integrity & Profilometry',
    description: 'Contact stylus profilometers verify Ra, Rz, and Rq roughness down to 0.08 µm on hydraulic sealing and bearing journals.',
    standard: 'Mitutoyo Surftest SJ-410'
  },
  {
    id: 5,
    title: 'PPAP Level 3 Documentation',
    description: 'Complete Production Part Approval Process including Process Flow Diagrams, PFMEA, Control Plans, and Gauge R&R studies.',
    standard: 'AIAG PPAP 4th Edition'
  },
  {
    id: 6,
    title: 'Heat-Code Traceability & Anti-Rust VCI',
    description: 'Laser serialization links every machined part to raw forging batches; sealed with de-watering VCI rust preventive packaging.',
    standard: '100% Lot Traceability'
  }
];

export const QUALITY_EQUIPMENT: QualityEquipment[] = [
  {
    name: 'Mitutoyo CNC 3D CMM',
    accuracy: '1.7 + 3L/1000 µm',
    range: '700 × 1000 × 600 mm',
    usage: 'CAD-to-part GD&T and concentricity validation'
  },
  {
    name: 'Mitutoyo Surface Tester (SJ-410)',
    accuracy: 'Ra 0.01 µm',
    range: '25 mm tracing length',
    usage: 'Damper rod & bearing seat micro-finish inspection'
  },
  {
    name: 'Air Gauging & Bore Micrometers',
    accuracy: '±0.001 mm',
    range: 'Ø 6.00 to 150.00 mm',
    usage: 'High-speed 100% in-process internal diameter checks'
  },
  {
    name: 'Optical Digital Profile Projector',
    accuracy: '±0.002 mm / 0.01°',
    range: '300 mm screen diameter',
    usage: 'Gear tooth profiles, chamfer angles & thread forms'
  }
];

export const SHOP_FLOOR_ITEMS: ShopFloorItem[] = [
  {
    id: 'sf-1',
    title: 'High-Rigidity CNC Turning Cells',
    category: 'CNC Turning',
    description: 'Slant-bed Ace Micromatic and Doosan Lynx turning centers configured for continuous multi-shift serial automotive turned parts.',
    specs: ['Max Turning Ø 350 mm', 'Spindles up to 6,000 RPM', 'VDI/BMT quick-change tool turrets'],
    image: 'plantHeroImage'
  },
  {
    id: 'sf-2',
    title: '4-Axis Vertical Machining Centers (VMC)',
    category: 'VMC Milling',
    description: 'High-torque AMS vertical machining centers with direct-drive 4th-axis rotary tables for prismatic automotive housings and shift rails.',
    specs: ['BT40 10,000 RPM Direct Spindle', 'X/Y/Z 650/450/500 mm travel', 'Renishaw workpiece setting probe'],
    image: 'cncCloseupImage'
  },
  {
    id: 'sf-3',
    title: 'Climate-Controlled Metrology Clean Room',
    category: 'Inspection Lab',
    description: 'Dedicated 20°C ± 1°C inspection room housing Mitutoyo CNC 3D CMM, surface profilometers, and master setting gauges.',
    specs: ['Sub-micron CMM accuracy', 'Vibration-isolated granite table', 'Mitutoyo MCOSMOS CAD software'],
    image: 'cncCloseupImage'
  },
  {
    id: 'sf-4',
    title: 'High-Speed Automatic Sawing & Billets Inward',
    category: 'Raw Stock Cell',
    description: 'Automatic CNC band saws with carbide blades cutting alloy steel billets to strict length tolerances for minimal face-turning allowance.',
    specs: ['Capacity up to Ø 250 mm billets', 'Length tolerance ±0.2 mm', 'Full Heat-Code stamping on blanks'],
    image: 'plantHeroImage'
  },
  {
    id: 'sf-5',
    title: 'Finishing, Deburring & Polishing Station',
    category: 'Surface Finishing',
    description: 'Thermal and mechanical deburring stations ensuring 100% burr-free chamfers, gear root fillets, and superfinished seal surfaces.',
    specs: ['Micro-finishing down to Ra 0.08 µm', 'High-pressure air wash', 'Microscope edge visual inspection'],
    image: 'cncCloseupImage'
  },
  {
    id: 'sf-6',
    title: 'Ultrasonic Degreasing & VCI Packaging',
    category: 'Packaging & Dispatch',
    description: 'Multi-stage ultrasonic cleaning and heated de-watering rust preventive tanks with custom corrugated dividers for zero transit damage.',
    specs: ['Zero-residue hydrocarbon wash', 'Export-grade VCI corrosion barrier', 'Barcoded lot serialization label'],
    image: 'plantHeroImage'
  }
];
