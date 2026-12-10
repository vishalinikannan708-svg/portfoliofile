
/* ==========================================
   VISHALINI Kannan - RED DIMENSION
   3D INTERACTIVE PORTFOLIO
========================================== */


/* ==========================================
   1. PRELOADER
========================================== */

window.addEventListener("load", () => {

    const preloader = document.getElementById("preloader");

    setTimeout(() => {
        if (preloader) {
            preloader.classList.add("loaded");
        }
    }, 1200);

});


/* ==========================================
   2. THREE.JS 3D BACKGROUND
========================================== */

const threeContainer = document.getElementById("three-container");

let scene;
let camera;
let renderer;
let particleSystem;
let rotatingObject;
let secondaryObject;

let mouseX = 0;
let mouseY = 0;

let targetX = 0;
let targetY = 0;

let animationFrame;

const isMobile = window.innerWidth <= 760;

const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


function create3DBackground() {

    if (!threeContainer || typeof THREE === "undefined") {
        console.warn("Three.js could not be loaded.");
        return;
    }

    // SCENE
    scene = new THREE.Scene();

    // CAMERA
    camera = new THREE.PerspectiveCamera(
        65,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.z = 8;

    // RENDERER
    renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setClearColor(0x000000, 0);

    threeContainer.appendChild(renderer.domElement);


    /* ======================================
       FLOATING PARTICLES
    ====================================== */

    const particleCount = isMobile ? 500 : 1200;

    const particleGeometry = new THREE.BufferGeometry();

    const positions = new Float32Array(
        particleCount * 3
    );

    const originalPositions = new Float32Array(
        particleCount * 3
    );

    const particleSizes = new Float32Array(
        particleCount
    );

    for (let i = 0; i < particleCount; i++) {

        const x = (Math.random() - 0.5) * 25;
        const y = (Math.random() - 0.5) * 18;
        const z = (Math.random() - 0.5) * 15;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        originalPositions[i * 3] = x;
        originalPositions[i * 3 + 1] = y;
        originalPositions[i * 3 + 2] = z;

        particleSizes[i] = Math.random() * 2 + 0.5;

    }

    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    );

    particleGeometry.setAttribute(
        "aSize",
        new THREE.BufferAttribute(particleSizes, 1)
    );


    const particleMaterial = new THREE.PointsMaterial({

        color: 0xff2038,
        size: 0.045,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false

    });


    particleSystem = new THREE.Points(
        particleGeometry,
        particleMaterial
    );

    scene.add(particleSystem);


    /* ======================================
       3D ROTATING TORUS KNOT
    ====================================== */

    const geometry = new THREE.TorusKnotGeometry(
        1.35,
        0.035,
        180,
        16,
        2,
        3
    );

    const material = new THREE.MeshBasicMaterial({

        color: 0xc10c24,
        wireframe: true,
        transparent: true,
        opacity: 0.45

    });

    rotatingObject = new THREE.Mesh(
        geometry,
        material
    );

    rotatingObject.position.set(3.5, 0.3, -2);

    rotatingObject.scale.setScalar(1.2);

    scene.add(rotatingObject);


    /* ======================================
       SECONDARY ROTATING OBJECT
    ====================================== */

    const secondGeometry = new THREE.IcosahedronGeometry(
        0.9,
        1
    );

    const secondMaterial = new THREE.MeshBasicMaterial({

        color: 0xff1a35,
        wireframe: true,
        transparent: true,
        opacity: 0.25

    });

    secondaryObject = new THREE.Mesh(
        secondGeometry,
        secondMaterial
    );

    secondaryObject.position.set(-4, -2, -3);

    scene.add(secondaryObject);


    /* ======================================
       LIGHT EFFECTS
    ====================================== */

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        0.7
    );

    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(
        0xff002b,
        2,
        20
    );

    pointLight.position.set(3, 3, 4);

    scene.add(pointLight);


    // START ANIMATION
    if (!prefersReducedMotion) {
        animate3D();
    } else {
        renderer.render(scene, camera);
    }

}


