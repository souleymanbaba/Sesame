// Gestion du stockage local (simulation d'une base de données)
const storage = {
    users: JSON.parse(localStorage.getItem('sesame_users') || '{}'),
    
    saveUser(username, pattern) {
        this.users[username] = pattern;
        localStorage.setItem('sesame_users', JSON.stringify(this.users));
    },
    
    getUser(username) {
        return this.users[username] || null;
    }
};

// Classe pour gérer le dessin sur canvas
class PatternDrawer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.points = [];
        this.path = [];
        
        this.setupCanvas();
        this.setupEventListeners();
    }
    
    setupCanvas() {
        // Configuration initiale du style de dessin
        this.ctx.strokeStyle = '#667eea';
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        // Fonction pour initialiser la taille du canvas
        const initCanvasSize = () => {
            const rect = this.canvas.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                // Si le canvas n'est pas encore rendu, réessayer plus tard
                setTimeout(initCanvasSize, 50);
                return;
            }
            
            const dpr = window.devicePixelRatio || 1;
            const displayWidth = rect.width;
            const displayHeight = rect.height;
            
            // Définir la taille interne du canvas
            this.canvas.width = displayWidth * dpr;
            this.canvas.height = displayHeight * dpr;
            
            // Définir la taille d'affichage
            this.canvas.style.width = displayWidth + 'px';
            this.canvas.style.height = displayHeight + 'px';
            
            // Mettre à l'échelle le contexte pour correspondre à la résolution
            this.ctx.scale(dpr, dpr);
            
            // Réappliquer les styles après le scale
            this.ctx.strokeStyle = '#667eea';
            this.ctx.lineWidth = 4;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
        };
        
        // Initialiser immédiatement ou après un court délai
        if (document.readyState === 'complete') {
            initCanvasSize();
        } else {
            setTimeout(initCanvasSize, 100);
        }
    }
    
    setupEventListeners() {
        // Souris
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseleave', () => this.stopDrawing());
        
        // Tactile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startDrawing(e.touches[0]);
        });
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.draw(e.touches[0]);
        });
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopDrawing();
        });
    }
    
    getCanvasCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        // Le contexte est mis à l'échelle par dpr, donc on utilise directement les coordonnées relatives
        // Mais on doit tenir compte du fait que le canvas interne est plus grand
        const x = (e.clientX - rect.left);
        const y = (e.clientY - rect.top);
        return { x, y };
    }
    
    startDrawing(e) {
        this.isDrawing = true;
        const coords = this.getCanvasCoordinates(e);
        this.points = [coords];
        this.path = [coords];
        this.ctx.beginPath();
        this.ctx.moveTo(coords.x, coords.y);
        
        // Masquer l'overlay
        this.canvas.parentElement.classList.add('has-drawing');
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        
        const coords = this.getCanvasCoordinates(e);
        this.points.push(coords);
        this.path.push(coords);
        
        this.ctx.lineTo(coords.x, coords.y);
        this.ctx.stroke();
    }
    
    stopDrawing() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.updateButtonState();
            // Mettre à jour aussi le bouton d'inscription si nécessaire
            if (this.canvas.id === 'signup-canvas') {
                updateRegisterButton();
            }
        }
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.points = [];
        this.path = [];
        this.canvas.parentElement.classList.remove('has-drawing');
        this.updateButtonState();
        // Mettre à jour aussi le bouton d'inscription si nécessaire
        if (this.canvas.id === 'signup-canvas') {
            updateRegisterButton();
        }
    }
    
    getPattern() {
        if (this.points.length === 0) return null;
        
        // Normaliser les points pour la comparaison
        return this.normalizePattern(this.points);
    }
    
    normalizePattern(points) {
        if (points.length === 0) return [];
        
        // Trouver les limites
        let minX = Math.min(...points.map(p => p.x));
        let maxX = Math.max(...points.map(p => p.x));
        let minY = Math.min(...points.map(p => p.y));
        let maxY = Math.max(...points.map(p => p.y));
        
        const width = maxX - minX || 1;
        const height = maxY - minY || 1;
        const size = Math.max(width, height, 1); // Au moins 1 pour éviter division par 0
        
        // Calculer le centre
        const centerX = minX + width / 2;
        const centerY = minY + height / 2;
        
        // Normaliser et centrer
        return points.map(p => ({
            x: (p.x - centerX) / size,
            y: (p.y - centerY) / size
        }));
    }
    
    updateButtonState() {
        const hasDrawing = this.points.length > 0;
        const buttonId = this.canvas.id === 'signup-canvas' ? 'register-btn' : 'login-btn';
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = !hasDrawing;
        }
    }
}

