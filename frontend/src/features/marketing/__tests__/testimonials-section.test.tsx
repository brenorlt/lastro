import { render, screen } from "@testing-library/react";
import type { Testimonial } from "../data";

const mocked = vi.hoisted(() => ({ testimonials: [] as Testimonial[] }));
vi.mock("../data", () => ({
  get TESTIMONIALS() {
    return mocked.testimonials;
  },
}));

import { TestimonialsSection } from "../components/testimonials-section";

describe("TestimonialsSection", () => {
  it("não renderiza nada enquanto não houver depoimentos reais", () => {
    mocked.testimonials = [];
    const { container } = render(<TestimonialsSection />);
    expect(container).toBeEmptyDOMElement();
  });

  it("mostra os depoimentos cadastrados", () => {
    mocked.testimonials = [{ quote: "Texto real autorizado.", name: "Pessoa Real", detail: "Cidade" }];
    render(<TestimonialsSection />);
    expect(screen.getByText("“Texto real autorizado.”")).toBeInTheDocument();
    expect(screen.getByText("Pessoa Real")).toBeInTheDocument();
  });
});
