/* =========================================================
   Главный сценарий: курсор, прелоадер, сплит-текст,
   плавные появления, часы в шапке, плавный скролл по якорям.
   ========================================================= */

(function () {
    "use strict";

    // ---------- Прелоадер ----------
    const loader = document.getElementById("loader");
    const num = document.getElementById("loader-num");
    if (loader && num) {
        let n = 0;
        const tick = () => {
            n += Math.random() * 7 + 2;
            if (n >= 100) n = 100;
            num.textContent = String(Math.floor(n)).padStart(2, "0");
            if (n < 100) {
                setTimeout(tick, 60);
            } else {
                setTimeout(() => loader.classList.add("done"), 500);
            }
        };
        setTimeout(tick, 200);
    }

    // ---------- Кастомный курсор ----------
    const cursor = document.querySelector(".cursor");
    if (cursor && window.matchMedia("(pointer: fine)").matches) {
        let mx = window.innerWidth / 2;
        let my = window.innerHeight / 2;
        let cx = mx, cy = my;

        document.addEventListener("mousemove", (e) => {
            mx = e.clientX;
            my = e.clientY;
        });

        const render = () => {
            cx += (mx - cx) * 0.18;
            cy += (my - cy) * 0.18;
            cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
            requestAnimationFrame(render);
        };
        render();

        document.querySelectorAll("a, button, .m-card, .quote, .t-item").forEach((el) => {
            el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
            el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
        });
    }

    // ---------- Сплит-текст по символам ----------
    document.querySelectorAll("[data-split]").forEach((el) => {
        const text = el.textContent;
        el.textContent = "";
        let idx = 0;
        for (const ch of text) {
            const span = document.createElement("span");
            span.className = "char";
            span.textContent = ch === " " ? "\u00A0" : ch;
            span.style.setProperty("--i", idx++);
            el.appendChild(span);
        }
    });

    // ---------- Появление при скролле ----------
    const reveals = document.querySelectorAll(".reveal, .section-title, .final-title, .hero-title");
    if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
        );
        reveals.forEach((el) => obs.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add("visible"));
    }

    // Hero видим сразу
    const heroTitle = document.querySelector(".hero-title");
    if (heroTitle) heroTitle.classList.add("visible");

    // ---------- Карточки memory: координата мыши для радиального свечения ----------
    document.querySelectorAll(".m-card").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const r = card.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 100;
            const y = ((e.clientY - r.top) / r.height) * 100;
            card.style.setProperty("--mx", x + "%");
            card.style.setProperty("--my", y + "%");
        });
    });

    // ---------- Часы в шапке ----------
    const timeEl = document.getElementById("time");
    if (timeEl) {
        const updateTime = () => {
            const d = new Date();
            const hh = String(d.getHours()).padStart(2, "0");
            const mm = String(d.getMinutes()).padStart(2, "0");
            timeEl.textContent = `${hh}:${mm}`;
        };
        updateTime();
        setInterval(updateTime, 30 * 1000);
    }

    // ---------- Плавный скролл по якорям ----------
    document.querySelectorAll("[data-link]").forEach((link) => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || !href.startsWith("#")) return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
})();
