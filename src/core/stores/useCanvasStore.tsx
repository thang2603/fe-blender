import { create } from "zustand";
import { type CanvasStore, type NodeType, type TransformType } from "./type";
import {
  INIT_POSITION,
  INIT_QUATERNION,
  INIT_SCALE,
} from "../canvas/constants/data";

const initState = {
  listAddObjects: {} as Record<string, NodeType[]>,
  transform: {
    id: "",
    indexMesh: -1,
    position: INIT_POSITION.clone(),
    quaternion: INIT_QUATERNION.clone(),
    scale: INIT_SCALE.clone(),
    opacity: 1,
    color: "#0000000",
  },
};

const useCanvasStore = create<CanvasStore>((set) => ({
  ...initState,
  setListAddObjects: (listAddObjects: Record<string, NodeType[]>) =>
    set({ listAddObjects }),
  setTransform: (transform: TransformType) => set({ transform }),
}));

export default useCanvasStore;
