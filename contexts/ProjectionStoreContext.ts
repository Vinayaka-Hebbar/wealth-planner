import * as React from "react";
import type { ProjectionStore } from "@/stores/projection/ProjectionStore";

export const ProjectionStoreContext = React.createContext<ProjectionStore | null>(null);
