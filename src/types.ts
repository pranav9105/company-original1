export type MaterialId = 'steel-20mncr5' | 'stainless-316l' | 'aluminum-6061' | 'bronze-sae660' | 'nitride-black' | 'titanium-gr5';

export interface MaterialOption {
  id: MaterialId;
  name: string;
  grade: string;
  category: 'Alloy Steel' | 'Stainless Steel' | 'Aluminum' | 'Copper Alloy' | 'Coating' | 'Superalloy';
  colorHex: string;
  roughness: number;
  metalness: number;
  clearcoat?: number;
  density: number; // g/cm3
  tensileStrength: string; // MPa
  hardness: string;
  applications: string[];
  description: string;
}

export type ComponentId = 
  | 'gear-blank' 
  | 'hub-sleeve' 
  | 'speedo-adapter' 
  | 'shift-rail' 
  | 'damper-rod' 
  | 'flange-pin'
  | 'gear-crankshaft'
  | 'gear-drive'
  | 'damper-piston'
  | 'cylinder-damper'
  | 'cnc-turn-part'
  | 'cnc-component'
  | 'flange';

export interface AutomotivePart {
  id: ComponentId;
  title: string;
  category: 'Transmission' | 'Drivetrain' | 'Steering & Suspension' | 'Sensors & Hydraulics' | 'Engine & Powertrain';
  partNumber: string;
  primaryMaterial: MaterialId;
  tolerances: string;
  surfaceFinish: string;
  cycleTimeAvg: string;
  primaryMachining: string[];
  clientSector: string;
  description: string;
  dimensions: {
    outerDiameter: string;
    length: string;
    boreDiameter?: string;
    innerDiameter?: string;
    weight: string;
  };
  features: string[];
  recommendedMaterials: MaterialId[];
  vehicleSystem?: string;
  machiningProcess?: string;
  finish?: string;
}

export interface MachineEquipment {
  id: string;
  name: string;
  type: 'CNC Lathe' | 'Vertical Machining Center (VMC)' | 'Inspection & Metrology' | 'Finishing & Heat Treat';
  model: string;
  controlSystem: string;
  capacity: string;
  spindleRpm: string;
  accuracy: string;
  count: number;
  imageAlt: string;
  keyCapability: string;
}

export interface CapabilityItem {
  id: string;
  code: string;
  badge: string;
  title: string;
  description: string;
  specs: string[];
}

export interface QualitativeStat {
  metric: string;
  title: string;
  description: string;
}

export interface QualityPillar {
  id: number | string;
  title: string;
  description: string;
  standard: string;
}

export interface QualityEquipment {
  name: string;
  accuracy: string;
  range: string;
  usage: string;
}

export interface ShopFloorItem {
  id: string;
  title: string;
  category: string;
  description: string;
  specs: string[];
  image: string;
}

export interface ProcessStageItem {
  step: string;
  title: string;
  subtitle: string;
  machine: string;
  description: string;
  specs: string;
  details: string[];
}

export interface AutomotiveApplication {
  id: string;
  system: string;
  title: string;
  description: string;
  requirements: string;
  parts: string[];
  components: string[];
}

export interface WhyDesaiPillar {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  metric: string;
  metricLabel: string;
}

export interface RfqFormData {
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  componentType: string;
  material: MaterialId;
  quantity: string;
  toleranceRequirement: string;
  targetTimeline: string;
  surfaceTreatment: string;
  notes: string;
  fileName?: string;
}
