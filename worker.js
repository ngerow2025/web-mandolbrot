async function mandolbrot(imageData, width, height, pos, size) {
    let maxIterations = 100;
    let first1 = true;
    for (let x = 1; x != 1 || first1 === true; x = (x + 10) % width) {
        first1 = false;
        first2 = true;
        for (let y = 1; y != 1 || first2 === true; y = (y + 10) % height) {
            first2 = false;
            
            
            let real = new Decimal(x).div(width).times(size[0]).plus(pos[0]);
            let imag = new Decimal(height - y).div(height).times(size[1]).plus(pos[1]);
            let itterations = getItterations(real, imag, maxIterations);
            let color = itterations / maxIterations * 255;
            let index = (x + y * width) * 4;
            imageData.data[index + 0] = color;
            imageData.data[index + 1] = color;
            imageData.data[index + 2] = color;
            imageData.data[index + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);
        await new Promise(resolve => setTimeout(resolve, 0));
    }
}


function getItterations(x, y, maxIterations){
    //x and y are Decimal numbers
    let a = new Decimal(0);
    let b = new Decimal(0);
    let n = 0;
    while(n < maxIterations){
        let aa = a.times(a).minus(b.times(b));
        let bb = a.times(b).times(2);
        a = aa.plus(x);
        b = bb.plus(y);
        if(a.times(a).plus(b.times(b)).gt(4)) break;
        n++;
    }
    return n;
}


self.addEventListener("message", (e) => {
    if(e.data
})