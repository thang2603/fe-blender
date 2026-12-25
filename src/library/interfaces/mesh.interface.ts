import type { Vector3 } from "three";
import type { InstanceType } from "../types/instance.type";

export interface MeshInterface {
  add: (instances: InstanceType[], mousePosition: Vector3) => void;
  delete: (uid: string) => void;
  getSlotByUid: (uid: string) => number | undefined;
  getUidBySlot: (slot: number) => string | undefined;
  getValueInstanceBySlot: (slot: number) => InstanceType;
}
