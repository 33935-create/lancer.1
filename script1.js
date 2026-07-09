let board;
let boardWidth = 1100;
let boardHeight = 475;

let playerWidth = 129;
let playerHeight = 129;
let playerX = 50;
let playerY = boardHeight - playerHeight;

let player = {
    x: playerX,
    y: playerY,
    width:playerWidth,
    height:playerHeight
};

let playerHitboxPadding = {top: 19, bottom: 6, left: 25, right: 25};

let playerFrame = [];
let currentFrame = 0;
let animationTimer = 0;

for (let i = 1; i <= 8; i++){
    let frameNum = String(i).padStart(2, "0");
    let frameImg = new Image();
    frameImg.src = "player_frames/frame_" + frameNum + ".png";
    playerFrame.push(frameImg);
}

let jumpImg = playerFrame[0];

let stepSoundFiles = ["step1.mp3","step2.mp3","step3.mp3"];
let stepSounds = stepSoundFiles.map(function (src) {
    let audio = new Audio(src);
    audio.volume = 0.4; 
    return audio;
});
let stepSoundIndex = 0;
 
let stepSoundFrameInterval = 12;
let stepSoundFrameCounter = 0;
 
stepSounds.forEach(function (audio) {
    audio.playbackRate = 0.8; 
});
 
function playStepSound() {
    let sound = stepSounds[stepSoundIndex];
    sound.currentTime = 0; 
    sound.play().catch(function () {
        
    });
    stepSoundIndex = (stepSoundIndex + 1) % stepSounds.length;
}
 
 
let jumpSound = new Audio("jump.mp3");
jumpSound.volume = 0.6;
 
let landSound = new Audio("land.mp3");
landSound.volume = 0.6;
 
function playJumpSound() {
    jumpSound.currentTime = 0;
    jumpSound.play().catch(function () {});
}
 
function playLandSound() {
    landSound.currentTime = 0;
    landSound.play().catch(function () {});
}
 
 

let bgMusic = new Audio("bg_music.mp3");
bgMusic.volume = 0.3;
bgMusic.loop = true;
 
function playBgMusic() {
    bgMusic.currentTime = 0;
    bgMusic.play().catch(function () {});
}
 
function stopBgMusic() {
    bgMusic.pause();
    bgMusic.currentTime = 0;
}
 
 
let hitSoundFiles = ["m_heavy2.mp3", "m_heavy10.mp3"];
let hitSounds = hitSoundFiles.map(function (src) {
    let audio = new Audio(src);
    audio.volume = 0.3;
    return audio;
});
 
function playHitSound() {
    let sound = hitSounds[Math.floor(Math.random() * hitSounds.length)];
    sound.currentTime = 0;
    sound.play().catch(function () {});
}
 
 
let gameOverSound = new Audio("m_charged4.mp3");
gameOverSound.volume = 0.4;
 
function playGameOverSound() {
    gameOverSound.currentTime = 0;
    gameOverSound.play().catch(function () {});
}
 
 
let box4RunSound = new Audio("exfil_runsound.mp3");
box4RunSound.volume = 0.25;
box4RunSound.loop = true; 
 
function playBox4RunSound() {
    box4RunSound.currentTime = 0;
    box4RunSound.play().catch(function () {});
}
 
function stopBox4RunSound() {
    box4RunSound.pause();
    box4RunSound.currentTime = 0;
}
 
let box4SpawnSoundFiles = ["m_charge1 (5).mp3", "m_charge2 (5).mp3"];
let box4SpawnSounds = box4SpawnSoundFiles.map(function (src) {
    let audio = new Audio(src);
    audio.volume = 0.3;
    return audio;
});
 
function playBox4SpawnSound() {
    let sound = box4SpawnSounds[Math.floor(Math.random() * box4SpawnSounds.length)];
    sound.currentTime = 0;
    sound.play().catch(function () {});
}
 
//----- สถานะเกม -----
let gameOver = false;
let score = 0;
let time = 0;
let lives = 3;
 
 
let bgLayerFiles = [
    "layer-1.png", 
    "layer-2.png", 
    "layer-3.png", 
    "layer-4.png", 
    "layer-5.png"  
];
 
 
let bgLayerSpeeds = [-0.1, -0.25, -0.45, -0.9, -2.5];
 
 
let bgGroundScale = 1.0;
 
 
let bgLayerAnchors = ["stretch", "stretch", "stretch", "stretch", "bottom"];
 
