// ==========================================================================
// 1. INITIALIZE LENIS SMOOTH SCROLL
// ==========================================================================
let lenis;
try {
    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
} catch (e) {
    console.error("Lenis smooth scroll failed to initialize", e);
}

// ==========================================================================
// 2. THREE.JS INTERACTIVE BACKGROUND (CULINARY STEAM & EMBER PARTICLES)
// ==========================================================================
const initThreeJS = () => {
    const canvas = document.getElementById('three-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Particle Geometry (Subtle Gourmet Warm Heat Vapor)
    const particlesCount = 80;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);
    const sizes = new Float32Array(particlesCount);

    const colorChoices = [
        new THREE.Color('#c2410c'), // Warm copper
        new THREE.Color('#0f766e'), // Soft herb green
        new THREE.Color('#d97706'), // Gold saffron
    ];

    for (let i = 0; i < particlesCount; i++) {
        // Positions (spread particles across screen)
        positions[i * 3] = (Math.random() - 0.5) * 60;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

        // Colors
        const choice = colorChoices[Math.floor(Math.random() * colorChoices.length)];
        colors[i * 3] = choice.r;
        colors[i * 3 + 1] = choice.g;
        colors[i * 3 + 2] = choice.b;

        // Random sizes
        sizes[i] = Math.random() * 1.5 + 0.3;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Create a circular glowing particle texture programmatically
    const createParticleTexture = () => {
        const c = document.createElement('canvas');
        c.width = 16;
        c.height = 16;
        const ctx = c.getContext('2d');
        const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
        return new THREE.CanvasTexture(c);
    };

    const material = new THREE.PointsMaterial({
        size: 0.6, // Incredibly small and minimal
        vertexColors: true,
        transparent: true,
        opacity: 0.12, // Barely visible heat wave
        blending: THREE.NormalBlending,
        depthWrite: false,
        map: createParticleTexture()
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);

    // Track mouse coordinates to apply interactive swirl
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * -2;
    });

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Animation Loop
    const animate = () => {
        requestAnimationFrame(animate);

        // Smooth mouse follow
        targetX += (mouseX - targetX) * 0.05;
        targetY += (mouseY - targetY) * 0.05;

        particleSystem.rotation.y = targetX * 0.15;
        particleSystem.rotation.x = -targetY * 0.15;

        // Slowly float particles upwards
        const positionsArray = geometry.attributes.position.array;
        for (let i = 0; i < particlesCount; i++) {
            // y coordinate increases
            positionsArray[i * 3 + 1] += 0.02 + (Math.random() * 0.02);
            
            // Subtle horizontal drift
            positionsArray[i * 3] += Math.sin(Date.now() * 0.001 + i) * 0.005;

            // Reset when floating out of bounds
            if (positionsArray[i * 3 + 1] > 30) {
                positionsArray[i * 3 + 1] = -30;
                positionsArray[i * 3] = (Math.random() - 0.5) * 60;
            }
        }
        geometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
    };

    animate();
};

// Run Three.js
initThreeJS();

