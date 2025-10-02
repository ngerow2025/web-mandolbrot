import fs from "fs"

function export_csv(arr_2d) {
    let res = '';
    for (let i = 0; i < arr_2d.length; i++) {
        for (let j = 0; j < arr_2d[i].length; j++) {
            if(arr_2d[i][j] === undefined) arr_2d[i][j] = '';
            res += arr_2d[i][j] + ',';
        }
        res += '\n';
    }
    fs.writeFileSync('test.csv', res);
}

let res = [];
let pos = 0;

function write(y, x, data){
    if(res[x] === undefined) res[x] = [];
    res[x][y] = data;
}


function iterate(current, c) {
    return current.square().plus(c);
}


class Complex {
    constructor(real, imag) {
        this.real = real;
        this.imag = imag;
    }
    times(other) {
        return new Complex(this.real * other.real - this.imag * other.imag, this.real * other.imag + this.imag * other.real);
    }
    square(){
        let new_real = this.real * this.real - this.imag*this.imag;
        let new_img = 2 * this.real * this.imag
        return new Complex(new_real, new_img)
    }
    plus(other) {
        return new Complex(this.real + other.real, this.imag + other.imag);
    }
    length() {
        return Math.sqrt(this.real * this.real + this.imag * this.imag);
    }
    toString() {
        if (this.imag >= 0) {
            return this.real.toFixed(4) + ' + ' + this.imag.toFixed(4) + 'i';
        } else {
            return this.real.toFixed(4) + ' - ' + -this.imag.toFixed(4) + 'i';
        }
    }
}





function Iterate(complex_cord, out_pos){
    let current = complex_cord
    let c = complex_cord
    for(let iterations = 0; iterations <= 6; iterations++){
        write(out_pos, iterations, current.toString())
        write(out_pos+1, iterations, current.length().toFixed(4))
        if(current.length() > 2){
            break;
        }
        current = iterate(current, c)
    }
}

for(let i = -2; i <= 2; i += 0.1){
    for(let j = -2; j <= 2; j += 0.1){
        Iterate(new Complex(i, j), pos)
        pos += 2
    }
}

export_csv(res)