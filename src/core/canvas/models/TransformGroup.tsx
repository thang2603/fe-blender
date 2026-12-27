import { TransformControls } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { useCanvasContext } from "../hooks/useCanvasContext";
import { Object3D } from "three";
import type { TransformControlsMode } from "three/examples/jsm/Addons.js";
import useCanvasStore from "../../stores/useCanvasStore";

const KEY_MODE: Record<string, TransformControlsMode> = {
  Q: "translate",
  W: "rotate",
  E: "scale",
};

const TransformGroup = () => {
  const ref = useRef<Object3D>(null!);
  const { editorService } = useCanvasContext();
  const setTransform = useCanvasStore((state) => state.setTransform);
  const [mode, setMode] = useState<TransformControlsMode>("translate");
  const { type, uid } = useCanvasStore((state) => state.transform);
  const handleStart = () => {
    editorService.current.beginTransform();
  };

  const handleChange = () => {
    editorService.current.updateTransform(mode);
  };

  const handleEnd = () => {
    editorService.current.resetPivot();
    const slot = editorService.current.getSlotByUid(type, uid);
    if (slot === undefined) return;
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const t = event.target as HTMLElement;
      if (
        t.tagName === "INPUT" ||
        t.tagName === "TEXTAREA" ||
        t.isContentEditable
      )
        return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const next = KEY_MODE[event.key.toUpperCase()];
      if (next) setMode(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const pivot = ref.current;
    editorService.current.setPivot(pivot);
  }, [editorService]);

  return (
    <>
      <object3D ref={ref} position={[0, 0, 0]} />
      <TransformControls
        object={ref}
        mode={mode}
        space={mode === "scale" ? "local" : "world"}
        onMouseDown={handleStart}
        onObjectChange={handleChange}
        onMouseUp={handleEnd}
      />
    </>
  );
};

export default TransformGroup;
