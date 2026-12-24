import InstanceMesh from "./InstanceMesh";
import { INSTANCE_TYPES } from "../constants/data";
import useShortCut from "../hooks/useShortCut";
import { Suspense } from "react";

const Models = () => {
  useShortCut();
  return INSTANCE_TYPES.map((instanceType) => (
    <Suspense key={instanceType.type}>
      <InstanceMesh type={instanceType.type} />
    </Suspense>
  ));
};

export default Models;
