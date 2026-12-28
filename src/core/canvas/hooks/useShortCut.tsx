import { useEffect } from "react";
import { useCanvasContext } from "./useCanvasContext";
import useCanvasStore from "../../stores/useCanvasStore";

const SHORT_CUT = {
  ADD: "V",
  DELETE: "DELETE",
  SELECT_ALL: "A",
  DESELECT_ALL: "ESCAPE",
};

const useShortCut = () => {
  const { editorService } = useCanvasContext();

  const listAddObjects = useCanvasStore((state) => state.listAddObjects);

  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      const key = event.key.toUpperCase();
      const ctrlKey = event.ctrlKey;

      if (ctrlKey) {
        event.preventDefault();
        event.stopPropagation();
        switch (key) {
          case SHORT_CUT.ADD:
            editorService.current.add(listAddObjects);
            break;
          case SHORT_CUT.SELECT_ALL:
            editorService.current.selectAll();
            break;
          default:
            break;
        }
      } else {
        switch (key) {
          case SHORT_CUT.DELETE:
            editorService.current.delete();
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editorService, listAddObjects]);

  return null;
};

export default useShortCut;
