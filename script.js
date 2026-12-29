/* =========================================================
   BRADLEY HOBBS AUTHOR WEBSITE
   MASTER JAVASCRIPT

   Pages:
   index.html
   about.html
   library.html
   contact.html

   Features:
   • Mobile navigation
   • Current year
   • Library search
   • Library category filtering
   • Combined search + category filtering
   • Collection visibility
   • Accessible navigation states
   • Smooth internal navigation
   • External link handling
   • Image error handling
========================================================= */


document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       01. CURRENT YEAR
    ===================================================== */

    document.querySelectorAll("#year").forEach((element) => {
        element.textContent = new Date().getFullYear();
    });

    /* =====================================================
       02. MOBILE NAVIGATION
    ===================================================== */

    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");

    if (navToggle && navLinks) {

        const closeMenu = () => {
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.classList.remove("is-open");
            navLinks.classList.remove("is-open");
        };

        navToggle.addEventListener("click", () => {
            const isOpen = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!isOpen));
            navToggle.classList.toggle("is-open", !isOpen);
            navLinks.classList.toggle("is-open", !isOpen);
        });

        navLinks.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", (event) => {
            if (!navLinks.contains(event.target) && !navToggle.contains(event.target)) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });
    }

    /* =====================================================
       03. LIBRARY SEARCH + FILTERING
    ===================================================== */

    const librarySearch = document.querySelector("#library-search");
    const libraryCards = document.querySelectorAll(".library-card");
    const libraryCollections = document.querySelectorAll(".library-collection");
    const resultsCount = document.querySelector("#library-count");
    const libraryFilter = document.querySelector("#library-filter");

    let activeCategory = "all";

    const normalizeText = (value) => {
        return (value || "")
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    };

    const getSearchableText = (card) => {
        const title = card.dataset.title || "";
        const category = card.dataset.category || "";
        const visibleText = card.textContent || "";
        const collection = card.closest(".library-collection");
        const heading = collection ? collection.querySelector(".collection-heading") : null;
        const collectionText = heading ? heading.textContent : "";

        return normalizeText(title + " " + category + " " + visibleText + " " + collectionText);
    };

    const matchesCategory = (card) => {
        if (activeCategory === "all") {
            return true;
        }

        const categories = normalizeText(card.dataset.category)
            .split(" ")
            .filter(Boolean);

        return categories.includes(activeCategory);
    };

    const matchesSearch = (card, searchTerm) => {
        if (!searchTerm) {
            return true;
        }

        const searchableText = getSearchableText(card);
        const words = normalizeText(searchTerm)
            .split(" ")
            .filter(Boolean);

        return words.every((word) => searchableText.includes(word));
    };

    const updateLibrary = () => {
        const searchTerm = librarySearch
            ? normalizeText(librarySearch.value)
            : "";

        let visibleCards = 0;

        libraryCards.forEach((card) => {
            const shouldShow =
                matchesSearch(card, searchTerm) &&
                matchesCategory(card);

            card.classList.toggle("library-hidden", !shouldShow);

            if (shouldShow) {
                visibleCards++;
            }
        });

        libraryCollections.forEach((collection) => {
            const visibleCollectionCards = Array.from(
                collection.querySelectorAll(".library-card:not(.library-hidden)")
            );
            const hasVisibleCard = visibleCollectionCards.length > 0;

            collection.classList.toggle("library-hidden", !hasVisibleCard);

            /* Rebuild the collage rhythm from the currently visible search results.
               Hidden cards never leave gaps or disrupt the featured-card pattern. */
            collection.querySelectorAll(".library-card").forEach((card) => {
                card.classList.remove("library-collage-wide", "library-collage-compact");
            });

            visibleCollectionCards.forEach((card, index) => {
                const position = index % 5;
                card.classList.add(position < 2 ? "library-collage-wide" : "library-collage-compact");
            });
        });

        if (resultsCount) {
            if (!searchTerm && activeCategory === "all") {
                resultsCount.textContent = "Showing all books.";
            } else if (visibleCards === 1) {
                resultsCount.textContent = "1 book found.";
            } else {
                resultsCount.textContent = `${visibleCards} books found.`;
            }
        }

        let noResults = document.querySelector("#noResults");

        if (!noResults) {
            noResults = document.createElement("p");
            noResults.id = "noResults";
            noResults.className = "library-no-results";
            noResults.setAttribute("role", "status");
            noResults.textContent =
                "No books found. Try another title, subject, or description.";

            const controlsSection = document.querySelector(".library-controls-section");
            const firstCollection = document.querySelector(".library-collection");

            if (controlsSection) {
                controlsSection.appendChild(noResults);
            } else if (firstCollection?.parentElement) {
                firstCollection.parentElement.insertBefore(noResults, firstCollection);
            }
        }

        noResults.hidden = visibleCards !== 0;
    };

    if (librarySearch) {
        librarySearch.addEventListener("input", updateLibrary);

        librarySearch.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && librarySearch.value) {
                librarySearch.value = "";
                updateLibrary();
            }
        });
    }

    if (libraryFilter) {
        libraryFilter.addEventListener("change", () => {
            activeCategory = normalizeText(libraryFilter.value || "all");
            updateLibrary();
        });
    }

    if (libraryCards.length) {
        updateLibrary();
    }

    /* =====================================================
       04. SMOOTH INTERNAL LINKS
    ===================================================== */

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const targetID = link.getAttribute("href");

            if (!targetID || targetID === "#") {
                return;
            }

            const target = document.querySelector(targetID);

            if (!target) {
                return;
            }

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            history.pushState(null, "", targetID);
        });
    });

    /* =====================================================
       05. EXTERNAL LINKS
    ===================================================== */

    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
        const currentRel = link.getAttribute("rel") || "";
        const relValues = new Set(currentRel.split(/\s+/).filter(Boolean));

        relValues.add("noopener");
        relValues.add("noreferrer");

        link.setAttribute("rel", Array.from(relValues).join(" "));
    });

    /* =====================================================
       06. IMAGE ERROR HANDLING
    ===================================================== */

    document.querySelectorAll("img").forEach((image) => {
        image.addEventListener("error", () => {
            image.classList.add("image-error");
        });
    });

    /* =====================================================
       06B. DISTINGUISH BOOK COVERS FROM WIDE BANNERS
       Portrait artwork is kept fully visible instead of cropped.
    ===================================================== */

    const classifyLibraryImages = () => {
        document.querySelectorAll(".library-cover img.library-banner-image").forEach((image) => {
            const cover = image.closest(".library-cover");
            if (!cover) {
                return;
            }

            const applyClass = () => {
                if (cover.dataset.artType) {
                    return;
                }
                if (image.naturalWidth && image.naturalHeight) {
                    const ratio = image.naturalWidth / image.naturalHeight;
                    const isBookCover = ratio < 1.35;
                    cover.classList.toggle("is-book-cover", isBookCover);
                    cover.classList.toggle("is-banner", !isBookCover);
                    cover.dataset.artType = isBookCover ? "cover" : "banner";
}
            };

            if (image.complete) {
                applyClass();
            } else {
                image.addEventListener("load", applyClass, { once: true });
            }
        });
    };

    classifyLibraryImages();

    /* =====================================================
       07. PAGE READY
    ===================================================== */

    document.documentElement.classList.add("js-ready");

});




/* Shared Library dropdown click and keyboard behavior */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav-dropdown-toggle").forEach((toggle) => {
    toggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const dropdown = toggle.closest(".nav-dropdown");
      const open = dropdown.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", (event) => {
    document.querySelectorAll(".nav-dropdown.is-open").forEach((dropdown) => {
      if (!dropdown.contains(event.target)) {
        dropdown.classList.remove("is-open");
        dropdown.querySelector(".nav-dropdown-toggle")?.setAttribute("aria-expanded", "false");
      }
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".nav-dropdown.is-open").forEach((dropdown) => {
        dropdown.classList.remove("is-open");
        dropdown.querySelector(".nav-dropdown-toggle")?.setAttribute("aria-expanded", "false");
      });
    }
  });
});
