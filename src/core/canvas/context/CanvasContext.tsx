import {
  createContext,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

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
