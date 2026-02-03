// Three.js Space Scene
let scene, camera, renderer, earth, airplane, stars;
let airplaneAngle = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    init3DScene();
    initScrollEffects();
    initModuleNavigation();
    animateScene();
});

// Create 3D Space Scene with Earth and Airplane
function init3DScene() {
    const canvas = document.getElementById('space-canvas');
    if (!canvas) return;

    // Scene setup
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    camera.position.z = 15;

    // Create Earth
    const earthGeometry = new THREE.SphereGeometry(5, 64, 64);
    const earthMaterial = new THREE.MeshPhongMaterial({
        map: createEarthTexture(),
        bumpMap: createEarthTexture(),
        bumpScale: 0.05,
        specular: new THREE.Color(0x333333),
        shininess: 10
    });
    earth = new THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earth);

    // Atmosphere glow
    const glowGeometry = new THREE.SphereGeometry(5.3, 64, 64);
    const glowMaterial = new THREE.ShaderMaterial({
        uniforms: {
            c: { value: 0.3 },
            p: { value: 4.5 }
        },
        vertexShader: `
            varying vec3 vNormal;
            void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float c;
            uniform float p;
            varying vec3 vNormal;
            void main() {
                float intensity = pow(c - dot(vNormal, vec3(0.0, 0.0, 1.0)), p);
                gl_FragColor = vec4(0.05, 0.65, 0.93, 1.0) * intensity;
            }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);

    // Create stars
    const starsGeometry = new THREE.BufferGeometry();
    const starCount = 2000;
    const positions = new Float32Array(starCount * 3);
    
    for (let i = 0; i < starCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 200;
    }
    
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8
    });
    stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Create airplane (simple cone shape)
    const airplaneGeometry = new THREE.ConeGeometry(0.3, 1, 8);
    const airplaneMaterial = new THREE.MeshPhongMaterial({
        color: 0x0ea5e9,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.3
    });
    airplane = new THREE.Mesh(airplaneGeometry, airplaneMaterial);
    scene.add(airplane);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1);
    sunLight.position.set(10, 5, 5);
    scene.add(sunLight);

    const pointLight = new THREE.PointLight(0x0ea5e9, 0.5, 100);
    pointLight.position.set(0, 0, 10);
    scene.add(pointLight);

    // Handle resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// Create procedural Earth texture
function createEarthTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Ocean
    const oceanGradient = ctx.createLinearGradient(0, 0, 0, 512);
    oceanGradient.addColorStop(0, '#1e3a8a');
    oceanGradient.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, 0, 1024, 512);

    // Continents (simplified shapes)
    ctx.fillStyle = '#22c55e';
    
    // North America
    ctx.beginPath();
    ctx.ellipse(200, 180, 80, 100, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // South America
    ctx.beginPath();
    ctx.ellipse(280, 350, 50, 90, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Europe/Africa
    ctx.beginPath();
    ctx.ellipse(520, 250, 70, 120, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Asia
    ctx.beginPath();
    ctx.ellipse(750, 200, 120, 80, 0, 0, Math.PI * 2);
    ctx.fill();

    // Australia
    ctx.beginPath();
    ctx.ellipse(850, 380, 40, 35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 30; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 512;
        const radius = Math.random() * 40 + 20;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
}

// Animate the 3D scene
function animateScene() {
    requestAnimationFrame(animateScene);

    // Rotate Earth slowly
    earth.rotation.y += 0.001;

    // Orbit airplane around Earth
    airplaneAngle += 0.01;
    const radius = 8;
    airplane.position.x = Math.cos(airplaneAngle) * radius;
    airplane.position.y = Math.sin(airplaneAngle * 0.5) * 2;
    airplane.position.z = Math.sin(airplaneAngle) * radius;

    // Point airplane in direction of movement
    const nextX = Math.cos(airplaneAngle + 0.1) * radius;
    const nextZ = Math.sin(airplaneAngle + 0.1) * radius;
    airplane.lookAt(nextX, airplane.position.y, nextZ);

    // Rotate airplane to face forward
    airplane.rotation.x = Math.PI / 2;

    // Subtle star rotation
    stars.rotation.y += 0.0002;

    renderer.render(scene, camera);
}

// Scroll Effects
function initScrollEffects() {
    const airplaneIndicator = document.querySelector('.airplane-indicator');
    const moduleBlocks = document.querySelectorAll('.module-block');
    
    // Update airplane position based on scroll
    window.addEventListener('scroll', () => {
        const scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
        const newTop = 100 + (scrollPercent * (window.innerHeight - 200));
        airplaneIndicator.style.top = `${newTop}px`;

        // Activate modules based on scroll position
        updateActiveModule();
    });

    // Observer for module blocks
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.3
    });

    moduleBlocks.forEach(block => observer.observe(block));
}

// Module Navigation
function initModuleNavigation() {
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const moduleBlocks = document.querySelectorAll('.module-block');

    sidebarItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            const targetBlock = moduleBlocks[index];
            if (targetBlock) {
                targetBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    });

    // Update active sidebar item on scroll
    window.addEventListener('scroll', updateActiveModule);
}

function updateActiveModule() {
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const moduleBlocks = document.querySelectorAll('.module-block');
    const scrollPosition = window.scrollY + window.innerHeight / 2;

    let activeIndex = 0;
    
    moduleBlocks.forEach((block, index) => {
        const blockTop = block.offsetTop;
        const blockBottom = blockTop + block.offsetHeight;
        
        if (scrollPosition >= blockTop && scrollPosition < blockBottom) {
            activeIndex = index;
        }
    });

    sidebarItems.forEach((item, index) => {
        if (index === activeIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Smooth scroll for CTA buttons
document.querySelectorAll('.cta-button').forEach(button => {
    button.addEventListener('click', () => {
        const modulesSection = document.querySelector('.modules-section');
        if (modulesSection) {
            modulesSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Add parallax effect to Earth based on mouse movement
document.addEventListener('mousemove', (e) => {
    if (!earth) return;
    
    const mouseX = (e.clientX / window.innerWidth) - 0.5;
    const mouseY = (e.clientY / window.innerHeight) - 0.5;
    
    earth.rotation.y += mouseX * 0.005;
    earth.rotation.x += mouseY * 0.005;
});

// Interactive demo enhancements
setTimeout(() => {
    // Animate flight cards
    const flightItems = document.querySelectorAll('.flight-item');
    flightItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                item.style.transition = 'all 0.5s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, 50);
        }, index * 200);
    });

    // Animate request cards
    const requestItems = document.querySelectorAll('.request-item');
    requestItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            setTimeout(() => {
                item.style.transition = 'all 0.5s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, 50);
        }, index * 150);
    });

    // Animate monitor rows
    const monitorRows = document.querySelectorAll('.monitor-row');
    monitorRows.forEach((row, index) => {
        setTimeout(() => {
            row.style.opacity = '0';
            row.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                row.style.transition = 'all 0.5s ease';
                row.style.opacity = '1';
                row.style.transform = 'translateX(0)';
            }, 50);
        }, index * 100);
    });
}, 1000);

// Animate chat bubbles in kiosk
const chatBubbles = document.querySelectorAll('.chat-bubble');
chatBubbles.forEach((bubble, index) => {
    bubble.style.opacity = '0';
    setTimeout(() => {
        bubble.style.transition = 'all 0.5s ease';
        bubble.style.opacity = '1';
    }, 500 + (index * 800));
});

// Add pulsing effect to live indicators
setInterval(() => {
    const liveIndicators = document.querySelectorAll('.status-indicator');
    liveIndicators.forEach(indicator => {
        indicator.style.opacity = '0.5';
        setTimeout(() => {
            indicator.style.transition = 'opacity 0.3s ease';
            indicator.style.opacity = '1';
        }, 300);
    });
}, 2000);