let bgLayers = bgLayerFiles.map(function (src, i) {
    let img = new Image();
    img.src = src;
    return {
        img: img,
        x: 0,
        speed: bgLayerSpeeds[i],
        anchor: bgLayerAnchors[i]
    };
});
 
 
function drawParallaxBackground() {
    for (let i = 0; i < bgLayers.length; i++) {
        let layer = bgLayers[i];
        if (!layer.img.complete || layer.img.naturalWidth === 0) {
            continue; 
        }
 
        let drawHeight, drawY;
 
        if (layer.anchor === "bottom") {
            
            drawHeight = layer.img.naturalHeight * (boardWidth / layer.img.naturalWidth) * (bgGroundScale);
            drawY = boardHeight - drawHeight; 
        } else {
            drawHeight = boardHeight;
            drawY = 0;
        }
 
        
        let drawWidth = layer.img.naturalWidth * (drawHeight / layer.img.naturalHeight);
 
        layer.x += layer.speed;
        
        let offsetX = ((layer.x % drawWidth) + drawWidth) % drawWidth;
 
        
        let startX = offsetX - drawWidth;
        for (let x = startX; x < boardWidth; x += drawWidth) {
            context.drawImage(layer.img, x, drawY, drawWidth, drawHeight);
        }
    }
}
 
 
let snowflakeCount = 80; 
let snowflakes = [];
 
for (let i = 0; i < snowflakeCount; i++) {
    snowflakes.push({
        x: Math.random() * boardWidth,
        y: Math.random() * boardHeight,
        radius: Math.random() * 2.5 + 1.5,       
        fallSpeed: Math.random() * 1 + 0.5,       
        driftSpeed: Math.random() * 0.02 + 0.01,  
        driftAmount: Math.random() * 1.2 + 0.3,   
        angle: Math.random() * Math.PI * 2,      
        opacity: Math.random() * 0.5 + 0.4        
    });
}
 
 
function drawSnow() {
    context.save();
    context.fillStyle = "#ffffff";
 
    for (let i = 0; i < snowflakes.length; i++) {
        let flake = snowflakes[i];
 
        flake.y += flake.fallSpeed;
        flake.angle += flake.driftSpeed;
        flake.x += Math.sin(flake.angle) * flake.driftAmount * 0.05;
 
        
        if (flake.y > boardHeight) {
            flake.y = -flake.radius;
            flake.x = Math.random() * boardWidth;
        }
 
        
        if (flake.x > boardWidth) {
            flake.x = 0;
        } else if (flake.x < 0) {
            flake.x = boardWidth;
        }
 
        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
    }
 
    context.restore();
}
 
 
 
let boxX = 1150;
let boxesArray = [];
let boxSpeed = -3.75;
 
 
let specialBoxActive = false;
 
let box1 = new Image();
box1.src = "box1.png"; 
 
let box2 = new Image();
box2.src = "box2.png"; 
 
let box3 = new Image();
box3.src = "box3.png"; 
 
 
let box4Frames = [];
for (let i = 1; i <= 7; i++) {
    let frameNum = String(i).padStart(2, "0");
    let frameImg = new Image();
    frameImg.src = "enemy_frames/frame_" + frameNum + ".png";
    box4Frames.push(frameImg);
}
 
 
let obstacleTypes = [
    { img: box1, drawWidth: 94, drawHeight: 88, width: 63, height: 69 }, 
    { img: box2, drawWidth: 75, drawHeight: 33, width: 63, height: 20 }, 
    { img: box3, drawWidth: 69, drawHeight: 60, width: 40, height: 40 }, 
    {
        frames: box4Frames,           
        drawWidth: 130,
        drawHeight: 101,                
        width: 70,
        height: 60,
        isSpecial: true,               
        speed: -7.5                    
    }
];
 
 
let velocityY = 0;
let gravity = 0.3125;
let wasInAir = false; 
let bgMusicStarted = false;
console.log(player);
 
 
window.onload = function () {
    board = document.getElementById('board');
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");
 
    requestAnimationFrame(update);
 
    document.addEventListener("keydown", movePlayer);
 
    spawnObstacle();
    
};
 
