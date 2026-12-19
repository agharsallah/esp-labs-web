import { lazyWidget, type WidgetMap } from "@/widgets/lazy-widget";

// Every widget the sensors lessons reference, each in its own chunk.
export const sensorsWidgets = {
  imu: lazyWidget(() => import("./ImuPreview"), "ImuPreview"),
} as const satisfies WidgetMap;
