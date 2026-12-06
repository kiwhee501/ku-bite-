import kuActualJson from "@/data/kuActualMenus.json";
import { DatasetBundle } from "@/types/cafeteria";

const KU_ACTUAL_DATASET = kuActualJson as DatasetBundle;

export function getKuDataset(): DatasetBundle {
  return KU_ACTUAL_DATASET;
}
