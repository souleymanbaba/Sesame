// Gestion du stockage local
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

// Classe pour gérer le pattern lock (grille de points)
class PatternLock {
    constructor(containerId, canvasId) {
        this.container = document.getElementById(containerId);
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 3; // Grille 3x3
        this.points = [];
        this.selectedPoints = [];
        this.isDrawing = false;
        this.radius = 30;
        this.pointRadius = 25;
        
        this.init();
    }
    
    init() {
        // S'assurer que le container existe
        if (!this.container) {
            console.error('Container not found:', this.container);
            return;
        }
        
        this.setupCanvas();
        this.createGrid();
        // Attendre un peu pour que les points soient dans le DOM
        setTimeout(() => {
            this.setupEventListeners();
            console.log('PatternLock initialized for', this.container.id);
        }, 50);
    }
    
    setupCanvas() {
        const container = this.container;
        // Utiliser getBoundingClientRect pour obtenir la taille réelle
        const rect = container.getBoundingClientRect();
        const size = rect.width || 400;
        
        this.canvasSize = size;
        this.padding = 50;
        this.gridSizePx = size - (this.padding * 2);
        this.cellSize = this.gridSizePx / (this.gridSize - 1);
        
        // Pour les écrans haute résolution
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = size * dpr;
        this.canvas.height = size * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.canvas.style.width = size + 'px';
        this.canvas.style.height = size + 'px';
        
        // Augmenter le rayon de détection pour faciliter la sélection de n'importe quel point
        this.radius = 50;
    }
    
