const starfield = document.querySelector("#starfield");
const starContext = starfield.getContext("2d");

if (starContext) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let stars = [];
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    const focalLength = 420;

    function createStar(initial = false) {
        const z = initial ? Math.random() * 1000 + 1 : 1000;
        return {
            x: (Math.random() - 0.5) * width * z / focalLength,
            y: (Math.random() - 0.5) * height * z / focalLength,
            z,
            size: Math.random() * 1.35 + 0.25,
            speed: Math.random() * 0.9 + 0.25,
            phase: Math.random() * Math.PI * 2,
            twinkleSpeed: Math.random() * 0.018 + 0.006
        };
    }

    function resizeStarfield() {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        starfield.width = Math.round(width * pixelRatio);
        starfield.height = Math.round(height * pixelRatio);
        starfield.style.width = `${width}px`;
        starfield.style.height = `${height}px`;
        starContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        const density = width < 600 ? 150 : 280;
        stars = Array.from({ length: density }, function() {
            return createStar(true);
        });
    }

    function updatePointer(event) {
        pointer.targetX = (event.clientX / width - 0.5) * 18;
        pointer.targetY = (event.clientY / height - 0.5) * 18;
    }

    function drawStarfield(time) {
        starContext.clearRect(0, 0, width, height);

        pointer.x += (pointer.targetX - pointer.x) * 0.025;
        pointer.y += (pointer.targetY - pointer.y) * 0.025;

        const darkTheme = document.body.dataset.theme === "dark";
        const starColor = darkTheme ? "210, 220, 255" : "91, 73, 145";

        stars.forEach(function(star) {
            if (!reducedMotion.matches) {
                star.z -= star.speed * 0.22;
                star.phase += star.twinkleSpeed;
            }

            if (star.z < 1) {
                Object.assign(star, createStar(false));
                star.z = 1000;
            }

            const perspective = focalLength / star.z;
            const screenX = width / 2 + star.x * perspective + pointer.x * (1 - star.z / 1000);
            const screenY = height / 2 + star.y * perspective + pointer.y * (1 - star.z / 1000);

            if (screenX < -20 || screenX > width + 20 || screenY < -20 || screenY > height + 20) {
                Object.assign(star, createStar(false));
                return;
            }

            const twinkle = 0.45 + (Math.sin(star.phase + time * 0.001) + 1) * 0.275;
            const depthSize = star.size * (1 - star.z / 1000) * 1.8 + 0.35;
            starContext.beginPath();
            starContext.fillStyle = `rgba(${starColor}, ${twinkle})`;
            starContext.arc(screenX, screenY, depthSize, 0, Math.PI * 2);
            starContext.fill();

            if (depthSize > 1.25) {
                starContext.beginPath();
                starContext.fillStyle = `rgba(${starColor}, ${twinkle * 0.16})`;
                starContext.arc(screenX, screenY, depthSize * 2.8, 0, Math.PI * 2);
                starContext.fill();
            }
        });

        if (!reducedMotion.matches) {
            animationFrame = window.requestAnimationFrame(drawStarfield);
        }
    }

    function startStarfield() {
        window.cancelAnimationFrame(animationFrame);
        drawStarfield(performance.now());
    }

    resizeStarfield();
    window.addEventListener("resize", resizeStarfield);
    window.addEventListener("pointermove", updatePointer, { passive: true });
    document.documentElement.style.setProperty("background", "transparent");
    startStarfield();
}
