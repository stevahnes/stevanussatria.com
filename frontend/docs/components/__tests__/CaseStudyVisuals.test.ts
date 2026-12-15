import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import CaseStudyVisuals from "../CaseStudyVisuals.vue";

describe("CaseStudyVisuals", () => {
  it("renders the old versus new checkout comparison", () => {
    const wrapper = mount(CaseStudyVisuals, { props: { variant: "checkout" } });
    const text = wrapper.text();
    expect(text).toContain("Additional payment methods");
    expect(text).toContain("More payment options");
    expect(text).toContain("Touch 'n Go");
    expect(text).toContain("GrabPay");
    expect(wrapper.find("figure").attributes("aria-label")).toContain("Old app");
  });

  it("renders a qualitative funnel with the redirect exit highlighted", () => {
    const wrapper = mount(CaseStudyVisuals, { props: { variant: "funnel" } });
    const text = wrapper.text();
    for (const step of ["Browse", "Cart", "Checkout", "Payment", "Paid"]) {
      expect(text).toContain(step);
    }
    expect(text).toContain("redirect exit");
    expect(text).not.toMatch(/\d+%/);
  });

  it("renders the one app versus app-per-method architecture", () => {
    const wrapper = mount(CaseStudyVisuals, {
      props: { variant: "architecture" },
    });
    const text = wrapper.text();
    expect(text).toContain("One native app");
    expect(text).toContain("80+ local payment methods");
    expect(text).toContain("migrating 9 apps");
  });
});