    createGrid() {
        const grid = this.container.querySelector('.pattern-grid');
        if (!grid) {
            console.error('Grid element not found');
            return;
        }
        
        grid.innerHTML = '';
        this.points = [];
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const point = document.createElement('div');
                point.className = 'pattern-point';
                point.dataset.index = row * this.gridSize + col;
                
                const x = this.padding + col * this.cellSize;
                const y = this.padding + row * this.cellSize;
                
                point.style.left = x + 'px';
                point.style.top = y + 'px';
                
                const pointData = {
                    element: point,
                    x: x,
                    y: y,
                    row: row,
                    col: col,
                    index: row * this.gridSize + col
                };
                
                this.points.push(pointData);
                grid.appendChild(point);
            }
        }
        
        console.log(`Grid created with ${this.points.length} points`);
        
        // Réattacher les événements après création de la grille
        // (sera fait dans setupEventListeners après createGrid)
    }
    
    setupEventListeners() {
        // Événements sur le canvas
        this.canvas.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.startDrawing(e);
        });
        this.canvas.addEventListener('mousemove', (e) => {
            e.preventDefault();
            this.draw(e);
        });
        this.canvas.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.stopDrawing();
        });
        this.canvas.addEventListener('mouseleave', (e) => {
            // Ne pas arrêter le dessin quand on sort du canvas
            // Permettre de continuer à dessiner même hors du canvas
            // Le dessin s'arrêtera seulement au mouseup
        });
        
            // Événements sur les points directement
        this.points.forEach(point => {
            point.element.addEventListener('mousedown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const rect = this.canvas.getBoundingClientRect();
                const fakeEvent = {
                    clientX: rect.left + point.x,
                    clientY: rect.top + point.y
                };
                this.startDrawing(fakeEvent);
            });
            
            // Détecter quand on passe sur un point pendant le dessin
            point.element.addEventListener('mouseenter', (e) => {
                if (this.isDrawing) {
                    const rect = this.canvas.getBoundingClientRect();
                    const fakeEvent = {
                        clientX: rect.left + point.x,
                        clientY: rect.top + point.y
                    };
                    this.draw(fakeEvent);
                }
            });
            
            // Pour le tactile
            point.element.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const touch = e.touches[0];
                const rect = this.canvas.getBoundingClientRect();
                const fakeEvent = {
                    clientX: rect.left + point.x,
                    clientY: rect.top + point.y,
                    touches: [{ clientX: touch.clientX, clientY: touch.clientY }]
                };
                this.startDrawing(fakeEvent);
            });
        });
        
        // Événements sur le container pour capturer les mouvements même hors canvas
        this.container.addEventListener('mousemove', (e) => {
            if (this.isDrawing) {
                e.preventDefault();
                this.draw(e);
            }
        });
        
        this.container.addEventListener('mouseup', (e) => {
            if (this.isDrawing) {
                e.preventDefault();
                this.stopDrawing();
            }
        });
        
        this.container.addEventListener('mouseleave', (e) => {
            // Ne pas arrêter le dessin quand on sort du container
            // Permettre de continuer à dessiner
        });
        
        // Tactile sur le container
        this.container.addEventListener('touchmove', (e) => {
            if (this.isDrawing) {
                e.preventDefault();
                this.draw(e);
            }
        });
        
        this.container.addEventListener('touchend', (e) => {
            if (this.isDrawing) {
                e.preventDefault();
                this.stopDrawing();
            }
        });
        
        // Tactile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const fakeEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY
            };
            this.startDrawing(fakeEvent);
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const fakeEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY
            };
            this.draw(fakeEvent);
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopDrawing();
        });
        
    }
    
    getCanvasCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        // Gérer les événements de souris et de touch
        const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        const clientY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    }
    
    getPointAt(x, y) {
        // Augmenter le rayon de détection pour faciliter la sélection
        let closestPoint = null;
        let minDistance = Infinity;
        
        for (const point of this.points) {
            const distance = Math.sqrt(
                Math.pow(x - point.x, 2) + Math.pow(y - point.y, 2)
            );
            // Accepter les points dans un rayon plus large
            if (distance <= this.radius) {
                if (distance < minDistance) {
                    minDistance = distance;
                    closestPoint = point;
                }
            }
        }
        
        return closestPoint;
    }
    
    startDrawing(e) {
        const coords = this.getCanvasCoordinates(e);
        const point = this.getPointAt(coords.x, coords.y);
        
        if (point) {
            console.log('Starting to draw from point', point.index, 'at', coords.x, coords.y);
            this.isDrawing = true;
            this.selectedPoints = [point];
            this.currentPoint = point;
            this.currentCoords = coords;
            point.element.classList.add('active');
            this.updateButtonState();
            this.render();
        } else {
            console.log('No point found at', coords.x, coords.y, 'Available points:', this.points.length);
            // Essayer de trouver le point le plus proche
            let closestPoint = null;
            let minDistance = Infinity;
            for (const p of this.points) {
                const dist = Math.sqrt(Math.pow(coords.x - p.x, 2) + Math.pow(coords.y - p.y, 2));
                if (dist < minDistance && dist < 50) {
                    minDistance = dist;
                    closestPoint = p;
                }
            }
            if (closestPoint) {
                console.log('Using closest point', closestPoint.index);
                this.isDrawing = true;
                this.selectedPoints = [closestPoint];
                this.currentPoint = closestPoint;
                this.currentCoords = { x: closestPoint.x, y: closestPoint.y };
                closestPoint.element.classList.add('active');
                this.updateButtonState();
                this.render();
            }
        }
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        
        if (e) {
            const coords = this.getCanvasCoordinates(e);
            this.currentCoords = coords;
            
            const point = this.getPointAt(coords.x, coords.y);
            if (point) {
                // Si c'est un nouveau point (différent du dernier point sélectionné)
                if (point !== this.currentPoint) {
                    // Si le point n'est pas déjà dans la sélection, l'ajouter
                    if (!this.selectedPoints.includes(point)) {
                        console.log('Adding point', point.index, 'from', this.currentPoint ? this.currentPoint.index : 'start', 'Total points:', this.selectedPoints.length + 1);
                        // Ajouter les points intermédiaires seulement si nécessaire (ligne droite, colonne, diagonale)
                        // Mais permettre de sauter des points pour créer n'importe quel motif
                        this.addIntermediatePoints(this.currentPoint, point);
                        this.selectedPoints.push(point);
                        point.element.classList.add('active');
                        this.currentPoint = point;
                        this.updateButtonState();
                        
                        // Afficher le nombre de points dans la console
                        if (this.selectedPoints.length >= 2) {
                            console.log(`✅ Motif avec ${this.selectedPoints.length} points créé !`);
                        }
                    } else {
                        // Si le point est déjà sélectionné, on peut quand même continuer
                        // mais on ne l'ajoute pas à nouveau (évite les doublons)
                        console.log('Point', point.index, 'already selected, continuing to draw...');
                        this.currentPoint = point; // Mettre à jour le point actuel pour continuer
                    }
                }
            }
            
            // Toujours rendre pour montrer la ligne de suivi
            this.render();
        } else {
            // Même sans événement, rendre si on dessine
            this.render();
        }
    }
    
    addIntermediatePoints(from, to) {
        // Ajouter automatiquement les points intermédiaires seulement si on passe directement dessus
        // Permet de sauter des points pour créer n'importe quel motif
        
        // Si les points sont sur la même ligne, ajouter les points intermédiaires
        if (from.row === to.row) {
            const startCol = Math.min(from.col, to.col);
            const endCol = Math.max(from.col, to.col);
            for (let col = startCol + 1; col < endCol; col++) {
                const intermediatePoint = this.points[from.row * this.gridSize + col];
                if (!this.selectedPoints.includes(intermediatePoint)) {
                    // Insérer avant le dernier point (to)
                    const lastIndex = this.selectedPoints.length - 1;
                    this.selectedPoints.splice(lastIndex, 0, intermediatePoint);
                    intermediatePoint.element.classList.add('active');
                }
            }
        } 
        // Si les points sont sur la même colonne, ajouter les points intermédiaires
        else if (from.col === to.col) {
            const startRow = Math.min(from.row, to.row);
            const endRow = Math.max(from.row, to.row);
            for (let row = startRow + 1; row < endRow; row++) {
                const intermediatePoint = this.points[row * this.gridSize + from.col];
                if (!this.selectedPoints.includes(intermediatePoint)) {
                    // Insérer avant le dernier point (to)
                    const lastIndex = this.selectedPoints.length - 1;
                    this.selectedPoints.splice(lastIndex, 0, intermediatePoint);
                    intermediatePoint.element.classList.add('active');
                }
            }
        } 
        // Si les points sont en diagonale parfaite, ajouter les points intermédiaires
        else if (Math.abs(from.row - to.row) === Math.abs(from.col - to.col)) {
            const rowStep = from.row < to.row ? 1 : -1;
            const colStep = from.col < to.col ? 1 : -1;
            let row = from.row + rowStep;
            let col = from.col + colStep;
            while (row !== to.row && col !== to.col) {
                const intermediatePoint = this.points[row * this.gridSize + col];
                if (!this.selectedPoints.includes(intermediatePoint)) {
                    // Insérer avant le dernier point (to)
                    const lastIndex = this.selectedPoints.length - 1;
                    this.selectedPoints.splice(lastIndex, 0, intermediatePoint);
                    intermediatePoint.element.classList.add('active');
                }
                row += rowStep;
                col += colStep;
            }
        }
        // Sinon, on permet de sauter directement (pas de points intermédiaires)
        // Cela permet de créer n'importe quel motif libre
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvasSize, this.canvasSize);
        
        if (this.selectedPoints.length === 0) return;
        
        // Dessiner les lignes entre les points avec des couleurs vives
        const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140'];
        const colorIndex = Math.floor(Math.random() * colors.length);
        const lineColor = colors[colorIndex % colors.length];
        
        this.ctx.strokeStyle = lineColor;
        this.ctx.lineWidth = 6;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = lineColor;
        
        for (let i = 0; i < this.selectedPoints.length - 1; i++) {
            const p1 = this.selectedPoints[i];
            const p2 = this.selectedPoints[i + 1];
            
            // Ligne principale
            this.ctx.beginPath();
            this.ctx.moveTo(p1.x, p1.y);
            this.ctx.lineTo(p2.x, p2.y);
            this.ctx.stroke();
            
            // Dessiner une flèche au milieu de la ligne
            this.drawArrow(p1, p2, lineColor);
        }
        
        // Dessiner la ligne vers la position actuelle de la souris
        if (this.isDrawing && this.currentCoords && this.selectedPoints.length > 0) {
            const lastPoint = this.selectedPoints[this.selectedPoints.length - 1];
            this.ctx.strokeStyle = lineColor;
            this.ctx.globalAlpha = 0.5;
            this.ctx.beginPath();
            this.ctx.moveTo(lastPoint.x, lastPoint.y);
            this.ctx.lineTo(this.currentCoords.x, this.currentCoords.y);
            this.ctx.stroke();
            this.ctx.globalAlpha = 1.0;
        }
        
        this.ctx.shadowBlur = 0;
    }
    
    drawArrow(from, to, color) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const angle = Math.atan2(dy, dx);
        const arrowLength = 15;
        const arrowAngle = Math.PI / 6;
        
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(midX, midY);
        this.ctx.lineTo(
            midX - arrowLength * Math.cos(angle - arrowAngle),
            midY - arrowLength * Math.sin(angle - arrowAngle)
        );
        this.ctx.lineTo(
            midX - arrowLength * Math.cos(angle + arrowAngle),
            midY - arrowLength * Math.sin(angle + arrowAngle)
        );
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    stopDrawing() {
        if (this.isDrawing) {
            const totalPoints = this.selectedPoints.length;
            console.log('✅ Dessin terminé. Total points connectés:', totalPoints);
            if (totalPoints >= 2) {
                console.log('🎉 Motif valide avec', totalPoints, 'points !');
            } else {
                console.log('⚠️ Motif trop court. Minimum 2 points requis.');
            }
            this.isDrawing = false;
            this.currentCoords = null;
            this.updateButtonState();
            // Garder le dernier render pour voir le motif final
            this.render();
        }
    }
    
    clear() {
        this.selectedPoints.forEach(point => {
            point.element.classList.remove('active');
        });
        this.selectedPoints = [];
        this.isDrawing = false;
        this.currentCoords = null;
        this.ctx.clearRect(0, 0, this.canvasSize, this.canvasSize);
        this.updateButtonState();
    }
    
    getPattern() {
        if (this.selectedPoints.length < 2) {
            return null; // Au moins 2 points requis
        }
        // Retourner la séquence d'indices des points (peut être de 2 à 9 points)
        const pattern = this.selectedPoints.map(p => p.index);
        console.log('📝 Pattern généré:', pattern, `(${pattern.length} points)`);
        return pattern;
    }
    
    updateButtonState() {
        const hasPattern = this.selectedPoints.length >= 2; // Au moins 2 points
        const buttonId = this.container.id === 'signup-pattern' ? 'register-btn' : 'login-btn';
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = !hasPattern;
        }
    }
}

