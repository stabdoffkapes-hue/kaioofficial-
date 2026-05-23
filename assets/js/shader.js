/* =========================================================
   Шейдерный фон — тёплый, спокойный, живой
   Three.js + кастомный фрагментный шейдер на основе симплекс-шума.
   Цвета согревают: песочный, кремовый, тёплая охра, мягкий терракот.
   ========================================================= */

(function () {
    if (typeof THREE === "undefined") return;

    const canvas = document.getElementById("bg-shader");
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
        u_time:       { value: 0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_mouse:      { value: new THREE.Vector2(0.5, 0.5) },
        u_scroll:     { value: 0 },
    };

    const vertexShader = /* glsl */ `
        varying vec2 v_uv;
        void main() {
            v_uv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `;

    // Фрагментный шейдер: смесь simplex-шумовых полей даёт «дышащую» поверхность.
    // Цветовая палитра — тёплая бумага, охра, мягкий терракот.
    const fragmentShader = /* glsl */ `
        precision highp float;
        varying vec2 v_uv;
        uniform float u_time;
        uniform vec2 u_resolution;
        uniform vec2 u_mouse;
        uniform float u_scroll;

        // -------- Simplex 2D noise (Ashima Arts) --------
        vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
        vec2 mod289(vec2 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
        vec3 permute(vec3 x){ return mod289(((x*34.0)+1.0)*x); }

        float snoise(vec2 v){
            const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                               -0.577350269189626, 0.024390243902439);
            vec2 i  = floor(v + dot(v, C.yy));
            vec2 x0 = v - i + dot(i, C.xx);
            vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
            vec4 x12 = x0.xyxy + C.xxzz;
            x12.xy -= i1;
            i = mod289(i);
            vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                          + i.x + vec3(0.0, i1.x, 1.0));
            vec3 m = max(0.5 - vec3(dot(x0,x0),
                                    dot(x12.xy,x12.xy),
                                    dot(x12.zw,x12.zw)), 0.0);
            m = m*m; m = m*m;
            vec3 x = 2.0 * fract(p * C.www) - 1.0;
            vec3 h = abs(x) - 0.5;
            vec3 ox = floor(x + 0.5);
            vec3 a0 = x - ox;
            m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
            vec3 g;
            g.x  = a0.x  * x0.x  + h.x  * x0.y;
            g.yz = a0.yz * x12.xz + h.yz * x12.yw;
            return 130.0 * dot(m, g);
        }

        // Несколько октав шума для более «живой» поверхности.
        float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 5; i++) {
                v += a * snoise(p);
                p *= 2.02;
                a *= 0.5;
            }
            return v;
        }

        void main() {
            vec2 uv = v_uv;
            vec2 p = uv;
            p.x *= u_resolution.x / u_resolution.y;

            // Координаты, медленно дрейфующие во времени
            float t = u_time * 0.06;
            vec2 q = p * 1.6 + vec2(t, -t * 0.5);
            q += 0.4 * vec2(fbm(q + vec2(0.0, t)), fbm(q + vec2(5.2, -t)));

            float n = fbm(q + u_mouse * 0.4);
            n = smoothstep(-0.7, 0.9, n);

            // Тёплая палитра (бумага → охра → терракот)
            vec3 paper   = vec3(0.957, 0.933, 0.898);  // #f4eee5
            vec3 cream   = vec3(0.929, 0.851, 0.722);  // #ede4b8 -> warm cream
            vec3 ochre   = vec3(0.847, 0.659, 0.388);  // охра
            vec3 terra   = vec3(0.760, 0.314, 0.200);  // #c25033

            vec3 col = mix(paper, cream, smoothstep(0.0, 0.55, n));
            col = mix(col, ochre, smoothstep(0.45, 0.85, n) * 0.55);
            col = mix(col, terra, smoothstep(0.85, 1.0, n) * 0.25);

            // Лёгкая виньетка
            float vig = smoothstep(1.4, 0.4, length(uv - 0.5));
            col *= mix(0.92, 1.0, vig);

            // Едва заметные горизонтальные «полосы скролла», добавляют живости
            col -= 0.015 * sin((uv.y + u_scroll) * 600.0);

            gl_FragColor = vec4(col, 1.0);
        }
    `;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
    });
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    // -------- Реакция на курсор и скролл --------
    let mouseTarget = new THREE.Vector2(0.5, 0.5);
    window.addEventListener("mousemove", (e) => {
        mouseTarget.x = e.clientX / window.innerWidth;
        mouseTarget.y = 1.0 - e.clientY / window.innerHeight;
    }, { passive: true });

    let scrollVal = 0;
    window.addEventListener("scroll", () => {
        scrollVal = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    }, { passive: true });

    window.addEventListener("resize", () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    });

    const start = performance.now();
    function animate() {
        const now = performance.now();
        uniforms.u_time.value = (now - start) * 0.001;

        // Сглаживаем мышь и скролл
        uniforms.u_mouse.value.x += (mouseTarget.x - uniforms.u_mouse.value.x) * 0.04;
        uniforms.u_mouse.value.y += (mouseTarget.y - uniforms.u_mouse.value.y) * 0.04;
        uniforms.u_scroll.value += (scrollVal - uniforms.u_scroll.value) * 0.05;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
})();
