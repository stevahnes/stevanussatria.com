import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import DownloadResume from "../DownloadResume.vue";

describe("DownloadResume", () => {
  it("renders a same-origin download link, no blob or new tab", () => {
    const wrapper = mount(DownloadResume);
    const link = wrapper.find("[data-download-resume]");
    expect(link.exists()).toBe(true);
    expect(link.element.tagName).toBe("A");
    expect(link.attributes("href")).toBe("/Stevanus-SATRIA.pdf");
    expect(link.attributes("download")).toBe("Stevanus SATRIA.pdf");
    expect(link.attributes("target")).toBeUndefined();
    expect(link.text()).toContain("Download Resume");
    const style = link.attributes("style") ?? "";
    expect(style).toContain("min-width: 180px");
    expect(style).toContain("height: 42px");
  });

  it("honours custom filename and button text", () => {
    const wrapper = mount(DownloadResume, {
      props: { filename: "Custom.pdf", buttonText: "Get CV" },
    });
    const link = wrapper.find("[data-download-resume]");
    expect(link.attributes("download")).toBe("Custom.pdf");
    expect(link.text()).toContain("Get CV");
  });
});