/* ==========================================
   3. 3D ANIMATION LOOP
========================================== */

function animate3D() {

    if (!renderer || !scene || !camera) return;

    animationFrame = requestAnimationFrame(animate3D);

    const time = performance.now() * 0.001;


    // SMOOTH MOUSE FOLLOW
    targetX += (mouseX - targetX) * 0.025;
    targetY += (mouseY - targetY) * 0.025;


    // CAMERA INTERACTION
    camera.position.x += (
        targetX * 0.6 - camera.position.x
    ) * 0.025;

    camera.position.y += (
        -targetY * 0.4 - camera.position.y
    ) * 0.025;

    camera.lookAt(0, 0, 0);


    // ROTATING OBJECT
    if (rotatingObject) {

        rotatingObject.rotation.x += 0.002;
        rotatingObject.rotation.y += 0.004;

        rotatingObject.position.y =
            0.3 + Math.sin(time * 0.7) * 0.3;

        rotatingObject.rotation.z =
            targetX * 0.15;

    }


    // SECONDARY OBJECT
    if (secondaryObject) {

        secondaryObject.rotation.x += 0.003;
        secondaryObject.rotation.y -= 0.004;

        secondaryObject.position.y =
            -2 + Math.sin(time) * 0.4;

    }


    // PARTICLE MOVEMENT
    if (particleSystem) {

        particleSystem.rotation.y =
            time * 0.018 + targetX * 0.03;

        particleSystem.rotation.x =
            targetY * 0.025;

        const positions =
            particleSystem.geometry.attributes.position.array;

        for (let i = 0; i < positions.length; i += 3) {

            positions[i + 1] +=
                Math.sin(time + positions[i]) * 0.0008;

        }

        particleSystem.geometry.attributes.position.needsUpdate = true;

    }


    renderer.render(scene, camera);

}


/* ==========================================
   4. MOUSE TRACKING
========================================== */

window.addEventListener("mousemove", (event) => {

    mouseX =
        (event.clientX / window.innerWidth) * 2 - 1;

    mouseY =
        (event.clientY / window.innerHeight) * 2 - 1;

});


/* ==========================================
   5. WINDOW RESIZE
========================================== */

window.addEventListener("resize", () => {

    if (!camera || !renderer) return;

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});


/* ==========================================
   6. CUSTOM CURSOR
========================================== */

const cursorDot = document.querySelector(".cursor-dot");

const cursorOutline =
    document.querySelector(".cursor-outline");

let cursorX = 0;
let cursorY = 0;

let outlineX = 0;
let outlineY = 0;


window.addEventListener("mousemove", (event) => {

    cursorX = event.clientX;
    cursorY = event.clientY;

});


function animateCursor() {

    if (!cursorDot || !cursorOutline) return;

    cursorDot.style.left = cursorX + "px";
    cursorDot.style.top = cursorY + "px";

    outlineX += (cursorX - outlineX) * 0.15;
    outlineY += (cursorY - outlineY) * 0.15;

    cursorOutline.style.left = outlineX + "px";
    cursorOutline.style.top = outlineY + "px";

    requestAnimationFrame(animateCursor);

}

if (!isMobile && !prefersReducedMotion) {
    animateCursor();
}


/* ==========================================
   7. INTERACTIVE HOVER CURSOR
========================================== */

const hoverElements = document.querySelectorAll(
    "a, button, .skill-card, .project-card, .achievement-card"
);

hoverElements.forEach((element) => {

    element.addEventListener("mouseenter", () => {

        if (cursorOutline) {
            cursorOutline.classList.add("hover");
        }

    });

    element.addEventListener("mouseleave", () => {

        if (cursorOutline) {
            cursorOutline.classList.remove("hover");
        }

    });

});


