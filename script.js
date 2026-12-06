document.addEventListener("DOMContentLoaded", function () {

    const $ = (id) => document.getElementById(id);

    const body = document.body;

    const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const entrance = $("gardenEntrance");
    const shade = $("bgShade");
    const backToTop = $("backToTop");

    let entered = false;


    // ---------- SCROLL PROGRESS, BACK TO TOP, AND BACKGROUND SHADE ----------

    const bar = document.createElement("div");

    bar.id = "scrollProgress";

    body.appendChild(bar);


    function onScroll() {

        const max =
            document.documentElement.scrollHeight - window.innerHeight;

        bar.style.width =
            (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";

        if (backToTop) {
            backToTop.classList.toggle(
                "visible",
                window.scrollY > 300
            );
        }

        if (entered && shade) {

            const t = Math.min(
                window.scrollY / window.innerHeight,
                1
            );

            shade.style.setProperty(
                "--shade",
                (0.5 + t * 0.25).toFixed(2)
            );

        }

    }


    window.addEventListener("scroll", onScroll, {
        passive: true
    });


    if (backToTop) {

        backToTop.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: reduce ? "auto" : "smooth"
            });

        });

    }


    // ---------- MAGICAL ENTRANCE ----------

    function startSite() {

        entered = true;

        body.classList.remove("entrance-active");

        onScroll();

    }


    let seen = false;

    try {

        seen =
            sessionStorage.getItem("allAboutGreenEntered") === "1";

    } catch (e) {}


    if (!entrance || seen || reduce) {

        if (entrance) {
            entrance.remove();
        }

        startSite();

    } else {

        body.classList.add("entrance-active");

        if (shade) {
            shade.style.setProperty("--shade", "0.3");
        }

        const enterButton = $("enterGarden");


        if (enterButton) {

            enterButton.addEventListener("click", function () {

                if (entrance.classList.contains("opening")) {
                    return;
                }

                entrance.classList.add("opening");

                enterButton.disabled = true;


                try {

                    sessionStorage.setItem(
                        "allAboutGreenEntered",
                        "1"
                    );

                } catch (e) {}


                // Darken the background before the transition.

                if (shade) {

                    shade.classList.add("slow");

                    shade.style.setProperty("--shade", "0.5");

                }


                // Fade out the entrance content.

                setTimeout(function () {

                    entrance.classList.add("hidden");

                }, 1500);


                // Remove the entrance and reveal the website.

                setTimeout(function () {

                    entrance.remove();

                    if (shade) {
                        shade.classList.remove("slow");
                    }

                    startSite();

                }, 3600);

            });

        }

    }


    // ---------- POLLEN: DRIFTING GOLDEN LIGHT ----------

    const canvas = $("pollen");

    if (canvas && !reduce) {

        const ctx = canvas.getContext("2d");

        let W, H;

        const specks = [];


        function resize() {

            W = canvas.width = window.innerWidth;

            H = canvas.height = window.innerHeight;

        }


        resize();

        window.addEventListener("resize", resize);


        for (let i = 0; i < 32; i++) {

            specks.push({

                x: Math.random() * W,

                y: Math.random() * H,

                r: 0.8 + Math.random() * 2,

                v: 0.12 + Math.random() * 0.3,

                p: Math.random() * 6.28,

                s: 0.01 + Math.random() * 0.02

            });

        }


        (function draw() {

            ctx.clearRect(0, 0, W, H);


            for (const q of specks) {

                q.y -= q.v;

                q.p += q.s;

                q.x += Math.sin(q.p) * 0.3;


                if (q.y < -10) {

                    q.y = H + 10;

                    q.x = Math.random() * W;

                }


                ctx.beginPath();

                ctx.arc(q.x, q.y, q.r, 0, 6.283);

                ctx.fillStyle =
                    "rgba(244, 214, 140, " +
                    (0.25 + 0.35 * Math.abs(Math.sin(q.p * 0.7))) +
                    ")";

                ctx.shadowBlur = 10;

                ctx.shadowColor = "rgba(244, 214, 140, 0.9)";

                ctx.fill();

            }


            requestAnimationFrame(draw);

        })();

    }


    // ---------- GREEN FACTS ACCORDION ----------

    document.querySelectorAll(".accordion-trigger").forEach(
        function (button) {

            button.addEventListener("click", function () {

                const panel = button.nextElementSibling;

                const icon = button.querySelector(".accordion-icon");

                const open =
                    button.getAttribute("aria-expanded") === "true";


                button.setAttribute(
                    "aria-expanded",
                    String(!open)
                );


                if (panel) {
                    panel.hidden = open;
                }


                if (icon) {
                    icon.textContent = open ? "+" : "−";
                }

            });

        }
    );


    // ---------- GALLERY SLIDESHOW ----------

    const slides = Array.from(
        document.querySelectorAll(".gallery-item")
    ).map(function (item) {

        const image = item.querySelector("img");

        const caption = item.querySelector("figcaption");

        return {

            image: image ? image.getAttribute("src") : "",

            caption: caption ? caption.textContent : ""

        };

    });


    let current = 0;

    const slideImage = $("slideImage");

    const slideCaption = $("slideCaption");

    const slideCounter = $("slideCounter");


    function showSlide(index) {

        if (!slideImage || !slides.length) {
            return;
        }

        current = (index + slides.length) % slides.length;


        slideImage.src = slides[current].image;

        slideImage.alt = slides[current].caption;


        if (slideCaption) {
            slideCaption.textContent = slides[current].caption;
        }


        if (slideCounter) {

            slideCounter.textContent =
                (current + 1) + " / " + slides.length;

        }

    }


    if ($("previousSlide")) {

        $("previousSlide").addEventListener("click", function () {

            showSlide(current - 1);

        });

    }


    if ($("nextSlide")) {

        $("nextSlide").addEventListener("click", function () {

            showSlide(current + 1);

        });

    }


    // ---------- FILTERABLE GALLERY ----------

    const filterButtons =
        document.querySelectorAll(".filter-button");

    const galleryItems =
        document.querySelectorAll(".gallery-item");


    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const category = button.dataset.filter;


            filterButtons.forEach(function (b) {

                b.classList.remove("active");

            });


            button.classList.add("active");


            galleryItems.forEach(function (item) {

                item.hidden = !(
                    category === "all" ||
                    category === item.dataset.category
                );

            });

        });

    });


    // ---------- PHOTO LIGHTBOX ----------

    const lightbox = document.createElement("div");

    lightbox.id = "natureLightbox";


    lightbox.innerHTML =

        '<button type="button" id="closeLightbox" aria-label="Close image">&times;</button>' +

        '<img id="lightboxImage" src="" alt="">' +

        '<p id="lightboxCaption"></p>';


    body.appendChild(lightbox);


    function closeLightbox() {

        lightbox.classList.remove("show");

        body.style.overflow = "";

    }


    document.querySelectorAll(
        ".gallery-item img, #slideImage"
    ).forEach(function (image) {

        image.addEventListener("click", function () {

            $("lightboxImage").src = image.src;

            $("lightboxImage").alt = image.alt;

            $("lightboxCaption").textContent = image.alt;


            lightbox.classList.add("show");

            body.style.overflow = "hidden";

        });

    });


    $("closeLightbox").addEventListener(
        "click",
        closeLightbox
    );


    lightbox.addEventListener("click", function (e) {

        if (e.target === lightbox) {
            closeLightbox();
        }

    });


    // ---------- GREEN TIP MODAL ----------

    const tipModal = $("tipModal");


    function setTip(open) {

        if (!tipModal) {
            return;
        }

        tipModal.classList.toggle("show", open);

        tipModal.setAttribute(
            "aria-hidden",
            String(!open)
        );

    }


    if ($("openTip")) {

        $("openTip").addEventListener("click", function () {

            setTip(true);

        });

    }


    if ($("closeTip")) {

        $("closeTip").addEventListener("click", function () {

            setTip(false);

        });

    }


    if ($("modalOkay")) {

        $("modalOkay").addEventListener("click", function () {

            setTip(false);

        });

    }


    if (tipModal) {

        tipModal.addEventListener("click", function (e) {

            if (e.target === tipModal) {
                setTip(false);
            }

        });

    }


    // ---------- KEYBOARD CONTROLS ----------

    document.addEventListener("keydown", function (e) {

        if (e.key === "Escape") {

            closeLightbox();

            setTip(false);

        }

    });


    // ---------- CONTACT FORM ----------

    const form = $("contactForm");

    const formMessage = $("formMessage");


    if (form) {

        form.addEventListener("submit", function (e) {

            e.preventDefault();


            if (formMessage) {

                formMessage.textContent =
                    "Thank you! Your message has been received.";

            }


            form.reset();

        });

    }


    // ==========================================
    // ANIMATIONS
    // (runs last, so the entrance state is already set above)
    // ==========================================

    if (reduce) {
        return;
    }

    body.classList.add("anim");


    // ---------- MARK ELEMENTS THAT REVEAL ON SCROLL ----------

    const targets = [];

    function mark(selector, stagger) {

        document.querySelectorAll(selector).forEach(function (el) {

            const index = Array.from(el.parentElement.children).indexOf(el);

            el.classList.add("reveal");

            el.style.setProperty(
                "--d",
                Math.min(index * stagger, 0.45).toFixed(2) + "s"
            );

            // Clear the delay once revealed so later effects feel instant.
            el.addEventListener("animationend", function (e) {

                if (e.target === el) {
                    el.style.removeProperty("--d");
                }

            });

            targets.push(el);

        });

    }

    mark(".content-card", 0);
    mark(".sidebar", 0);
    mark(".color-item", 0.07);
    mark(".fact-item", 0.09);
    mark(".gallery-item", 0.07);
    mark("#story p", 0.1);
    mark(".form-group", 0.08);


    function startObserving() {

        if (!("IntersectionObserver" in window)) {

            targets.forEach(function (el) {
                el.classList.add("is-visible");
            });

            return;
        }

        const observer = new IntersectionObserver(function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -6% 0px"
        });

        targets.forEach(function (el) {
            observer.observe(el);
        });

    }


    // ---------- WAIT FOR THE DOOR ENTRANCE TO FINISH ----------

    function siteReady() {

        if (body.classList.contains("site-ready")) {
            return;
        }

        body.classList.add("site-ready");

        startObserving();

    }


    if (!body.classList.contains("entrance-active")) {

        siteReady();

    } else {

        const watcher = new MutationObserver(function () {

            if (!body.classList.contains("entrance-active")) {

                watcher.disconnect();

                siteReady();

            }

        });

        watcher.observe(body, {
            attributes: true,
            attributeFilter: ["class"]
        });

    }


    // ---------- HERO: SOFT PARALLAX FADE WHILE SCROLLING ----------

    const heroContent = document.querySelector(".hero-content");

    let ticking = false;

    function updateHero() {

        ticking = false;

        const y = window.scrollY;

        heroContent.style.transform =
            "translateY(" + (y * 0.18).toFixed(1) + "px)";

        heroContent.style.opacity =
            Math.max(0, 1 - y / (window.innerHeight * 0.65)).toFixed(2);

    }

    if (heroContent) {

        window.addEventListener("scroll", function () {

            if (!ticking) {

                ticking = true;

                requestAnimationFrame(updateHero);

            }

        }, { passive: true });

    }


    // ---------- NAVIGATION: HIGHLIGHT THE CURRENT SECTION ----------

    const navLinks = Array.from(
        document.querySelectorAll("#navigation a")
    );

    const spy = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                navLinks.forEach(function (link) {

                    link.classList.toggle(
                        "current",
                        link.getAttribute("href") === "#" + entry.target.id
                    );

                });

            }

        });

    }, { rootMargin: "-40% 0px -55% 0px" });

    navLinks.forEach(function (link) {

        const section = document.querySelector(link.getAttribute("href"));

        if (section) {
            spy.observe(section);
        }

    });


    // ---------- SLIDESHOW: FADE IN EACH NEW PHOTO ----------

    if (slideImage) {

        new MutationObserver(function () {

            slideImage.classList.remove("slide-fade");

            void slideImage.offsetWidth; // restart the animation

            slideImage.classList.add("slide-fade");

        }).observe(slideImage, {
            attributes: true,
            attributeFilter: ["src"]
        });

    }

});
