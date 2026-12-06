import { TransformControls } from "@react-three/drei";
import { useEffect, useState } from "react";
import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import { useCanvasContext } from "../hooks/useCanvasContext";
import type { TransformMode } from "../../stores/type";

import useCanvasStore from "../../stores/useCanvasStore";

const KEY_MODE: Record<string, TransformMode> = {
  Q: "translate",
  W: "rotate",
  E: "scale",
};

const TransformGroup = () => {
  const { pivotRef, instancesRef, transformRef, instanceEditorRef } =
    useCanvasContext();
  const [mode, setMode] = useState<TransformMode>("translate");
  // const transformer = useRef<GroupTransformer>(new GroupTransformer());
  const setTransform = useCanvasStore((state) => state.setTransform);
  const transform = useCanvasStore((state) => state.transform);

  const handleStart = () => {
    transformRef.current.begin(
      instancesRef.current as InstancedMesh2[],
      instanceEditorRef.current,
      pivotRef.current,
    );
  };

  const handleChange = () => {
    transformRef.current.updateFromPivot(mode, pivotRef.current);
  };

  const handleEnd = () => {
    transformRef.current.end();
    // // TODO: đẩy `records` vào undo stack nếu cần
    const pivot = pivotRef.current;
    pivot.quaternion.identity();
    pivot.scale.set(1, 1, 1);

    const type = transform.type;
    const indexMesh = instanceEditorRef.current.getTypeByIndex().get(type);
    if (!indexMesh) return;
    const mesh = instancesRef.current[indexMesh];
    const slot = instanceEditorRef.current.getSlot(indexMesh, transform.id);
    if (!mesh || slot === undefined) return;

    const trs = instanceEditorRef.current.getTrsBySlot(indexMesh, mesh, slot);
    setTransform({
      ...transform,
      position: trs.position.clone(),
      quaternion: trs.quaternion.clone(),
      scale: trs.scale.clone(),
      color: "#0000000",
      opacity: 1,
    });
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
      if (transformRef.current.isActive()) return; // không đổi mode khi đang kéo

      const next = KEY_MODE[event.key.toUpperCase()];
      if (next) setMode(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [transformRef]);

  return (
    <>
      <object3D ref={pivotRef} position={[0, 0, 0]} />
      <TransformControls
        object={pivotRef}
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
