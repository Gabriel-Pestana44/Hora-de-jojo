// --- VERIFICAÇÃO DE RESET DO UNIVERSO (MADE IN HEAVEN) ---
if (sessionStorage.getItem('universoResetado')) {
    document.body.style.transition = "none"; 
    document.body.style.backgroundColor = "white";
    document.body.style.filter = "brightness(5)"; 

    setTimeout(() => {
        console.log("Bem-vindo ao novo universo.");
        document.body.style.transition = "background-color 3s ease-out, filter 3s ease-out";
        document.body.style.backgroundColor = "#0a0a0a";
        document.body.style.filter = "none";
        
        sessionStorage.removeItem('universoResetado');
    }, 100); 
}

// --- VARIÁVEIS GERAIS DO MOTOR ---
let tempoOriginal; 
let multiplicador = 1;
let ultimoFrame = 0;

// Variáveis de Controle dos Stands
let rebobinandoParaAlvo = false;
let universoResetando = false;
let mihInterval = null;
let escalaRelogio = 1;
let dimensaoAlternativa = false;
let intervaloRelogioQuebrado = null; 
let calamidadeAtiva = false;

// --- SISTEMA DE ÁUDIO ---
const sfxZaWarudo = new Audio('src/sfx/zawarudo2.mp3');
const sfxBitesTheDust = new Audio('src/sfx/bitesthedust.mp3');
const sfxKingCrimson = new Audio('src/sfx/kingcrimson.mp3');
const sfxMadeInHeaven = new Audio('src/sfx/madeinheaven.mp3');
const sfxD4C = new Audio('src/sfx/D4C.mp3');
const sfxWouCalamidade = new Audio('src/sfx/WonderofU.mp3');
const sfxWouImpacto = new Audio('src/sfx/wou_impacto.mp3');

function tocarEfeito(audioEfeito) {
    audioEfeito.currentTime = 0; 
    audioEfeito.play().catch(erro => console.log("Esperando interação do usuário...", erro));
}

// --- INICIALIZAÇÃO DO RELÓGIO ---
async function iniciarRelogio() {
    try {
        console.log("Sincronizando com a gravidade de Cabo Canaveral...");
        const response = await fetch('https://worldtimeapi.org/api/timezone/America/Sao_Paulo');
        const data = await response.json();
        tempoOriginal = new Date(data.datetime);
        console.log("Tempo sincronizado!");
    } catch (error) {
        console.log("API falhou, usando hora do sistema.");
        tempoOriginal = new Date();
    }
    requestAnimationFrame(motorDoTempo);
}

function motorDoTempo(timestamp) {
    if (!ultimoFrame) ultimoFrame = timestamp;
    const deltaTime = timestamp - ultimoFrame;
    ultimoFrame = timestamp;

    if (tempoOriginal && multiplicador !== 0) {
        tempoOriginal.setMilliseconds(tempoOriginal.getMilliseconds() + (deltaTime * multiplicador));
        atualizarDisplay();
    }
    requestAnimationFrame(motorDoTempo);
}

function atualizarDisplay() {
    if (!tempoOriginal) return;

    const h = String(tempoOriginal.getHours()).padStart(2, '0');
    const m = String(tempoOriginal.getMinutes()).padStart(2, '0');
    const s = String(tempoOriginal.getSeconds()).padStart(2, '0');
    const ms = String(tempoOriginal.getMilliseconds()).padStart(3, '0').substring(0, 2);
    
    const clockElement = document.getElementById('clock');
    const dateElement = document.getElementById('date');

    if(clockElement) clockElement.innerHTML = `${h} : ${m} : ${s} : ${ms}`;
    
    if(dateElement) {
        const options = { day: '2-digit', month: 'short', year: 'numeric' };
        dateElement.textContent = tempoOriginal.toLocaleDateString('pt-BR', options);
    }
}