function update() {
    requestAnimationFrame(update);
    if (gameOver) {
        return
    }
    context.clearRect(0,0, board.width,board.height);
    drawParallaxBackground();

    velocityY += gravity;
    player.y = Math.min(player.y + velocityY, playerY);

    let isOnGround = (player.y == playerY);

    if (isOnGround && wasInAir) {
        playLandSound();
    }
    wasInAir = !isOnGround;
    if (player.y < playerY) {
        context.drawImage(jumpImg,player.x,player.y,player.width,player.height);
    }else{
        context.drawImage(playerFrame[currentFrame],player.x,player.y,player.width,player.height);
    }
    let playerHitbox = getHitbox(player,playerHitboxPadding);

    for(let i = 0; i < boxesArray.length; i++){
        let box = boxesArray[i];
        box.x += box.speed;
        box.hitboxX += box.speed;
        if (box.x + box.drawWidth<0) {
            if (box.isSpecial){
                specialBoxActive = false;
                stopBox4RunSound();
            }
            boxesArray.splice(i,1);
            i--;
            continue;
        }
        let imgToDraw = box.frames ? box.frames[box.currentFrame] : box.img;
        context.drawImage(imgToDraw, box.x, box.y, box.drawWidth, box.drawHeight);

        if (box.frames){
            box.animationTimer++;
            if (box.animationTimer >= 6){
                box.currentFrame = (box.currentFrame + 1) % box.frames.length;
                box.animationTimer = 0;
            }
        }

        let boxHitbox = {
            x: box.hitboxX,
            y: box.hitboxY,
            width: box.width,
            height: box.height
        };
        if (onCollision(playerHitbox, boxHitbox)){
            lives--;
            playHitSound();
 
            if (box.isSpecial) {
                specialBoxActive = false; 
                stopBox4RunSound();       
            }
            boxesArray.splice(i, 1);
            i--;
 
            if (lives <= 0) {
                gameOver = true;
                playGameOverSound();
                stopBgMusic();
 
                context.font = "bold 50px Arial";
                context.textAlign = "center";
                context.fillText("คุณแพ้!", boardWidth / 2, boardHeight / 5);
 
                context.font = "bold 38px Arial";
                context.fillText("คะแนน : " + score, boardWidth / 2, 150);
 
                return; 
            } else {
                velocityY = 0;
                break; 
            }
        }

    }
    animationTimer++;
    if (animationTimer >= 6) {
        currentFrame++;
        if (currentFrame >= playerFrame.length) {
            currentFrame = 0;
        }
        animationTimer = 0;
    }
 
    
    if (isOnGround) {
        stepSoundFrameCounter++;
        if (stepSoundFrameCounter >= stepSoundFrameInterval) {
            playStepSound();
            stepSoundFrameCounter = 0;
        }
    } else {
        stepSoundFrameCounter = 0; 
    }

    score++;
    context.textAlign = "left";
    context.font = "25px Arial";
    context.fillStyle = "#00ff4c";
    context.fillText("คะแนน:" + score,13,38);

    time += 0.01;
    context.textAlign = "left";
    context.font = "25px Arial";
    context.fillText("เวลา:" + time.toFixed(2) , boardWidth - 138,38);

    context.font = "25px Arial";
    context.fillText("ชีวิต:" + lives,13,75);

    drawSnow();

    if (time >= 60) {
        gameOver = true;
        stopBgMusic();

        context.font = "bold 50px Arial";
        context.textAlign = "center";
        context.fillText("หมดเวลา!", boardWidth/2, boardHeight/5);

        context.font = "bold 38px Arial";
        context.fillText("คะแนน:" + score,boardWidth/2,150);
        return;
    }



}

function movePlayer(e){
    if(gameOver){
        return;
    }

    if (!bgMusicStarted) {
        playBgMusic();
        bgMusicStarted = true;
    }

    if (e.code == "Space" && player.y == playerY){
        velocityY = -12.5;
        playJumpSound();
    }
}
function createBox() {
    if (gameOver) {
        return;
    }
 
    
    if (specialBoxActive) {
        return;
    }
 
    
    let type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
 
    let drawY = boardHeight - type.drawHeight; 
 
    
    let hitboxX = boxX + (type.drawWidth - type.width) / 2;
    let hitboxY = drawY + (type.drawHeight - type.height) / 2;
 
    let box = {
        img: type.img,           
        frames: type.frames,     
        currentFrame: 0,
        animationTimer: 0,
        isSpecial: !!type.isSpecial,
        speed: (type.speed !== undefined) ? type.speed : boxSpeed, 
        x: boxX,
        y: drawY,
        drawWidth: type.drawWidth,
        drawHeight: type.drawHeight,
        hitboxX: hitboxX,
        hitboxY: hitboxY,
        width: type.width,
        height: type.height
    };
 
    boxesArray.push(box);
 
    if (box.isSpecial) {
        specialBoxActive = true; 
        playBox4SpawnSound();    
        playBox4RunSound();      
    }
 
    if (boxesArray.length > 5) {
        let removed = boxesArray.shift();
        if (removed && removed.isSpecial) {
            specialBoxActive = false;
            stopBox4RunSound(); 
        }
    }
}
 
function spawnObstacle() {
    if (gameOver) return;
 
    createBox();
 
    let randomTime = Math.random() * 3000 + 1000;
    setTimeout(spawnObstacle, randomTime);
}
 
function getHitbox(obj, padding) {
    return {
        x: obj.x + padding.left,
        y: obj.y + padding.top,
        width: obj.width - padding.left - padding.right,
        height: obj.height - padding.top - padding.bottom
    };
}
function onCollision(a,b){
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y; 

}
function restartGame() {
    location.reload();
}