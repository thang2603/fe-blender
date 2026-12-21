import type { InstanceType } from "../types/instance.type";

export interface MeshInterface {
  add: (instances: InstanceType[]) => void;
  delete: (uid: string) => void;
  clear: () => void;
  getSlotByUid: (uid: string) => number | undefined;
  getUidBySlot: (slot: number) => string | undefined;
  getValueInstanceBySlot: (slot: number) => InstanceType;
}
