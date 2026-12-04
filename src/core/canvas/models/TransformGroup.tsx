import { TransformControls } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import { useCanvasContext } from "../hooks/useCanvasContext";
import type { TransformMode } from "../../stores/type";
import { GroupTransformer } from "../utils/GroupTransformer";

const KEY_MODE: Record<string, TransformMode> = {
  Q: "translate",
  W: "rotate",
  E: "scale",
};

const TransformGroup = () => {
  const { pivotRef, instancesRef, selectedIdsRef } = useCanvasContext();
  const [mode, setMode] = useState<TransformMode>("translate");

  const transformer = useRef<GroupTransformer>(new GroupTransformer());

  const handleStart = () => {
    transformer.current.begin(
      instancesRef.current as unknown as InstancedMesh2[],
      selectedIdsRef.current,
      pivotRef.current,
    );
  };

  const handleChange = () => {
    transformer.current.updateFromPivot(mode, pivotRef.current);
  };

  const handleEnd = () => {
    const records = transformer.current.end();
    // // TODO: đẩy `records` vào undo stack nếu cần

    const pivot = pivotRef.current;
    pivot.quaternion.identity();
    pivot.scale.set(1, 1, 1);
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
      if (transformer.current.isActive()) return; // không đổi mode khi đang kéo

      const next = KEY_MODE[event.key.toUpperCase()];
      if (next) setMode(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
