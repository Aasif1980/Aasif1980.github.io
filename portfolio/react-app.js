import React, { useState } from "react";
import { createRoot } from "react-dom/client";

const h = React.createElement;

const projects = [
  {
    number: "01",
    category: "Website",
    art: "bakery",
    title: "Baker Best Bakery",
    description: "A neighborhood bakery site with a product showcase, menu, gallery, and online ordering.",
    tags: ["PHP", "Responsive design", "Online ordering"],
    url: "https://asbakery.xo.je/",
    action: "Visit live site",
  },
  {
    number: "02",
    category: "Website",
    art: "fitness",
    title: "Fitness Website",
    description: "A fitness-focused website currently in development. Live demo coming soon.",
    tags: ["Fitness", "Website", "In development"],
    status: "In development · No live demo yet",
  },
  {
    number: "03",
    category: "IT support",
    art: "support",
    title: "Everyday IT, made easier",
    description: "Hands-on phone repair, computer setup, Windows configuration, and troubleshooting.",
    tags: ["Hardware", "Windows", "Troubleshooting"],
    url: "assets/Mohammad_Aasif_CV.pdf",
    action: "Preview CV",
  },
];

const categories = ["All", "Website", "IT support"];

function ProjectCard({ project }) {
  const hasLink = Boolean(project.url && project.action);
  const isCvPreview = hasLink && project.url.endsWith(".pdf");

  return h(
    "article",
    { className: `project-card project-card--${project.art}` },
    h(
      "div",
      { className: `project-art project-art--${project.art}`, "aria-hidden": "true" },
      h("span", { className: "project-number" }, project.number),
      h("span", { className: "project-art-label" }, project.category.toUpperCase()),
      h("span", { className: "project-art-title" }, project.title),
      h("span", { className: "project-art-orbit" })
    ),
    h(
      "div",
      { className: "project-info" },
      h(
        "div",
        null,
        h("span", { className: "project-type" }, project.category.toUpperCase()),
        h("h3", null, project.title)
      ),
      hasLink
        ? h(
            "a",
            {
              className: "project-arrow",
              href: project.url,
              target: isCvPreview ? undefined : "_blank",
              rel: isCvPreview ? undefined : "noopener noreferrer",
              "data-cv-preview": isCvPreview ? "" : undefined,
              "aria-haspopup": isCvPreview ? "dialog" : undefined,
              "aria-label": isCvPreview
                ? `${project.action}: ${project.title}`
                : `${project.action}: ${project.title} (opens in a new tab)`,
            },
            "↗"
          )
        : null
    ),
    h("p", null, project.description),
    h(
      "div",
      { className: "project-tags" },
      project.tags.map((tag) => h("span", { key: tag }, tag))
    ),
    hasLink
      ? h(
          "a",
          {
            className: "project-live-link",
            href: project.url,
            target: isCvPreview ? undefined : "_blank",
            rel: isCvPreview ? undefined : "noopener noreferrer",
            "data-cv-preview": isCvPreview ? "" : undefined,
            "aria-haspopup": isCvPreview ? "dialog" : undefined,
          },
          project.action,
          h("span", { "aria-hidden": "true" }, " ↗")
        )
      : h("span", { className: "project-status" }, project.status)
  );
}

function ProjectGallery() {
  const [category, setCategory] = useState("All");
  const visibleProjects = category === "All"
    ? projects
    : projects.filter((project) => project.category === category);

  return h(
    React.Fragment,
    null,
    h(
      "div",
      { className: "project-toolbar" },
      h(
        "div",
        { className: "project-filters", role: "group", "aria-label": "Filter projects" },
        categories.map((item) => {
          const count = item === "All"
            ? projects.length
            : projects.filter((project) => project.category === item).length;
          return h(
            "button",
            {
              key: item,
              type: "button",
              className: category === item ? "project-filter is-active" : "project-filter",
              "aria-pressed": category === item,
              onClick: () => setCategory(item),
            },
            item,
            h("span", null, String(count).padStart(2, "0"))
          );
        })
      ),
      h("span", { className: "project-count", "aria-live": "polite" }, `${visibleProjects.length} SELECTED`)
    ),
    h(
      "div",
      { className: "project-grid" },
      visibleProjects.map((project) => h(ProjectCard, { key: project.number, project }))
    )
  );
}

const projectsRoot = document.getElementById("projects-root");

if (projectsRoot) {
  createRoot(projectsRoot).render(h(ProjectGallery));
}
