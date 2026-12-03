import { createRoot } from "react-dom/client";
import { CrowdCanvas } from "@/components/ui/skiper-ui/skiper39";
import "./testimonials.css";

const mount = document.querySelector("#home-vrms-crowd");
if (mount) {
  createRoot(mount).render(
    <CrowdCanvas src="/assets/img/home/all-peeps.png" rows={15} cols={7} />
  );
}
