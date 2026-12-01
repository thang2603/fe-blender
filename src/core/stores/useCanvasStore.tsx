import { create } from "zustand";
import { type CanvasStore, type NodeType, type TransformType } from "./type";
import {
  INIT_POSITION,
  INIT_QUATERNION,
  INIT_SCALE,
} from "../canvas/constants/data";

const initState = {
  addInstances: {} as Record<string, NodeType[]>,
  transform: {
    position: INIT_POSITION.clone(),
    quaternion: INIT_QUATERNION.clone(),
    scale: INIT_SCALE.clone(),
    opacity: 1,
    color: "#0000000",
  },
  triggerTransform: 0,
};

const useCanvasStore = create<CanvasStore>((set) => ({
  ...initState,
  setAddInstances: (addInstances: Record<string, NodeType[]>) =>
    set({ addInstances }),
  setTransform: (transform: TransformType) => set({ transform }),
  setTriggerTransform: (triggerTransform: number) => set({ triggerTransform }),
}));

export default useCanvasStore;
