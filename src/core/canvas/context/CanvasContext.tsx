import {
  createContext,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Object3D, Vector3 } from "three";
import { INIT_POSITION, INSTANCE_TYPES } from "../constants/data";
import type { Mesh2 } from "../../stores/type";
import { InstanceRegistry } from "../utils/InstanceRegistry";
import { GroupTransformer } from "../utils/GroupTransformer";

type CanvasContextType = {
  instancesRef: RefObject<Array<Mesh2>>;
  mousePositionRef: RefObject<Vector3>;
  pivotRef: RefObject<Object3D>;
  registriesRef: RefObject<InstanceRegistry[]>;
  transformRef: RefObject<GroupTransformer>;
};

type CanvasProviderType = {
  children: ReactNode;
};

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const CanvasProvider = ({ children }: CanvasProviderType) => {
  const pivotRef = useRef<Object3D>(null!);
  const instancesRef = useRef<Array<Mesh2>>([]);
  const mousePositionRef = useRef<Vector3>(INIT_POSITION.clone());
  const transformRef = useRef<GroupTransformer>(new GroupTransformer());
  const registriesRef = useRef<InstanceRegistry[]>(
    INSTANCE_TYPES.map(() => new InstanceRegistry()),
  );
  const value = useMemo(
    () => ({
      instancesRef,
      mousePositionRef,
      pivotRef,
      registriesRef,
      transformRef,
    }),
    [],
  );
  return (
    <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
  );
};

export default CanvasContext;
