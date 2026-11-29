const stage = document.querySelector("#planet-stage");
const canvas = document.querySelector("#planet-canvas");

async function criar_planeta() {
    let THREE;
    try {
        THREE = await import(
            "https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js"
        );
    } catch (error) {
        console.error("Não foi possível carregar o renderizador 3D.", error);
        stage.classList.add("is-fallback");
        return;
    }

    try {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
        camera.position.set(0, 0, 6.4);

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: "low-power"
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;

        scene.add(new THREE.HemisphereLight(0xc9c1ff, 0x17142c, 1.5));

        const keyLight = new THREE.DirectionalLight(0xe4ddff, 3.2);
        keyLight.position.set(-3, 4, 5);
        scene.add(keyLight);

        const violetLight = new THREE.PointLight(0x815cff, 18, 8);
        violetLight.position.set(2.4, -1.5, 2.2);
        scene.add(violetLight);

        const cyanLight = new THREE.PointLight(0x57d9fa, 8, 6);
        cyanLight.position.set(-2.2, -1, -2);
        scene.add(cyanLight);

        const textureCanvas = document.createElement("canvas");
        textureCanvas.width = 768;
        textureCanvas.height = 384;
        const context = textureCanvas.getContext("2d");
        if (!context) {
            throw new Error("Não foi possível criar a textura do planeta.");
        }

        const ocean = context.createLinearGradient(0, 0, 0, 384);
        ocean.addColorStop(0, "#504a83");
        ocean.addColorStop(0.48, "#7771b0");
        ocean.addColorStop(1, "#373458");
        context.fillStyle = ocean;
        context.fillRect(0, 0, 768, 384);

        const land = context.createLinearGradient(0, 80, 650, 330);
        land.addColorStop(0, "#aaa1d8");
        land.addColorStop(0.52, "#827cb9");
        land.addColorStop(1, "#646b9e");
        context.fillStyle = land;
        context.strokeStyle = "rgba(212, 205, 255, 0.23)";
        context.lineWidth = 5;

        context.beginPath();
        context.moveTo(84, 105);
        context.bezierCurveTo(120, 71, 163, 83, 184, 104);
        context.bezierCurveTo(208, 112, 221, 130, 205, 147);
        context.bezierCurveTo(198, 169, 169, 171, 162, 199);
        context.bezierCurveTo(154, 227, 128, 226, 121, 201);
        context.bezierCurveTo(110, 178, 95, 169, 99, 145);
        context.bezierCurveTo(74, 134, 67, 119, 84, 105);
        context.closePath();
        context.fill();
        context.stroke();

        context.beginPath();
        context.moveTo(267, 100);
        context.bezierCurveTo(299, 82, 326, 90, 337, 109);
        context.bezierCurveTo(354, 124, 345, 141, 328, 150);
        context.bezierCurveTo(319, 170, 303, 174, 296, 194);
        context.bezierCurveTo(285, 221, 264, 214, 261, 190);
        context.bezierCurveTo(247, 171, 253, 151, 238, 137);
        context.bezierCurveTo(228, 123, 245, 108, 267, 100);
        context.closePath();
        context.fill();
        context.stroke();

        context.beginPath();
        context.moveTo(444, 105);
        context.bezierCurveTo(478, 87, 510, 93, 523, 112);
        context.bezierCurveTo(549, 119, 567, 138, 551, 154);
        context.bezierCurveTo(544, 173, 521, 171, 511, 194);
        context.bezierCurveTo(501, 215, 475, 209, 469, 189);
        context.bezierCurveTo(450, 176, 449, 155, 431, 146);
        context.bezierCurveTo(420, 132, 426, 115, 444, 105);
        context.closePath();
        context.fill();
        context.stroke();

        context.fillStyle = "rgba(195, 188, 238, 0.7)";
        context.beginPath();
        context.ellipse(374, 250, 12, 6, -0.4, 0, Math.PI * 2);
        context.ellipse(394, 263, 8, 4, 0.5, 0, Math.PI * 2);
        context.ellipse(215, 79, 10, 4, 0.2, 0, Math.PI * 2);
        context.fill();

        const planetMap = new THREE.CanvasTexture(textureCanvas);
        planetMap.colorSpace = THREE.SRGBColorSpace;
        planetMap.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

        const planetMaterial = new THREE.MeshStandardMaterial({
            map: planetMap,
            roughness: 0.72,
            metalness: 0.08,
            emissive: new THREE.Color("#201941"),
            emissiveMap: planetMap,
            emissiveIntensity: 0.12
        });
        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(0.96, 40, 28),
            planetMaterial
        );
        planet.position.set(0, 0, 0);
        scene.add(planet);

        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(1.015, 32, 24),
            new THREE.MeshBasicMaterial({
                color: 0x9384ff,
                transparent: true,
                opacity: 0.12,
                side: THREE.BackSide,
                depthWrite: false
            })
        );
        scene.add(atmosphere);

        const orbitDefinitions = [
            {
                radius: 1.48,
                rotation: [0.85, 0.2, -0.2],
                speed: 0.0028,
                planeSpeed: 0.00055,
                color: 0xb69bff
            },
            {
                radius: 1.68,
                rotation: [-0.73, 0.46, 0.55],
                speed: -0.0021,
                planeSpeed: -0.00042,
                color: 0x82c9ec
            },
            {
                radius: 1.88,
                rotation: [0.32, 1.08, 0.12],
                speed: 0.00155,
                planeSpeed: 0.00034,
                color: 0xa595e8
            }
        ];

        const animatedOrbits = [];
        const orbitGroups = [];
        orbitDefinitions.forEach(function(definition) {
            const orbit = new THREE.Group();
            orbit.rotation.set(...definition.rotation);
            scene.add(orbit);

            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(definition.radius, 0.006, 6, 112),
                new THREE.MeshBasicMaterial({
                    color: definition.color,
                    transparent: true,
                    opacity: 0.42
                })
            );
            orbit.add(ring);

            const movingSatellites = new THREE.Group();
            orbit.add(movingSatellites);
            orbitGroups.push({
                group: movingSatellites,
                radius: definition.radius
            });

            animatedOrbits.push({
                group: movingSatellites,
                plane: orbit,
                speed: definition.speed,
                planeSpeed: definition.planeSpeed
            });
        });

        const satelliteShapes = [
            () => new THREE.BoxGeometry(0.17, 0.17, 0.17),
            () => new THREE.SphereGeometry(0.105, 16, 12),
            () => new THREE.TetrahedronGeometry(0.13, 0),
            () => new THREE.OctahedronGeometry(0.13, 0),
            () => new THREE.IcosahedronGeometry(0.12, 0),
            () => new THREE.DodecahedronGeometry(0.125, 0)
        ];
        const satellitePalettes = [
            { color: 0xc3b3ff, emissive: 0x49378c },
            { color: 0x8be4f3, emissive: 0x14516b },
            { color: 0x91aef7, emissive: 0x293d7c }
        ];
        const completedColor = new THREE.Color(0x858391);
        const completedEmissive = new THREE.Color(0x24232d);
        const satellitesByTaskId = new Map();
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        function seed_for_id(id) {
            const numericId = Number(id);
            if (Number.isSafeInteger(numericId)) {
                return Math.abs(numericId);
            }

            let hash = 0;
            for (const character of String(id)) {
                hash = Math.imul(hash, 31) + character.charCodeAt(0);
            }
            return hash >>> 0;
        }

        function create_task_satellite(task) {
            const seed = seed_for_id(task.id);
            const orbitIndex = seed % orbitGroups.length;
            const orbit = orbitGroups[orbitIndex];
            const shape = satelliteShapes[seed % satelliteShapes.length];
            const palette = satellitePalettes[seed % satellitePalettes.length];
            const material = new THREE.MeshStandardMaterial({
                color: palette.color,
                emissive: palette.emissive,
                emissiveIntensity: 0.48,
                roughness: 0.34,
                metalness: 0.3
            });
            const mesh = new THREE.Mesh(shape(), material);
            const angle = (seed * goldenAngle) % (Math.PI * 2);

            mesh.userData.taskId = task.id;
            mesh.userData.activeColor = new THREE.Color(palette.color);
            mesh.userData.activeEmissive = new THREE.Color(palette.emissive);
            mesh.position.set(
                Math.cos(angle) * orbit.radius,
                Math.sin(angle) * orbit.radius,
                0
            );
            mesh.rotation.set(seed * 0.23, seed * 0.17, seed * 0.31);
            orbit.group.add(mesh);

            const satellite = { mesh: mesh, orbitIndex: orbitIndex };
            satellitesByTaskId.set(task.id, satellite);
            return satellite;
        }

        function update_task_satellite(satellite, task) {
            const { mesh } = satellite;
            const completed = task.concluida === true;
            mesh.userData.completed = completed;
            mesh.material.color.copy(
                completed ? completedColor : mesh.userData.activeColor
            );
            mesh.material.emissive.copy(
                completed ? completedEmissive : mesh.userData.activeEmissive
            );
            mesh.material.emissiveIntensity = completed ? 0.08 : 0.48;
            mesh.material.roughness = completed ? 0.72 : 0.34;
            mesh.scale.setScalar(completed ? 0.78 : 1);
        }

        function sincronizar_objetos_orbitais(tarefas) {
            const taskIds = new Set();
            tarefas.forEach(function(task) {
                taskIds.add(task.id);
            });

            for (const [taskId, satellite] of satellitesByTaskId) {
                if (!taskIds.has(taskId)) {
                    orbitGroups[satellite.orbitIndex].group.remove(satellite.mesh);
                    satellite.mesh.geometry.dispose();
                    satellite.mesh.material.dispose();
                    satellitesByTaskId.delete(taskId);
                }
            }

            tarefas.forEach(function(task) {
                let satellite = satellitesByTaskId.get(task.id);
                if (!satellite) {
                    satellite = create_task_satellite(task);
                }
                update_task_satellite(satellite, task);
            });
            renderer.render(scene, camera);
        }

        window.addEventListener("tarefas:atualizadas", function(event) {
            sincronizar_objetos_orbitais(event.detail.tarefas);
        });

        function resize() {
            const width = stage.clientWidth;
            const height = stage.clientHeight;
            if (width === 0 || height === 0) {
                return;
            }

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height, false);
            renderer.render(scene, camera);
        }

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(stage);
        resize();
        stage.classList.add("is-rendered");
        window.dispatchEvent(new Event("planeta:pronto"));

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const planetAxis = new THREE.Vector3(0, 1, 0);
        let frameId = 0;
        function animate() {
            if (document.hidden) {
                frameId = 0;
                return;
            }

            planet.rotation.y += 0.0018;
            planet.rotation.x = Math.sin(performance.now() * 0.00015) * 0.035;
            animatedOrbits.forEach(function(orbit) {
                orbit.plane.rotateOnWorldAxis(planetAxis, orbit.planeSpeed);
                orbit.group.rotation.z += orbit.speed;
            });
            renderer.render(scene, camera);
            frameId = window.requestAnimationFrame(animate);
        }

        function resumeAnimation() {
            if (!reducedMotion && !document.hidden && frameId === 0) {
                frameId = window.requestAnimationFrame(animate);
            }
        }

        document.addEventListener("visibilitychange", function() {
            if (document.hidden && frameId !== 0) {
                window.cancelAnimationFrame(frameId);
                frameId = 0;
            } else {
                resumeAnimation();
            }
        });
        resumeAnimation();
    } catch (error) {
        console.error("Não foi possível inicializar a cena 3D.", error);
        stage.classList.add("is-fallback");
    }
}

criar_planeta();
