import {
  createContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

import { useModelsType } from "../../../services/core-queries/useGetModelsType";
import { EditorService } from "../../../library/services/editor.service";

type CanvasContextType = {
  editorService: RefObject<EditorService>;
};

type CanvasProviderType = {
  children: ReactNode;
};

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const CanvasProvider = ({ children }: CanvasProviderType) => {
  const editorService = useRef<EditorService>(new EditorService());
  // query
  const { data } = useModelsType();

  const value = useMemo(
    () => ({
      editorService,
    }),
    [],
  );

  return (
    <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
  );
};

export default CanvasContext;
