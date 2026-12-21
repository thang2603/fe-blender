import InstanceMesh from "./InstanceMesh";
import { INSTANCE_TYPES } from "../constants/data";
import useShortCut from "../hooks/useShortCut";
import { Suspense } from "react";
import { Test } from "./Test";

const Models = () => {
  // useShortCut();
  // return INSTANCE_TYPES.map((instanceType, index) => (
  //   <Suspense key={instanceType.type}>
  //     <InstanceMesh type={instanceType.type} indexMesh={index} />
  //   </Suspense>
  // ));
  return <Test />;
};

export default Models;
