import {
  createContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Object3D } from "three";
import type { Mesh2 } from "../../stores/type";
import { GroupTransformer } from "../utils/GroupTransformer";
import { InstanceEditor } from "../utils/InstanceEditor";
import { useModelsType } from "../../../services/core-queries/useGetModelsType";

type CanvasContextType = {
  instancesRef: RefObject<Array<Mesh2>>;
  pivotRef: RefObject<Object3D>;
  transformRef: RefObject<GroupTransformer>;
  instanceEditorRef: RefObject<InstanceEditor>;
};

type CanvasProviderType = {
  children: ReactNode;
};

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const CanvasProvider = ({ children }: CanvasProviderType) => {
  const pivotRef = useRef<Object3D>(null!);
  const instancesRef = useRef<Array<Mesh2>>([]);
  const transformRef = useRef<GroupTransformer>(new GroupTransformer());
  const instanceEditorRef = useRef<InstanceEditor>(new InstanceEditor());

  // query
  const { data } = useModelsType();
  useEffect(() => {
    if (data) {
      console.log(data);
      instanceEditorRef.current.begin(data);
    }
  }, [data]);

  const value = useMemo(
    () => ({
      instancesRef,
      pivotRef,
      transformRef,
      instanceEditorRef,
    }),
    [],
  );

  return (
    <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
  );
};

export default CanvasContext;
