// smooth scroll
$(document).ready(function () {
  $(".navbar .nav-link, .custom-navbar .link, .custom-navbar .btn").on("click", function (event) {
    if (this.hash !== "") {
      event.preventDefault();

      var hash = this.hash;
      var target = $(hash);
      if (!target.length) return;

      $("html, body").animate(
        {
          scrollTop: target.offset().top,
        },
        700,
        function () {
          window.location.hash = hash;
        }
      );
    }
  });
});

// navbar toggle
$("#nav-toggle").click(function () {
  $(this).toggleClass("is-active");
  $("ul.nav").toggleClass("show");
});

// visit work
function scrollToSection(sectionId) {
  let targetSection = document.getElementById(sectionId);
  if (targetSection) {
    targetSection.scrollIntoView({ behavior: "smooth" });
  }
}

// copy email buttons
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;

  const value = btn.getAttribute("data-copy");
  if (!value) return;

  const original = btn.textContent;
  try {
    await navigator.clipboard.writeText(value);
    btn.textContent = "Copied!";
  } catch {
    const temp = document.createElement("textarea");
    temp.value = value;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    btn.textContent = "Copied!";
  }

  setTimeout(() => {
    btn.textContent = original;
  }, 1800);
});

// contact form (Web3Forms)
const form = document.getElementById("form");
const result = document.getElementById("result");
const submitBtn = document.getElementById("submit-btn");

if (form && result) {
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const originalText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    result.className = "";
    result.textContent = "";

    const formData = new FormData(form);
    const json = JSON.stringify(Object.fromEntries(formData));

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: json,
      });
      const data = await response.json();

      if (response.status === 200) {
        result.textContent =
          "Thank you for reaching out! I will get back to you soon.";
        result.className = "is-success";
        form.reset();
      } else {
        result.textContent =
          data.message || "Could not send message. Please email directly.";
        result.className = "is-error";
      }
    } catch (error) {
      console.error(error);
      result.textContent =
        "Something went wrong. Please email ketan-devops@zohomail.in directly.";
      result.className = "is-error";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
      if (typeof hcaptcha !== "undefined") {
        hcaptcha.reset();
      }
    }
  });
}

// DOM elements
const projectsGrid = document.getElementById("projects-grid");
const loadMoreBtn = document.getElementById("load-more-btn");

let currentOffset = 0;
const loadLimit = 6;

function renderProjects() {
  if (!projectsGrid || typeof projects === "undefined") return;

  const nextOffset = Math.min(currentOffset + loadLimit, projects.length);
  const projectsToAppend = projects.slice(currentOffset, nextOffset);

  projectsToAppend.forEach((project) => {
    const projectCard = createProjectCard(project);
    projectsGrid.appendChild(projectCard);
  });

  currentOffset = nextOffset;

  if (typeof AOS !== "undefined") {
    AOS.refresh();
  }

  if (loadMoreBtn) {
    loadMoreBtn.style.display =
      currentOffset >= projects.length ? "none" : "inline-flex";
  }
}

function createProjectCard(project) {
  const card = document.createElement("div");
  card.className = "project-card ui-card";
  card.setAttribute("data-aos", "fade-up");

  const badge = project.pinned
    ? '<span class="featured-badge badge-pinned">Pinned</span>'
    : project.featured
    ? '<span class="featured-badge">Featured</span>'
    : "";

  const metaParts = [];
  if (project.language) metaParts.push(`<span>${project.language}</span>`);
  if (project.release && project.releaseLabel) {
    metaParts.push(
      `<a href="${project.release}" target="_blank" rel="noopener noreferrer"><i class="fas fa-tag"></i> ${project.releaseLabel}</a>`
    );
  }
  const metaRow = metaParts.length
    ? `<div class="project-meta">${metaParts.join("")}</div>`
    : "";

  card.innerHTML = `
        <div class="project-content">
            <div class="project-header">
                <h3 class="project-title">${project.title}</h3>
                ${badge}
            </div>
            ${metaRow}
            <p class="project-description">${project.description}</p>
            <div class="project-tech">
                ${project.tech
                  .map((tech) => `<span class="tech-tag">${tech}</span>`)
                  .join("")}
            </div>
            <div class="project-links">
                <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="project-btn btn-outline">
                    <i class="fab fa-github"></i> Code
                </a>
                ${
                  project.live && project.live !== "#"
                    ? `
                <a href="${project.live}" target="_blank" rel="noopener noreferrer" class="project-btn btn-primary">
                    <i class="fas fa-external-link-alt"></i> Live Demo
                </a>`
                    : ""
                }
            </div>
        </div>
    `;

  return card;
}

// Load More button event listener
if (loadMoreBtn) {
  loadMoreBtn.addEventListener("click", () => {
    const originalText = loadMoreBtn.innerHTML;
    loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    loadMoreBtn.disabled = true;

    setTimeout(() => {
      renderProjects();
      loadMoreBtn.innerHTML = originalText;
      loadMoreBtn.disabled = false;
    }, 400);
  });
}

// Intersection Observer for animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      if (entry.target.classList.contains("skill-progress")) {
        const width = entry.target.getAttribute("data-width");
        entry.target.style.width = width + "%";
      }
    }
  });
}, observerOptions);

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();

  document.querySelectorAll(".skill-progress").forEach((bar) => {
    observer.observe(bar);
  });

  const navbar = document.querySelector(".navbar");
  if (navbar) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 100) {
        navbar.style.background = "rgba(124, 58, 237, 0.9)";
      } else {
        navbar.style.background = "rgba(255, 255, 255, 0.1)";
      }
    });
  }
});

document.querySelectorAll(".tech-item").forEach((item) => {
  item.addEventListener("mouseenter", () => {
    item.style.transform = "translateX(10px) scale(1.02)";
  });

  item.addEventListener("mouseleave", () => {
    item.style.transform = "translateX(0) scale(1)";
  });
});

document.addEventListener("click", (e) => {
  if (
    e.target.classList.contains("hero-button") ||
    e.target.classList.contains("contact-btn") ||
    e.target.classList.contains("project-btn")
  ) {
    e.target.style.transform = "scale(0.95)";
    setTimeout(() => {
      e.target.style.transform = "scale(1)";
    }, 150);
  }
});
