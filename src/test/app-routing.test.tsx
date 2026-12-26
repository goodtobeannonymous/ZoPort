import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ViewportTester } from "@/components/preview/ViewportTester";
import { Contact, FinaleScene } from "@/components/site/contact";
import { Hero } from "@/components/site/hero";
import { InterestTopicScene } from "@/components/site/InterestScenes";
import { Journey, JourneyMilestoneScene } from "@/components/site/JourneyTimeline";
import { Projects } from "@/components/site/projects";
import { Education, Interests } from "@/components/site/sections";
import { interests, journey, profile, socials } from "@/lib/content";
import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it("matches a page for /, /resume, and /preview instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/resume").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/preview").at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Cinematic storytelling scenes", () => {
  it("renders portrait-dominant hero with full identity and actions", () => {
    render(<Hero />);
    expect(screen.getByRole("img", { name: /Portrait of Zobayer Hasan/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore Work/i })).toBeInTheDocument();
  });

  it("renders individual timeline journey milestones preserving verified titles", () => {
    const onSelect = vi.fn();
    render(
      <JourneyMilestoneScene
        index={3}
        direction={1}
        onSelectMilestone={onSelect}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    expect(screen.getByText(journey[3]!.title)).toBeInTheDocument();
    expect(screen.getByText(journey[3]!.when)).toBeInTheDocument();
  });

  it("renders full Development Journey vertical timeline with all verified milestones", () => {
    render(<Journey />);
    expect(screen.getByRole("heading", { name: journey[0]!.title })).toBeInTheDocument();
    expect(screen.getByText(journey[0]!.body)).toBeInTheDocument();
    expect(screen.getByRole("list", { name: /Journey stages/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: new RegExp(journey[1]!.title, "i") }),
    ).toBeInTheDocument();
  });

  it("renders dedicated Education scene with Bogura Government College, Science Group, and 2027", () => {
    render(<Education />);
    expect(screen.getByText(/Higher Secondary Certificate \(HSC\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Bogura Government College/i)).toBeInTheDocument();
    expect(screen.getByText(/Science Group/i)).toBeInTheDocument();
    expect(screen.getByText(/2027/)).toBeInTheDocument();
  });

  it("renders single-topic Interest scenes individually", () => {
    render(
      <InterestTopicScene index={0} onPrev={vi.fn()} onNext={vi.fn()} onSelectTopic={vi.fn()} />,
    );
    expect(screen.getByText(interests[0]!.name)).toBeInTheDocument();
    expect(screen.getByText(interests[0]!.body)).toBeInTheDocument();
  });

  it("renders FinaleScene with all verified socials and copy email action", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const { createRootRoute, createMemoryHistory, RouterProvider } =
      await import("@tanstack/react-router");
    const rootRoute = createRootRoute({
      component: () => <FinaleScene />,
    });
    const testRouter = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await testRouter.load();
    render(<RouterProvider router={testRouter} />);
    for (const social of socials) {
      expect(screen.getByRole("link", { name: new RegExp(social.label, "i") })).toHaveAttribute(
        "href",
        social.href,
      );
    }
    fireEvent.click(screen.getByRole("button", { name: /Copy email/i }));
    expect(writeText).toHaveBeenCalledWith(profile.email);
    fireEvent.click(screen.getByRole("button", { name: /Send Message/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/name, email, and message/i);
    fireEvent.click(screen.getByRole("tab", { name: "Urdu" }));
    expect(await screen.findByText("اردو")).toBeInTheDocument();
  });
});

describe("Responsive ViewportTester", () => {
  it("switches across Mobile, Tablet, Laptop, Desktop presets and supports custom width", () => {
    render(<ViewportTester />);

    const mobileBtn = screen.getByRole("button", { name: /Mobile/i });
    const tabletBtn = screen.getByRole("button", { name: /Tablet/i });
    const laptopBtn = screen.getByRole("button", { name: /Laptop/i });
    const desktopBtn = screen.getByRole("button", { name: /Desktop/i });

    fireEvent.click(mobileBtn);
    for (const width of [320, 375, 390, 430]) {
      expect(screen.getByRole("button", { name: `${width}px` })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole("button", { name: "320px" }));
    expect(screen.getByTitle("Portfolio preview at 320px")).toBeInTheDocument();

    fireEvent.click(tabletBtn);
    expect(screen.getByRole("button", { name: "768px" })).toBeInTheDocument();
    expect(screen.getByTitle("Portfolio preview at 768px")).toBeInTheDocument();

    fireEvent.click(laptopBtn);
    expect(screen.getByRole("button", { name: "1024px" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1280px" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "1024px" }));
    expect(screen.getByTitle("Portfolio preview at 1024px")).toBeInTheDocument();

    fireEvent.click(desktopBtn);
    expect(screen.getByRole("button", { name: "1440px" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1920px" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "1920px" }));
    expect(screen.getByTitle("Portfolio preview at 1920px")).toBeInTheDocument();

    const customInput = screen.getByLabelText("Custom viewport width in pixels");
    fireEvent.change(customInput, { target: { value: "600" } });
    expect(screen.getByTitle("Portfolio preview at 600px")).toBeInTheDocument();
  });
});

describe("Interactive portfolio sections", () => {
  it("toggles project technical overview and preserves verified project links", () => {
    render(<Projects />);

    const toggleButtons = screen.getAllByRole("button", { name: /Read technical overview/i });
    expect(toggleButtons.length).toBeGreaterThan(0);

    fireEvent.click(toggleButtons[0]!);
    expect(screen.getByRole("button", { name: /Hide technical notes/i })).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Zaily: open zaily\.gt\.tc/i })).toHaveAttribute(
      "href",
      "https://zaily.gt.tc/",
    );
    expect(
      screen.getByRole("link", { name: /ChatReverse: view repository on GitHub/i }),
    ).toHaveAttribute("href", "https://github.com/goodtobeannonymous/ChatReverse");
  });

  it("updates active interest detail when selecting another topic and ignores hover", async () => {
    render(<Interests />);

    const aiBtn = screen.getByRole("button", { name: /Artificial Intelligence/i });
    const creativeCodingBtn = screen.getByRole("button", { name: /Creative Coding/i });

    // Hovering MUST NOT change which curiosity item is active
    expect(aiBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.mouseEnter(creativeCodingBtn);
    expect(aiBtn).toHaveAttribute("aria-pressed", "true");
    expect(creativeCodingBtn).toHaveAttribute("aria-pressed", "false");

    // Explicit click scrolls/selects the item
    fireEvent.click(creativeCodingBtn);
    expect(creativeCodingBtn).toHaveAttribute("aria-pressed", "true");
    const matches = await screen.findAllByText(/Code as a material: motion, type and interaction/i);
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(matches[0]!).toBeVisible();
  });

  it("renders all verified social profiles and handles copy email", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<Contact />);

    for (const social of socials) {
      const link = screen.getByRole("link", { name: new RegExp(social.label, "i") });
      expect(link).toHaveAttribute("href", social.href);
    }

    const copyBtn = screen.getByRole("button", { name: /Copy email/i });
    fireEvent.click(copyBtn);
    expect(writeText).toHaveBeenCalledWith(profile.email);
  });

  it("explores Skills Explorer categories and per-skill usage notes without fake percentages", async () => {
    const { Skills } = await import("@/components/site/sections");
    render(<Skills />);

    const aiTab = screen.getByRole("tab", { name: /Artificial Intelligence/i });
    fireEvent.click(aiTab);
    const vibeBtn = await screen.findByRole("button", { name: /Vibe Coding/i });
    fireEvent.click(vibeBtn);
    expect(
      screen.getByText(/Iterating through feel, architecture, and interaction/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it("clearly labels DroidDesk and Micom UI previews as conceptual mockups and declares lang/dir on languages", async () => {
    render(<Projects />);
    const mockupLabels = screen.getAllByText(/Conceptual Mockup:/i);
    expect(mockupLabels.length).toBeGreaterThanOrEqual(2);

    const { createRootRoute, createMemoryHistory, RouterProvider } =
      await import("@tanstack/react-router");
    const rootRoute = createRootRoute({ component: () => <FinaleScene /> });
    const testRouter = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await testRouter.load();
    render(<RouterProvider router={testRouter} />);

    const bengaliText = screen.getByText("সৃজনশীলতা");
    expect(bengaliText).toHaveAttribute("lang", "bn");
    expect(bengaliText).toHaveAttribute("dir", "ltr");

    fireEvent.click(screen.getByRole("tab", { name: "Arabic" }));
    const arabicGreeting = await screen.findByText(/أهلاً وسهلاً/i);
    expect(arabicGreeting).toHaveAttribute("lang", "ar");
    expect(arabicGreeting).toHaveAttribute("dir", "rtl");
  });
});
