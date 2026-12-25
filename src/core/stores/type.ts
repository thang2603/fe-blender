import type { InstanceType } from "../../library/types/instance.type";

export type CanvasStore = {
  listAddObjects: Record<string, InstanceType[]>;
  setListAddObjects: (listAddObjects: Record<string, InstanceType[]>) => void;
  transform: InstanceType;
  setTransform: (transform: InstanceType) => void;
};