// ==========================================================================
// 3. GSAP ELEMENT INTERACTIVE ANIMATIONS
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Lucide Icon registration
    lucide.createIcons();

    // 3A. Hero elements entrance
    const heroTimeline = gsap.timeline({ defaults: { ease: 'power4.out', duration: 1 } });
    
    heroTimeline
        .from('.hero-title', { y: 60, opacity: 0, delay: 0.2 })
        .from('.tagline-badge', { scale: 0.8, opacity: 0 }, '-=0.8')
        .from('.hero-subtitle', { y: 30, opacity: 0 }, '-=0.7')
        .from('.hero-cta-group .btn', { y: 20, opacity: 0, stagger: 0.15 }, '-=0.6')
        .from('.scroll-indicator', { opacity: 0, y: -10 }, '-=0.2');

    // 3B. Float floating ingredients in background continuously
    gsap.to('.ing-1', { y: 25, x: 10, rotation: 15, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.ing-2', { y: -20, x: -15, rotation: -20, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.ing-3', { y: 30, x: -8, rotation: 35, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.ing-4', { y: -15, x: 20, rotation: -10, duration: 5.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.ing-5', { y: 18, x: -12, rotation: 18, duration: 6.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });

    // 3C. ScrollTrigger fade-ins for sections
    gsap.from('#workspace .section-header', {
        scrollTrigger: {
            trigger: '#workspace',
            start: 'top 80%',
            toggleActions: 'play none none none'
        },
        y: 40,
        opacity: 0,
        duration: 0.8
    });

    gsap.from('#workspace .workspace-grid', {
        scrollTrigger: {
            trigger: '.workspace-grid',
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2
    });

    gsap.from('#history-section .section-header', {
        scrollTrigger: {
            trigger: '#history-section',
            start: 'top 80%',
            toggleActions: 'play none none none'
        },
        y: 40,
        opacity: 0,
        duration: 0.8
    });

    gsap.from('.history-wrapper', {
        scrollTrigger: {
            trigger: '.history-wrapper',
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        y: 40,
        opacity: 0,
        duration: 1
    });

    // 3D. Hook scroll CTA and navbar buttons (Smooth scrolling for all anchor links)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = anchor.getAttribute('href');
            const target = document.querySelector(targetId);
            if (target) {
                if (lenis) {
                    lenis.scrollTo(target);
                } else {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
});

// ==========================================================================
// 4. PARSER FLOW, EVENTS & REST INTEGRATIONS
// ==========================================================================
const pizzaText = `So, last night I made this amazing homemade thin-crust pizza! Total prep takes about 20 mins to get the dough rolled out and everything, and then it bakes in a super hot oven for around 12 minutes. My fitness tracker says it comes out to around 850 calories total for the entire pie. You'll need 2 cups of all-purpose flour, a single packet of active dry yeast, maybe 1 tablespoon of olive oil, a pinch of salt, and about 3/4 cup of warm water for the base. For toppings, grab 1 cup of shredded mozzarella and a half cup of marinara sauce. First, dissolve the yeast in warm water and let it sit for 5 mins. Then mix in the flour, salt, and olive oil, and knead it until smooth. Next, roll it out onto a baking sheet, spread the marinara sauce evenly, throw the cheese on top, and bake until golden brown! Pretty straightforward, totally an easy recipe for beginners.`;

const cakeText = `Grandma's secret chocolate fudge cake is crazy good but a total calorie bomb—clocking in at 2400 calories for the whole pan! It takes roughly 15 minutes to whip up the batter, and then you leave it in the oven to bake at 350 degrees for 35 minutes. Make sure you have 2 cups of sugar, 1 and 3/4 cups of flour, 3/4 cup of cocoa powder, 2 large eggs, 1 cup of milk, and a cup of boiling water to make it extra moist. Put everything except the boiling water into a large bowl and beat it for two minutes. Gently stir in the boiling water by hand (the batter will be super thin, don't panic!). Pour it straight into a greased cake pan and bake it until a toothpick inserted in the center comes out clean. It's a bit messy, so I'd say it's a Medium difficulty level project.`;

// DOM Cache
const recipeInput = document.getElementById('recipe-input');
const charCounter = document.getElementById('char-counter');
const clearBtn = document.getElementById('clear-input');
const parseBtn = document.getElementById('parse-btn');
const samplePizzaBtn = document.getElementById('sample-pizza');
const sampleCakeBtn = document.getElementById('sample-cake');

// Output States DOM Cache
const placeholderState = document.getElementById('output-placeholder');
const loaderState = document.getElementById('output-loader');
const recipeState = document.getElementById('output-recipe');
const errorState = document.getElementById('output-error');
const errorMessage = document.getElementById('error-message');
const retryBtn = document.getElementById('retry-btn');

// Recipe card components
const recipeNameDisplay = document.getElementById('recipe-name-display');
const difficultyBadge = document.getElementById('recipe-difficulty-badge');
const prepTimeDisplay = document.getElementById('prep-time-display');
const cookTimeDisplay = document.getElementById('cook-time-display');
const caloriesDisplay = document.getElementById('calories-display');
const ingredientsList = document.getElementById('ingredients-list');
const instructionsList = document.getElementById('instructions-list');
const copyJsonBtn = document.getElementById('copy-json-btn');

// Timeline
const historyTimeline = document.getElementById('history-timeline');
const historyCountText = document.getElementById('history-count-text');

let lastParsedJSON = null;
let cachedHistory = []; // Stored local logs

// 4A. Textarea interactions
const updateTextareaFooter = () => {
    const len = recipeInput.value.length;
    charCounter.textContent = `${len} / 2000 characters`;
};

recipeInput.addEventListener('input', updateTextareaFooter);

clearBtn.addEventListener('click', () => {
    recipeInput.value = '';
    updateTextareaFooter();
    removeActiveSampleStates();
});

// 4B. Sample Selection Logic
const removeActiveSampleStates = () => {
    samplePizzaBtn.classList.remove('active');
    sampleCakeBtn.classList.remove('active');
};

samplePizzaBtn.addEventListener('click', () => {
    removeActiveSampleStates();
    samplePizzaBtn.classList.add('active');
    recipeInput.value = pizzaText;
    updateTextareaFooter();
});

sampleCakeBtn.addEventListener('click', () => {
    removeActiveSampleStates();
    sampleCakeBtn.classList.add('active');
    recipeInput.value = cakeText;
    updateTextareaFooter();
});

// 4C. State Manager
const showState = (stateElement) => {
    [placeholderState, loaderState, recipeState, errorState].forEach(el => el.classList.remove('active'));
    stateElement.classList.add('active');
};

// 4D. Rendering structured recipe
const renderRecipeCard = (recipeData) => {
    lastParsedJSON = recipeData;
    recipeNameDisplay.textContent = recipeData.recipe_name || "Untitled Dish";
    
    // Difficulty
    const diff = (recipeData.difficulty_level || "Easy").toLowerCase();
    difficultyBadge.textContent = recipeData.difficulty_level || "Easy";
    difficultyBadge.className = `badge-difficulty ${diff}`;
    
    // Meta Info
    prepTimeDisplay.textContent = `${recipeData.prep_time_mins || 0} mins`;
    cookTimeDisplay.textContent = `${recipeData.cook_time_mins || 0} mins`;
    caloriesDisplay.textContent = `${recipeData.calories || 0} kcal`;

    // Ingredients Checklist
    ingredientsList.innerHTML = '';
    if (recipeData.ingredients && recipeData.ingredients.length > 0) {
        recipeData.ingredients.forEach(ingredient => {
            const li = document.createElement('li');
            li.textContent = ingredient;
            li.addEventListener('click', () => {
                li.classList.toggle('checked');
            });
            ingredientsList.appendChild(li);
        });
    } else {
        ingredientsList.innerHTML = '<li>No ingredients extracted</li>';
    }

    // Steps
    instructionsList.innerHTML = '';
    if (recipeData.instructions && recipeData.instructions.length > 0) {
        recipeData.instructions.forEach(step => {
            const li = document.createElement('li');
            li.textContent = step;
            instructionsList.appendChild(li);
        });
    } else {
        instructionsList.innerHTML = '<li>No instructions extracted</li>';
    }

    // Refresh icons
    lucide.createIcons();
    showState(recipeState);
};

// 4E. Callbacks to Parser backend
const parseRecipeText = async () => {
    const text = recipeInput.value.trim();
    if (!text) {
        alert("Please input or paste some recipe text first!");
        return;
    }

    showState(loaderState);
    
    // Smooth scroll down to output panel so they see the pot boiling
    if (lenis && window.innerWidth > 968) {
        lenis.scrollTo(document.querySelector('.output-panel'));
    }

    try {
        const response = await fetch('/api/parse', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            const errBody = await response.json();
            throw new Error(errBody.detail || "Server error occurred during parsing");
        }

        const data = await response.json();
        renderRecipeCard(data);
        
        // Refresh Timeline
        await fetchHistory();
    } catch (e) {
        console.error(e);
        errorMessage.textContent = e.message || "Failed to query the AI parser pipeline. Check terminal/Ollama status.";
        showState(errorState);
    }
};

parseBtn.addEventListener('click', parseRecipeText);
retryBtn.addEventListener('click', parseRecipeText);

// 4F. Copy JSON function
copyJsonBtn.addEventListener('click', () => {
    if (!lastParsedJSON) return;
    navigator.clipboard.writeText(JSON.stringify(lastParsedJSON, null, 4))
        .then(() => {
            const originalHTML = copyJsonBtn.innerHTML;
            copyJsonBtn.innerHTML = '<i data-lucide="check" style="color:var(--difficulty-easy)"></i>';
            lucide.createIcons();
            setTimeout(() => {
                copyJsonBtn.innerHTML = originalHTML;
                lucide.createIcons();
            }, 2000);
        })
        .catch(err => {
            console.error("Could not copy JSON", err);
        });
});

// ==========================================================================
// 5. HISTORY MANAGEMENT
// ==========================================================================
const fetchHistory = async () => {
    try {
        const response = await fetch('/api/history');
        if (response.ok) {
            cachedHistory = await response.json();
            renderHistoryTimeline(cachedHistory);
        }
    } catch (e) {
        console.error("Failed to load recipe history timeline", e);
    }
};

const renderHistoryTimeline = (historyList) => {
    historyCountText.textContent = `${historyList.length} Recipe${historyList.length === 1 ? '' : 's'} Saved`;
    
    if (historyList.length === 0) {
        historyTimeline.innerHTML = `
            <div class="timeline-empty">
                <i data-lucide="inbox" class="icon-lg"></i>
                <p>No records found. Parse your first recipe above to start logging!</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    historyTimeline.innerHTML = '';
    
    historyList.forEach((recipe, index) => {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        // Get dynamic diff class
        const diff = (recipe.difficulty_level || "Easy").toLowerCase();
        
        item.innerHTML = `
            <div class="history-item-left">
                <div class="history-item-title">${recipe.recipe_name}</div>
                <div class="history-item-meta">
                    <span><i data-lucide="clock" style="width:14px;height:14px;"></i> Prep: ${recipe.prep_time_mins}m</span>
                    <span><i data-lucide="flame" style="width:14px;height:14px;"></i> Cook: ${recipe.cook_time_mins}m</span>
                    <span><i data-lucide="activity" style="width:14px;height:14px;"></i> Calories: ${recipe.calories} kcal</span>
                </div>
            </div>
            <span class="badge-difficulty ${diff}">${recipe.difficulty_level}</span>
        `;
        
        // Click timeline card to load past parse results instantly
        item.addEventListener('click', () => {
            renderRecipeCard(recipe);
            // Put recipe text placeholder back or clear input
            recipeInput.value = `### ${recipe.recipe_name}\nIngredients: ${recipe.ingredients.join(', ')}\nDifficulty: ${recipe.difficulty_level}`;
            updateTextareaFooter();
            removeActiveSampleStates();
            
            // Scroll to the showcase card
            if (lenis) {
                lenis.scrollTo(document.querySelector('.output-panel'));
            }
        });
        
        historyTimeline.appendChild(item);
    });
    
    lucide.createIcons();
};

// Initial History Fetch on page load
fetchHistory();
