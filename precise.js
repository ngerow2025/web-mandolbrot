let canvas = document.getElementById('canvas');
canvas.width = window.innerWidth;
canvas.width = canvas.width - canvas.width % 10;
canvas.width -= 1;
canvas.height = window.innerHeight;
canvas.height = canvas.height - canvas.height % 10;
canvas.height -= 1;

Decimal.__proto__

let pos = [new Decimal(-2), new Decimal(-1)];
let size = [new Decimal(4), new Decimal(4 * window.innerHeight / window.innerWidth)];
let mousePos = [new Decimal(0), new Decimal(0)];



//camera controls
document.addEventListener('mousemove', e => {
    if ((e.buttons & 1) === 1) {
        pos[0] = pos[0].minus(e.movementX).div(window.innerWidth).times(size[0]);
        pos[1] = pos[1].plus(e.movementY).div(window.innerHeight).times(size[1]);
    }
    mousePos[0] = new Decimal(e.clientX).div(window.innerWidth).times(size[0]).plus(pos[0]);
    mousePos[1] = new Decimal(window.innerHeight - e.clientY).div(window.innerHeight).times(size[1]).plus(pos[1]);
})
document.addEventListener('wheel', e => {
    let scale = 1.0 + e.deltaY / 1000.0;
    let center = mousePos;
    pos = [new Decimal(center[0]).minus(new Decimal(center[0]).minus(pos[0]).times(scale)), new Decimal(center[1]).minus(new Decimal(center[1]).minus(pos[1]).times(scale))];
    let newTR = [new Decimal(center[0]).plus(new Decimal(center[0]).minus(pos[0]).minus(size[0]).times(scale)), new Decimal(center[1]).plus(new Decimal(center[1]).minus(pos[1]).minus(size[1]).times(scale))];
    size = [newTR[0].minus(pos[0]), newTR[1].minus(pos[1])];
    console.log(size, pos);
})


let ctx = canvas.getContext('2d');
let width = canvas.width;
let height = canvas.height;
let imageData = ctx.createImageData(width, height);
async function render(maxIterations) {

    // let sharedMemory = new SharedArrayBuffer(4 * width * height);

    await mandolbrot(imageData, width, height, pos, size, maxIterations);

    ctx.putImageData(imageData, 0, 0);
    await new Promise(resolve => setTimeout(resolve, 0));
}

function getItterations(x, y, maxIterations){
    //x and y are Decimal numbers
    let a = new Decimal(0);
    let b = new Decimal(0);
    let n = 0;
    while(n < maxIterations){
        let aa = a.times(a).minus(b.times(b));//aa = a^2 - b^2
        let bb = a.times(b).times(2);         //bb = 2ab
        a = aa.plus(x);                       //a = aa + x
        b = bb.plus(y);                       //b = bb + y   
        if(a.times(a).plus(b.times(b)).gt(4)) break; //if a^2 + b^2 > 4 then break
        n++;
    }
    return n;
}

function HSVtoRGB(h, s, v) {
    var r, g, b, i, f, p, q, t;
    if (arguments.length === 1) {
        s = h.s, v = h.v, h = h.h;
    }
    i = Math.floor(h * 6);
    f = h * 6 - i;
    p = v * (1 - s);
    q = v * (1 - f * s);
    t = v * (1 - (1 - f) * s);
    switch (i % 6) {
        case 0: r = v, g = t, b = p; break;
        case 1: r = q, g = v, b = p; break;
        case 2: r = p, g = v, b = t; break;
        case 3: r = p, g = q, b = v; break;
        case 4: r = t, g = p, b = v; break;
        case 5: r = v, g = p, b = q; break;
    }
    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
    };
}


async function mandolbrot(imageData, width, height, pos, size, maxIterations) {
    let cache1 = size[0].div(width);
    let cache2 = size[1].div(height);
    let first1 = true;
    for (let x = 1; x != 1 || first1 === true; x = (x + 10) % width) {
        first1 = false;
        let first2 = true;
        let real = new Decimal(x).times(cache1).plus(pos[0]);
        for (let y = 1; y != 1 || first2 === true; y = (y + 10) % height) {
            first2 = false;
            
            // if(imageData.data[(x + y * width) * 4 + 0] != 255 && maxIterations != 1) continue;
            //x/width * size[0] + pos[0]
            let imag = new Decimal(height - y).times(cache2).plus(pos[1]);
            let itterations = getItterations(real, imag, maxIterations);
            if(itterations === maxIterations){
                imageData.data[(x + y * width) * 4 + 0] = 255;
                imageData.data[(x + y * width) * 4 + 1] = 255;
                imageData.data[(x + y * width) * 4 + 2] = 255;
                imageData.data[(x + y * width) * 4 + 3] = 255;
            }else{
                let hue = itterations / maxIterations;
                let rgb = HSVtoRGB(hue, 1, 1);
                let index = (x + y * width) * 4;
                imageData.data[index + 0] = rgb.r;
                imageData.data[index + 1] = rgb.g;
                imageData.data[index + 2] = rgb.b;
                imageData.data[index + 3] = 255;
            }
        }
        ctx.putImageData(imageData, 0, 0);
        await new Promise(resolve => setTimeout(resolve, 0));
    }
}
await render(100);
