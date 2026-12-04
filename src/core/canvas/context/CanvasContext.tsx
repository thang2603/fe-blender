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
import { InstanceRegistry } from "../utils/instanceRegistry";

type CanvasContextType = {
  instancesRef: RefObject<Array<Mesh2>>;
  mousePositionRef: RefObject<Vector3>;
  pivotRef: RefObject<Object3D>;
  selectedIdsRef: RefObject<Set<number>[]>;
  registriesRef: RefObject<InstanceRegistry[]>;
};

type CanvasProviderType = {
  children: ReactNode;
};

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const CanvasProvider = ({ children }: CanvasProviderType) => {
  const pivotRef = useRef<Object3D>(null!);
  const instancesRef = useRef<Array<Mesh2>>([]);
  const mousePositionRef = useRef<Vector3>(INIT_POSITION.clone());
  const selectedIdsRef = useRef<Set<number>[]>(
    INSTANCE_TYPES.map(() => new Set<number>()),
  );

  const registriesRef = useRef<InstanceRegistry[]>(
    INSTANCE_TYPES.map(() => new InstanceRegistry()),
  );
  const value = useMemo(
    () => ({
      instancesRef,
      mousePositionRef,
      pivotRef,
      selectedIdsRef,
      registriesRef,
    }),
    [],
  );
  return (
    <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
  );
};

export default CanvasContext;
