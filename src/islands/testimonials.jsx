import { createRoot } from "react-dom/client";
import { TestimonialsSection } from "@/components/testimonials-6";
import { homeClients } from "../../js/data/home.js";
import "./testimonials.css";

const mount = document.querySelector("#home-testimonials");
if (mount) {
  createRoot(mount).render(<TestimonialsSection items={homeClients} />);
}
