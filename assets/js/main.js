/* ============================================
   KAIO — основные скрипты
   - Анимации при скролле
   - Мобильное меню
   - Реакция шапки
   - Анимация счётчиков
   ============================================ */

(function () {
    "use strict";

    // -- Реакция шапки на скролл --
    const header = document.querySelector(".site-header");
    if (header) {
        const onScroll = () => {
            if (window.scrollY > 8) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
    }

    // -- Мобильное меню --
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".main-nav");
    if (toggle && nav) {
        toggle.addEventListener("click", () => {
            toggle.classList.toggle("open");
            nav.classList.toggle("open");
        });

        nav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                toggle.classList.remove("open");
                nav.classList.remove("open");
            });
        });
    }

    // -- Появление элементов при скролле --
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
        );
        reveals.forEach((el) => observer.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add("visible"));
    }

    // -- Анимация счётчиков --
    const counters = document.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window && counters.length) {
        const animate = (el) => {
            const target = parseFloat(el.getAttribute("data-count"));
            const suffix = el.getAttribute("data-suffix") || "";
            const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
            const duration = 1600;
            const start = performance.now();

            const tick = (now) => {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                const value = (target * eased).toFixed(decimals);
                el.textContent = value + suffix;
                if (t < 1) requestAnimationFrame(tick);
                else el.textContent = target.toFixed(decimals) + suffix;
            };
            requestAnimationFrame(tick);
        };

        const counterObs = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animate(entry.target);
                        counterObs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.6 }
        );
        counters.forEach((el) => counterObs.observe(el));
    }

    // -- Курсорное движение для главного орба --
    const orb = document.querySelector(".orb");
    if (orb) {
        document.addEventListener("mousemove", (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 30;
            const y = (e.clientY / window.innerHeight - 0.5) * 30;
            orb.style.transform = `translate(${x}px, ${y}px)`;
        });
    }
})();