/* ==========================================
   8. MOBILE NAVIGATION
========================================== */

const menuToggle =
    document.getElementById("menuToggle");

const navLinks =
    document.getElementById("navLinks");


if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        navLinks.classList.toggle("open");

    });


    document.querySelectorAll(".nav-link").forEach((link) => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("open");

        });

    });


    document.addEventListener("click", (event) => {

        if (
            !menuToggle.contains(event.target) &&
            !navLinks.contains(event.target)
        ) {

            navLinks.classList.remove("open");

        }

    });

}


/* ==========================================
   9. ACTIVE NAVIGATION
========================================== */

const sections = document.querySelectorAll("main section");

const navigationItems =
    document.querySelectorAll(".nav-link");


const navigationObserver = new IntersectionObserver(

    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                const currentId = entry.target.id;

                navigationItems.forEach((link) => {

                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === "#" + currentId
                    );

                });

            }

        });

    },

    {
        threshold: 0.25
    }

);


sections.forEach((section) => {

    navigationObserver.observe(section);

});


/* ==========================================
   10. SCROLL REVEAL ANIMATION
========================================== */

const revealElements = document.querySelectorAll(

    ".section-heading, " +
    ".about-grid, " +
    ".skill-card, " +
    ".project-card, " +
    ".timeline-item, " +
    ".certificate-item, " +
    ".achievement-card, " +
    ".contact-content, " +
    ".contact-details"

);


revealElements.forEach((element) => {

    element.classList.add("reveal");

});


const revealObserver = new IntersectionObserver(

    (entries, observer) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.add("active");

                observer.unobserve(entry.target);

            }

        });

    },

    {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
    }

);


revealElements.forEach((element) => {

    revealObserver.observe(element);

});


/* ==========================================
   11. 3D TILT CARD INTERACTION
========================================== */

const tiltCards = document.querySelectorAll("[data-tilt]");


if (!isMobile && !prefersReducedMotion) {

    tiltCards.forEach((card) => {

        card.addEventListener("mousemove", (event) => {

            const rect = card.getBoundingClientRect();

            const x =
                event.clientX - rect.left;

            const y =
                event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX =
                ((y - centerY) / centerY) * -6;

            const rotateY =
                ((x - centerX) / centerX) * 6;

            card.style.transform = `
                perspective(1000px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                translateY(-5px)
            `;

        });


        card.addEventListener("mouseleave", () => {

            card.style.transform =
                "perspective(1000px) rotateX(0) rotateY(0) translateY(0)";

        });

    });

}


/* ==========================================
   12. SMOOTH ANCHOR SCROLL
========================================== */

document.querySelectorAll('a[href^="#"]').forEach((link) => {

    link.addEventListener("click", (event) => {

        const targetId =
            link.getAttribute("href");

        const target =
            document.querySelector(targetId);

        if (target) {

            event.preventDefault();

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

        }

    });

});


/* ==========================================
   13. INITIALIZE PORTFOLIO
========================================== */

function initializePortfolio() {

    create3DBackground();

    console.log(
        "%c VISHALINI Kannan | RED DIMENSION ",
        "background:#ed172b;color:white;font-size:16px;padding:10px;font-weight:bold;"
    );

    console.log(
        "Welcome to my interactive portfolio!"
    );

}


initializePortfolio();

/* ==========================================
   PROJECT 3D MOUSE INTERACTION
========================================== */

const projectPanels = document.querySelectorAll(
    ".project-detail-panel"
);

projectPanels.forEach((panel) => {

    panel.addEventListener("mousemove", (event) => {

        if (window.innerWidth <= 768) return;

        const rect = panel.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = ((x - centerX) / centerX) * 2.5;
        const rotateX = ((centerY - y) / centerY) * 2.5;

        panel.style.transform =
            `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

    });

    panel.addEventListener("mouseleave", () => {

        panel.style.transform = "";

    });

});

