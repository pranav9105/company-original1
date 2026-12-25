import heroCncFacility from '../assets/images/hero_cnc_facility_1798023284690.jpg';
import cncTurningSpark from '../assets/images/cnc_turning_spark_1798023285129.jpg';
import vmcFourAxis from '../assets/images/vmc_four_axis_1798023284165.jpg';
import automotivePartsStudio from '../assets/images/automotive_parts_studio_1798023285912.jpg';
import qualityInspectionLab from '../assets/images/quality_inspection_lab_1798023286262.jpg';
import barFeederProduction from '../assets/images/bar_feeder_production_1798023286352.jpg';
import legacyPlantHero from '../assets/images/precision_manufacturing_plant_hero_1789644350602.jpg';
import legacyTurningCloseup from '../assets/images/cnc_precision_machining_closeup_1789644415878.jpg';
import legacyComponents from '../assets/images/automotive_machined_components_1789646125865.jpg';

export const MEDIA = {
  facility: heroCncFacility,
  turning: cncTurningSpark,
  vmc: vmcFourAxis,
  parts_studio: automotivePartsStudio,
  quality: qualityInspectionLab,
  bar_feeder: barFeederProduction,
  legacyPlant: legacyPlantHero,
  legacyTurning: legacyTurningCloseup,
  legacyComponents: legacyComponents,
} as const;

export type MediaKey = 'parts_studio' | 'turning' | 'vmc' | 'bar_feeder' | 'quality' | 'facility';

export function getMediaUrl(key: MediaKey): string {
  return MEDIA[key] || MEDIA.parts_studio;
}