// Fonction de comparaison de motifs
function comparePatterns(pattern1, pattern2, tolerance = 0.25) {
    if (!pattern1 || !pattern2 || pattern1.length === 0 || pattern2.length === 0) {
        console.log('Patterns vides ou null');
        return false;
    }
    
    // Si les longueurs sont très différentes, ce n'est probablement pas le même motif
    const lengthDiff = Math.abs(pattern1.length - pattern2.length) / Math.max(pattern1.length, pattern2.length);
    if (lengthDiff > 0.6) {
        console.log('Longueurs trop différentes:', pattern1.length, pattern2.length);
        return false;
    }
    
    // Comparer point par point avec interpolation
    const maxLength = Math.max(pattern1.length, pattern2.length);
    let totalDistance = 0;
    let validPoints = 0;
    
    for (let i = 0; i < maxLength; i++) {
        const idx1 = Math.floor((i / maxLength) * pattern1.length);
        const idx2 = Math.floor((i / maxLength) * pattern2.length);
        
        const p1 = pattern1[idx1];
        const p2 = pattern2[idx2];
        
        const distance = Math.sqrt(
            Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2)
        );
        
        totalDistance += distance;
        validPoints++;
    }
    
    const averageDistance = totalDistance / validPoints;
    console.log('Distance moyenne:', averageDistance, 'Tolérance:', tolerance);
    return averageDistance <= tolerance;
}

// Initialisation
let signupDrawer, loginDrawer;

document.addEventListener('DOMContentLoaded', () => {
    // Initialiser les dessinateurs
    signupDrawer = new PatternDrawer('signup-canvas');
    loginDrawer = new PatternDrawer('login-canvas');
    
    // Gestionnaires d'événements pour l'inscription
    document.getElementById('clear-signup').addEventListener('click', () => {
        signupDrawer.clear();
    });
    
    document.getElementById('register-btn').addEventListener('click', () => {
        const username = document.getElementById('username').value.trim();
        const pattern = signupDrawer.getPattern();
        
        if (!username) {
            alert('Veuillez entrer un nom d\'utilisateur');
            return;
        }
        
        if (!pattern || pattern.length < 10) {
            alert('Veuillez dessiner un motif plus long');
            return;
        }
        
        if (storage.getUser(username)) {
            alert('Ce nom d\'utilisateur existe déjà');
            return;
        }
        
        storage.saveUser(username, pattern);
        alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
        
        // Réinitialiser
        document.getElementById('username').value = '';
        signupDrawer.clear();
        
        // Passer à la page de connexion
        switchPage('login');
    });
    
    // Gestionnaires d'événements pour la connexion
    document.getElementById('clear-login').addEventListener('click', () => {
        loginDrawer.clear();
        hideMessage();
    });
    
    document.getElementById('login-btn').addEventListener('click', () => {
        const username = document.getElementById('login-username').value.trim();
        const pattern = loginDrawer.getPattern();
        
        if (!username) {
            showMessage('Veuillez entrer un nom d\'utilisateur', 'error');
            return;
        }
        
        if (!pattern || pattern.length < 10) {
            showMessage('Veuillez dessiner un motif', 'error');
            return;
        }
        
        const savedPattern = storage.getUser(username);
        
        if (!savedPattern) {
            showMessage('Utilisateur non trouvé', 'error');
            return;
        }
        
        console.log('Pattern sauvegardé:', savedPattern.length, 'points');
        console.log('Pattern actuel:', pattern.length, 'points');
        
        const isMatch = comparePatterns(savedPattern, pattern);
        
        if (isMatch) {
            // Succès !
            showMessage('🎉 Motif correct ! La porte s\'ouvre...', 'success');
            setTimeout(() => {
                switchPage('success');
                animateDoorOpen();
            }, 1000);
        } else {
            showMessage('❌ Motif incorrect. Essayez à nouveau. (Conseil: dessinez le même motif dans le même sens et à la même taille)', 'error');
            setTimeout(() => {
                loginDrawer.clear();
                hideMessage();
            }, 4000);
        }
    });
    
    // Navigation entre les pages
    document.getElementById('switch-to-login').addEventListener('click', (e) => {
        e.preventDefault();
        switchPage('login');
    });
    
    document.getElementById('switch-to-signup').addEventListener('click', (e) => {
        e.preventDefault();
        switchPage('signup');
    });
    
    document.getElementById('logout-btn').addEventListener('click', () => {
        document.getElementById('login-username').value = '';
        loginDrawer.clear();
        switchPage('login');
    });
    
    // Mise à jour de l'état des boutons lors de la saisie
    document.getElementById('username').addEventListener('input', updateRegisterButton);
    document.getElementById('login-username').addEventListener('input', () => {
        hideMessage();
    });
});

function switchPage(page) {
    // Masquer toutes les pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Afficher la page demandée
    if (page === 'signup') {
        document.getElementById('signup-page').classList.add('active');
        // Réinitialiser le canvas d'inscription
        setTimeout(() => {
            if (signupDrawer) {
                signupDrawer.clear();
            }
        }, 100);
    } else if (page === 'login') {
        document.getElementById('login-page').classList.add('active');
        // Réinitialiser le canvas de connexion
        setTimeout(() => {
            if (loginDrawer) {
                loginDrawer.clear();
            }
            hideMessage();
        }, 100);
    } else if (page === 'success') {
        document.getElementById('success-page').classList.add('active');
    }
}

function updateRegisterButton() {
    const username = document.getElementById('username').value.trim();
    const pattern = signupDrawer.getPattern();
    const button = document.getElementById('register-btn');
    
    if (button) {
        button.disabled = !username || !pattern || pattern.length < 10;
    }
}

function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    messageEl.style.display = 'block';
}

function hideMessage() {
    const messageEl = document.getElementById('message');
    messageEl.style.display = 'none';
}

function animateDoorOpen() {
    const doors = document.querySelectorAll('.door');
    doors.forEach(door => {
        door.classList.add('open');
    });
}

