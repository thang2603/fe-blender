import { create } from "zustand";
import { type CanvasStore } from "./type";
import type { InstanceType } from "../../library/types/instance.type";
import {
  INIT_POSITION,
  INIT_QUATERNION,
  INIT_SCALE,
} from "../../library/constants/data";

const initState = {
  listAddObjects: {} as Record<string, InstanceType[]>,
  transform: {
    uid: "",
    type: "",
    position: INIT_POSITION.clone(),
    quaternion: INIT_QUATERNION.clone(),
    scale: INIT_SCALE.clone(),
    rotation: INIT_POSITION.clone(),
    opacity: 1,
    color: "#0000000",
  },
};

const useCanvasStore = create<CanvasStore>((set) => ({
  ...initState,
  setListAddObjects: (listAddObjects: Record<string, InstanceType[]>) =>
    set({ listAddObjects }),
  setTransform: (transform: InstanceType) => set({ transform }),
}));

export default useCanvasStore;
