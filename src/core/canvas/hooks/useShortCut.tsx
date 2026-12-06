import { useEffect } from "react";
import { useCanvasContext } from "./useCanvasContext";
import useCanvasStore from "../../stores/useCanvasStore";

const SHORT_CUT = {
  ADD: "V",
  SELECT_ALL: "A",
  DESELECT_ALL: "ESCAPE",
};

const useShortCut = () => {
  const { instancesRef, instanceEditorRef } = useCanvasContext();

  const listAddObjects = useCanvasStore((state) => state.listAddObjects);

  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      const key = event.key.toUpperCase();
      const ctrlKey = event.ctrlKey;
      const meshes = instancesRef.current;

      if (ctrlKey) {
        event.preventDefault();
        event.stopPropagation();
        switch (key) {
          case SHORT_CUT.ADD:
            instanceEditorRef.current.addInstances(listAddObjects, meshes);
            break;
          case SHORT_CUT.SELECT_ALL:
            // selectAll(transformGroup, instancesGroup);
            break;
          default:
            break;
        }
      } else {
        switch (key) {
          case SHORT_CUT.DESELECT_ALL:
            // deselectAll(transformGroup, instancesGroup);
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
  }, [instanceEditorRef, listAddObjects, instancesRef]);

  return null;
};

export default useShortCut;