// Fonction de comparaison de motifs
function comparePatterns(pattern1, pattern2) {
    if (!pattern1 || !pattern2) {
        return false;
    }
    
    if (pattern1.length !== pattern2.length) {
        return false;
    }
    
    // Comparer séquence par séquence
    for (let i = 0; i < pattern1.length; i++) {
        if (pattern1[i] !== pattern2[i]) {
            return false;
        }
    }
    
    return true;
}

// Initialisation
let signupPattern, loginPattern;

document.addEventListener('DOMContentLoaded', () => {
    // Attendre que les éléments soient rendus
    const initPatterns = () => {
        const signupContainer = document.getElementById('signup-pattern');
        const loginContainer = document.getElementById('login-pattern');
        const signupCanvas = document.getElementById('signup-canvas');
        const loginCanvas = document.getElementById('login-canvas');
        
        console.log('Checking containers:', {
            signupContainer: !!signupContainer,
            loginContainer: !!loginContainer,
            signupCanvas: !!signupCanvas,
            loginCanvas: !!loginCanvas
        });
        
        if (signupContainer && loginContainer && signupCanvas && loginCanvas) {
            // Attendre un peu pour que le CSS soit appliqué
            setTimeout(() => {
                try {
                    signupPattern = new PatternLock('signup-pattern', 'signup-canvas');
                    loginPattern = new PatternLock('login-pattern', 'login-canvas');
                    
                    console.log('Pattern locks initialized successfully');
                    
                    // Réinitialiser la taille du canvas au redimensionnement
                    window.addEventListener('resize', () => {
                        if (signupPattern) {
                            signupPattern.setupCanvas();
                            signupPattern.createGrid();
                        }
                        if (loginPattern) {
                            loginPattern.setupCanvas();
                            loginPattern.createGrid();
                        }
                    });
                } catch (error) {
                    console.error('Error initializing pattern locks:', error);
                }
            }, 200);
        } else {
            console.log('Containers not ready, retrying...');
            setTimeout(initPatterns, 100);
        }
    };
    
    initPatterns();
    
    // Gestionnaires d'événements pour l'inscription
    document.getElementById('clear-signup').addEventListener('click', () => {
        signupPattern.clear();
    });
    
    document.getElementById('register-btn').addEventListener('click', () => {
        const username = document.getElementById('username').value.trim();
        const pattern = signupPattern.getPattern();
        
        if (!username) {
            alert('Veuillez entrer un nom d\'utilisateur');
            return;
        }
        
        if (!pattern || pattern.length < 2) {
            alert('Veuillez dessiner un motif avec au moins 2 points');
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
        signupPattern.clear();
        
        // Passer à la page de connexion
        switchPage('login');
    });
    
    // Gestionnaires d'événements pour la connexion
    document.getElementById('clear-login').addEventListener('click', () => {
        loginPattern.clear();
        hideMessage();
    });
    
    document.getElementById('login-btn').addEventListener('click', () => {
        const username = document.getElementById('login-username').value.trim();
        const pattern = loginPattern.getPattern();
        
        if (!username) {
            showMessage('Veuillez entrer un nom d\'utilisateur', 'error');
            return;
        }
        
        if (!pattern || pattern.length < 2) {
            showMessage('Veuillez dessiner un motif avec au moins 2 points', 'error');
            return;
        }
        
        const savedPattern = storage.getUser(username);
        
        if (!savedPattern) {
            showMessage('Utilisateur non trouvé', 'error');
            return;
        }
        
        if (comparePatterns(savedPattern, pattern)) {
            // Succès !
            showMessage('🎉 Motif correct ! La porte s\'ouvre...', 'success');
            setTimeout(() => {
                switchPage('success');
                animateDoorOpen();
            }, 1000);
        } else {
            showMessage('❌ Motif incorrect. Essayez à nouveau.', 'error');
            setTimeout(() => {
                loginPattern.clear();
                hideMessage();
            }, 2000);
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
        loginPattern.clear();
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
        setTimeout(() => {
            if (signupPattern) {
                signupPattern.clear();
            }
        }, 100);
    } else if (page === 'login') {
        document.getElementById('login-page').classList.add('active');
        setTimeout(() => {
            if (loginPattern) {
                loginPattern.clear();
            }
            hideMessage();
        }, 100);
    } else if (page === 'success') {
        document.getElementById('success-page').classList.add('active');
    }
}

function updateRegisterButton() {
    const username = document.getElementById('username').value.trim();
    const pattern = signupPattern ? signupPattern.getPattern() : null;
    const button = document.getElementById('register-btn');
    
    if (button) {
        button.disabled = !username || !pattern || pattern.length < 2;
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
