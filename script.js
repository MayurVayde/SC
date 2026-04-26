document.addEventListener('DOMContentLoaded', () => {

    // ---- 1. Lenis Smooth Scrolling ----
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // ---- 2. Initialize Three.js WebGL Particle Background ----
    const canvas = document.getElementById('webgl-canvas');
    if (canvas && typeof THREE !== 'undefined') {
        const scene = new THREE.Scene();
        
        // Camera
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 300;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Particle Geometry
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 3000;
        const posArray = new Float32Array(particlesCount * 3);

        for(let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 1000;
        }
        
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

        // Particle Material - Gold
        const particlesMaterial = new THREE.PointsMaterial({
            size: 2.5,
            color: 0xD4AF37,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        // Particle Mesh
        const particleMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particleMesh);

        // Three.js Mouse Interaction
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;

        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX - windowHalfX);
            mouseY = (event.clientY - windowHalfY);
        });

        // Handle Window Resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Three.js Animation Loop
        const clock = new THREE.Clock();

        function renderThreeJS() {
            const elapsedTime = clock.getElapsedTime();

            // Rotate particle network
            particleMesh.rotation.y = elapsedTime * 0.05;
            particleMesh.rotation.x = elapsedTime * 0.02;

            // Smoothly follow mouse
            targetX = mouseX * 0.001;
            targetY = mouseY * 0.001;

            particleMesh.rotation.y += 0.05 * (targetX - particleMesh.rotation.y);
            particleMesh.rotation.x += 0.05 * (targetY - particleMesh.rotation.x);

            renderer.render(scene, camera);
            requestAnimationFrame(renderThreeJS);
        }
        renderThreeJS();

        // Link Scrolling to Camera Position for Parallax
        window.addEventListener('scroll', () => {
            camera.position.z = 300 + (window.scrollY * -0.05);
            particleMesh.position.y = window.scrollY * 0.02;
        });
    }

    // ---- 3. Sticky Navbar & Footer Year ----
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // ---- 4. Scroll Reveal Animations ----
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // ---- 5. 3D Tilt Effect on Mouse Move ----
    const cards = document.querySelectorAll('.card-3d');

    cards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const cardRect = this.getBoundingClientRect();
            
            // Calculate mouse position relative to card center
            const cardCenterX = cardRect.left + cardRect.width / 2;
            const cardCenterY = cardRect.top + cardRect.height / 2;
            
            const mX = e.clientX - cardCenterX;
            const mY = e.clientY - cardCenterY;
            
            // Calculate rotation limits (-maxRotation to maxRotation)
            const maxRotation = 15; // Set max tilt angle (degrees)
            
            // Invert Y axis for natural tilt feel, X axis follows the mouse
            const rotateY = (mX / (cardRect.width / 2)) * maxRotation;
            const rotateX = -(mY / (cardRect.height / 2)) * maxRotation;

            // Apply transform via requestAnimationFrame for performance
            requestAnimationFrame(() => {
                this.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
        });

        card.addEventListener('mouseleave', function() {
            requestAnimationFrame(() => {
                this.style.transform = 'rotateX(0deg) rotateY(0deg)';
            });
        });
    });
});