function easeInOutCubic(t) {
    return t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

// ==========================================
// OS STANDS
// ==========================================

// 1. DIO (The World)
function zaWarudo() {
    tocarEfeito(sfxZaWarudo);
    console.log("Dio: ZA WARUDO!...");

    const atrasoParaParar = 4100; 
    const tempoCongelado = 10300; 

    setTimeout(() => {
        const originalMult = multiplicador;
        multiplicador = 0; 
        document.body.classList.add('stand-active');
        console.log("TOKI WO TOMARE! (Tempo parado)");
        
        setTimeout(() => {
            multiplicador = originalMult; 
            document.body.classList.remove('stand-active');
            console.log("O tempo volta a correr.");
        }, tempoCongelado); 

    }, atrasoParaParar); 
}

// 2. KIRA (Bites the Dust)
function bitesTheDust() {
    if (rebobinandoParaAlvo) return;
    rebobinandoParaAlvo = true;

    tocarEfeito(sfxBitesTheDust); 
    console.log("KILLER QUEEN! DAISAN NO BAKUDAN!");

    const tempoAtivacao = tempoOriginal.getTime();
    const tempoExplosao = 1700;        
    const tempoInicioRetrocesso = 4000; 
    const tempoFimAudio = 22300;       

    // Limpeza Geral (Desfaz a bagunça de outros Stands)
    document.body.classList.remove('stand-active');     
    document.body.classList.remove('time-erased');      
    document.body.classList.remove('calamidade-mode');  
    
    if (mihInterval) {
        clearInterval(mihInterval);
        mihInterval = null;
        escalaRelogio = 1;
    }

    setTimeout(() => {
        console.log("BOMBA ATIVADA! O tempo parou.");
        document.body.style.backgroundColor = "white";
        setTimeout(() => document.body.style.backgroundColor = "#0a0a0a", 150);
        multiplicador = 0; 

        if (intervaloRelogioQuebrado) {
            clearInterval(intervaloRelogioQuebrado);
            intervaloRelogioQuebrado = null;
        }

        const clockElement = document.getElementById('clock');
        if (clockElement) {
            clockElement.style.color = ""; 
            clockElement.style.textShadow = "";
            clockElement.style.position = "relative"; 
            clockElement.style.transform = "scale(1) translateY(0px)"; 
        }

        const clone = document.getElementById('clock-clone');
        if (clone) clone.remove();
        const fantasma = document.querySelector('.d4c-ghost');
        if (fantasma) fantasma.remove();

    }, tempoExplosao);

    setTimeout(() => {
        console.log("Rebobinando...");
        document.body.style.filter = "sepia(1) hue-rotate(250deg) saturate(300%) blur(1px)";

        const tempoDeSaida = tempoOriginal.getTime(); 
        const tempoAlvo = tempoAtivacao - 3600000 + tempoFimAudio; 
        const duracaoAnimacao = tempoFimAudio - tempoInicioRetrocesso; 
        const momentoInicioAnimacao = performance.now(); 

        function animarRebobinada(timestamp) {
            let tempoDecorrido = timestamp - momentoInicioAnimacao;
            let progresso = tempoDecorrido / duracaoAnimacao; 

            if (progresso >= 1) {
                tempoOriginal = new Date(tempoAlvo);
                multiplicador = 1; 
                rebobinandoParaAlvo = false;
                
                console.log("Bites the Dust concluído.");

                const flashCura = document.createElement('div');
                flashCura.style.position = 'fixed';
                flashCura.style.top = '0';
                flashCura.style.left = '0';
                flashCura.style.width = '100vw';
                flashCura.style.height = '100vh';
                flashCura.style.backgroundColor = 'white';
                flashCura.style.zIndex = '9999';
                flashCura.style.opacity = '1';
                flashCura.style.transition = 'opacity 1s ease-out';
                document.body.appendChild(flashCura);

                setTimeout(() => {
                    flashCura.style.opacity = '0';
                    setTimeout(() => flashCura.remove(), 1000);
                }, 50);

                document.body.style.transition = "none"; 
                document.body.style.transform = "rotate(0deg)"; 
                document.body.style.filter = ""; 
                document.body.style.backgroundColor = "#0a0a0a"; 
                dimensaoAlternativa = false; 

                const clockElement = document.getElementById('clock');
                if (clockElement) {
                    clockElement.style.position = "relative";
                    clockElement.style.transform = "scale(1)";
                }

                const dataDisplay = document.getElementById("date");
                if (dataDisplay) dataDisplay.style.opacity = "0.7"; 

                setTimeout(() => {
                    document.body.style.transition = "transform 1.5s ease-in-out, filter 0.5s, background-color 1.5s";
                }, 100);

            } else {
                let progressoSuave = easeInOutCubic(progresso);
                let tempoAtualInterpolado = tempoDeSaida - ((tempoDeSaida - tempoAlvo) * progressoSuave);
                tempoOriginal = new Date(tempoAtualInterpolado);
                atualizarDisplay(); 
                requestAnimationFrame(animarRebobinada);
            }
        }
        requestAnimationFrame(animarRebobinada);
    }, tempoInicioRetrocesso);
}

// 3. DIAVOLO (King Crimson)
function kingCrimson() {
    tocarEfeito(sfxKingCrimson); 
    console.log("EPITAPH! Eu prevejo o tempo!");

    const clockElement = document.getElementById('clock');
    
    const cloneFantasma = clockElement.cloneNode(true);
    cloneFantasma.id = "ghost-clock";
    cloneFantasma.classList.add('epitaph-future');
    
    let tempoFuturo = new Date(tempoOriginal.getTime() + 11300); 
    const h = String(tempoFuturo.getHours()).padStart(2, '0');
    const m = String(tempoFuturo.getMinutes()).padStart(2, '0');
    const s = String(tempoFuturo.getSeconds()).padStart(2, '0');
    const ms = String(tempoFuturo.getMilliseconds()).padStart(3, '0').substring(0, 2);
    
    cloneFantasma.textContent = `${h} : ${m} : ${s} : ${ms}`;
    clockElement.parentNode.insertBefore(cloneFantasma, clockElement);

    const tempoDaFala = 1300; 

    setTimeout(() => {
        console.log("KING CRIMSON! O tempo foi apagado!");
        
        const videoVFX = document.createElement('video');
        videoVFX.src = 'src/vfx/kcvfx.webm';
        videoVFX.style.position = 'absolute';
        videoVFX.style.top = '0';
        videoVFX.style.left = '0';
        videoVFX.style.width = '100vw';
        videoVFX.style.height = '100vh';
        videoVFX.style.objectFit = 'cover';
        videoVFX.style.zIndex = '50';
        videoVFX.style.pointerEvents = 'none';
        
        document.body.appendChild(videoVFX);
        videoVFX.play();
        videoVFX.onended = () => videoVFX.remove();

        document.body.classList.add('time-erased');
        cloneFantasma.remove(); 
        tempoOriginal.setSeconds(tempoOriginal.getSeconds() + 10); 
        
        setTimeout(() => {
            document.body.classList.remove('time-erased');
        }, 500);

    }, tempoDaFala); 
}

// 4. PUCCI (Made in Heaven)
function madeInHeaven() {
    if (universoResetando) return;

    if (multiplicador === 1) {
        multiplicador = 50; 
    } else {
        multiplicador *= 2.5; 
    }
    
    console.log(`Acelerando... Velocidade: ${multiplicador}x`);
    
    const limiteVelocidade = 10000000; 

    if (multiplicador >= limiteVelocidade) { 
        universoResetando = true; 
        
        console.log("VELOCIDADE INFINITA! A Singularidade começou.");
        tocarEfeito(sfxMadeInHeaven);

        // --- 2 SEGUNDOS: O Relógio começa a oprimir a tela ---
        setTimeout(() => {
            const clockElement = document.getElementById('clock');
            if (clockElement) {
                // A transição dura exatos 8 segundos (do 2s ao 10s) crescendo de forma contínua
                clockElement.style.transition = "transform 8s linear"; 
                clockElement.style.transform = "scale(1.1)"; // O tamanho final que ele vai parar
            }
        }, 2000);

        // --- 10 SEGUNDOS: O Relógio para e a visão embaça (Blur) ---
        setTimeout(() => {
            console.log("A gravidade está colapsando a visão...");
            document.body.style.transition = "filter 3.5s ease-in";
            document.body.style.filter = "blur(8px)";
        }, 10000);

        // --- 13.5 SEGUNDOS: O clarão branco engole tudo ---
        setTimeout(() => {
            console.log("A luz está engolindo tudo...");
            document.body.style.transition = "background-color 2.5s ease-in, filter 2.5s ease-in";
            document.body.style.backgroundColor = "white";
            // Junta o blur forte com o brilho cegante
            document.body.style.filter = "blur(20px) brightness(5)";
        }, 13500); 

        // --- 16 SEGUNDOS: O Reset do Universo ---
        setTimeout(() => {
            console.log("NOVO UNIVERSO.");
            sessionStorage.setItem('universoResetado', 'true');
            location.reload(); 
        }, 16000); 
    }
}

// 5. FUNNY VALENTINE (D4C)
function d4c() {
    if (dimensaoAlternativa) return;
    dimensaoAlternativa = true;

    console.log("D4C! DOJAAN!");
    tocarEfeito(sfxD4C); 

    const standFantasma = document.createElement('img');
    standFantasma.src = 'src/vfx/D4C_stand.png'; 
    standFantasma.className = 'd4c-ghost';
    standFantasma.style.display = 'none'; 
    document.body.appendChild(standFantasma);

    const clockContainer = document.querySelector('.clock-container');
    const clockElement = document.getElementById('clock'); 
    const dateElement = document.getElementById('date');
    
    multiplicador = 0; 
    
    document.body.style.transition = "transform 3s ease-in-out, background-color 3s ease-in-out";
    document.body.style.transform = "rotate(180deg)"; 
    document.body.style.backgroundColor = "#0a0a0a"; 
    
    if (dateElement) {
        dateElement.style.transition = "opacity 0.5s";
        dateElement.style.opacity = "0";
    }

    const relogioClone = clockElement.cloneNode(true); 
    relogioClone.id = "clock-clone";
    relogioClone.style.fontSize = "8rem";
    relogioClone.style.fontWeight = "bold";
    relogioClone.style.color = "#4c8c4a"; 
    relogioClone.style.textShadow = "0 0 2px #4c8c4a"; 
    relogioClone.style.whiteSpace = "nowrap";
    clockElement.style.whiteSpace = "nowrap";
    clockElement.style.position = "absolute";
    relogioClone.style.position = "absolute"; 
    relogioClone.style.opacity = "0"; 

    clockContainer.appendChild(relogioClone);
    
    clockElement.style.transition = "transform 3s ease-out";
    relogioClone.style.transition = "transform 3s ease-out, opacity 3s ease-in";
    clockElement.style.transform = "translateY(-30vh)"; 
    relogioClone.style.transform = "translateY(30vh)";  
    
    setTimeout(() => { relogioClone.style.opacity = "1"; }, 50);

    setTimeout(() => {
        standFantasma.style.display = 'block'; 
    }, 3000);

    setTimeout(() => {
        console.log("PARADOXO! A aproximação começou!");
        
        clockElement.style.transition = "transform 3s ease-in";
        relogioClone.style.transition = "transform 3s ease-in";
        clockElement.style.transform = "translateY(0px)";
        relogioClone.style.transform = "translateY(0px)";

        const flashBranco = document.createElement('div');
        flashBranco.style.position = 'fixed';
        flashBranco.style.top = '0';
        flashBranco.style.left = '0';
        flashBranco.style.width = '100vw';
        flashBranco.style.height = '100vh';
        flashBranco.style.backgroundColor = 'white';
        flashBranco.style.zIndex = '9999';
        flashBranco.style.opacity = '0';
        flashBranco.style.transition = 'opacity 3s ease-in';
        document.body.appendChild(flashBranco);
        
        setTimeout(() => { flashBranco.style.opacity = '1'; }, 50);

        setTimeout(() => {
            relogioClone.remove(); 
            standFantasma.remove(); 

            // A Mágica de injeção dos Spans para o Glitch do tempo
            const tempoCongelado = clockElement.innerText.replace(/\s+/g, ''); // Limpa espaços originais
            const caracteres = tempoCongelado.split('');
            
            const mapaDeErro = caracteres.map(c => {
                if (isNaN(c)) return null; 
                return Math.random() > 0.5; 
            });

            clockElement.style.color = "transparent";
            clockElement.style.textShadow = "none";

            intervaloRelogioQuebrado = setInterval(() => {
                let htmlLouco = caracteres.map((c, i) => {
                    if (mapaDeErro[i] === null) {
                        return `<span style="color: rgba(64, 0, 212, 0.4); text-shadow: none;"> ${c} </span>`;
                    } else if (mapaDeErro[i]) {
                        return `<span style="color: #4000d4; text-shadow: 0 0 10px #4000d4;">${Math.floor(Math.random() * 10)}</span>`;
                    } else {
                        return `<span style="color: rgba(64, 0, 212, 0.4); text-shadow: none;">${c}</span>`;
                    }
                }).join('');
                
                clockElement.innerHTML = htmlLouco;
            }, 50);

            flashBranco.style.transition = 'opacity 1.5s ease-out';
            flashBranco.style.opacity = '0';
            setTimeout(() => flashBranco.remove(), 1500);

        }, 3000); 

    }, 6000); 
}

// 6. WONDER OF U (Calamidade)
function wonderOfU() {
    if (calamidadeAtiva) return;
    calamidadeAtiva = true;

    console.log("A Calamidade foi iniciada...");
    tocarEfeito(sfxWouImpacto); 

    const flash = document.createElement('div');
    flash.style.position = 'fixed';
    flash.style.top = '0';
    flash.style.left = '0';
    flash.style.width = '100vw';
    flash.style.height = '100vh';
    flash.style.backgroundColor = 'white';
    flash.style.zIndex = '9999';
    document.body.appendChild(flash);
    
    setTimeout(() => {
        flash.style.transition = "opacity 0.5s ease-out";
        flash.style.opacity = "0";
        setTimeout(() => flash.remove(), 500);
    }, 50);

    document.body.classList.add('calamidade-mode');

    const wouImg = document.createElement('img');
    wouImg.src = 'src/vfx/wou.png'; 
    wouImg.className = 'wou-fantasma';
    document.body.appendChild(wouImg);

    const estatica = document.createElement('div');
    estatica.className = 'estatica-overlay';
    estatica.style.backgroundImage = "url('src/vfx/estatica.gif')"; 
    document.body.appendChild(estatica);

    function calcularEstresse(e) {
        const retangulo = wouImg.getBoundingClientRect();
        const wouX = retangulo.left + (retangulo.width / 2);
        const wouY = retangulo.top + (retangulo.height / 2);

        const distanciaX = e.clientX - wouX;
        const distanciaY = e.clientY - wouY;
        const distanciaTotal = Math.sqrt((distanciaX * distanciaX) + (distanciaY * distanciaY));

        const raioDeAviso = 1000; 
        
        let intensidade = 1 - (distanciaTotal / raioDeAviso);
        if (intensidade < 0) intensidade = 0;
        
        estatica.style.opacity = Math.min(intensidade * 1.5, 1); 
    }

    document.addEventListener('mousemove', calcularEstresse);

    wouImg.addEventListener('click', () => {
        document.removeEventListener('mousemove', calcularEstresse);
        estatica.remove();
        wouImg.remove();
        
        document.body.classList.remove('calamidade-mode');
        tocarEfeito(sfxWouCalamidade); 

        const videoCont = document.createElement('div');
        videoCont.className = 'video-calamidade-container';
        videoCont.style.display = 'flex'; 

        const video = document.createElement('video');
        video.src = 'src/vfx/wou_calamity.mp4'; 
        video.muted = true; 
        
        videoCont.appendChild(video);
        document.body.appendChild(videoCont);

        video.play().catch(e => console.log("Erro no autoplay", e));

        setTimeout(() => {
            console.log("23s: A Calamidade venceu.");
            
            video.style.transition = "opacity 1s ease";
            video.style.opacity = "0";

            setTimeout(() => {
                document.body.innerHTML = '';
                document.body.className = '';
                
                document.body.classList.add('page-not-found');
                document.body.style.opacity = "0"; 
                
                document.body.innerHTML = `
                    <h1>404</h1>
                    <p>CALAMIDADE FATAL. LÓGICA DESTRUÍDA.</p>
                    <p style="font-size: 1rem; color: #555; margin-top: 50px;">O fluxo não pode ser interrompido.</p>
                `;
                
                setTimeout(() => {
                    document.body.style.transition = "opacity 2s ease";
                    document.body.style.opacity = "1";
                }, 100);

            }, 1000); 

        }, 23000); 

    });
}

// ==========================================
// CONTROLES E CÓDIGOS SECRETOS
// ==========================================
let sequenciaSecreta = "";
const codigoCalamidade = "wou"; 

document.addEventListener('keydown', (e) => {
    const tecla = e.key.toLowerCase();
    
    // Rastreador do Easter Egg (Wonder of U)
    sequenciaSecreta += tecla;
    if (sequenciaSecreta.length > codigoCalamidade.length) {
        sequenciaSecreta = sequenciaSecreta.substring(1);
    }
    if (sequenciaSecreta === codigoCalamidade) {
        wonderOfU();
        sequenciaSecreta = ""; 
    }

    // Comandos Normais
    switch(tecla) {
        case 'z': zaWarudo(); break;
        case 'b': bitesTheDust(); break;
        case 'k': kingCrimson(); break;
        case 'm': madeInHeaven(); break;
        case 'd': d4c(); break;
    }
});

// LIGA O MOTOR!
iniciarRelogio();