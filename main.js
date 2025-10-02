//@ts-check

(function () {

    let canvas = document.getElementById('canvas');
    if (!canvas) throw new Error('Canvas not found');
    if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Canvas is not an HTMLCanvasElement');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let gl = canvas.getContext("webgl2");

    if (gl === null) {
        alert("WebGL2 not supported");
        return;
    }


    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    console.log(gl.getParameter(gl.VERSION));

    gl.clear(gl.COLOR_BUFFER_BIT);


    const vertexShader = `#version 300 es


in vec2 position;

void main() {
    gl_Position = vec4(position, 0.0, 1.0);
}
    `

    const fragmentShader = `#version 300 es


precision highp float;

out vec4 color;
uniform vec2 uLocation;
uniform vec2 uSize;
uniform int uMaxIterations;

highp vec2 pow2(highp vec2 v) {
    return vec2(v.x * v.x - v.y * v.y, 2.0 * v.x * v.y);
}

highp float dist2(highp vec2 v) {
    return v.x * v.x + v.y * v.y;
}

void main() {
    highp vec2 position_normalized = gl_FragCoord.xy / vec2(${window.innerWidth}, ${window.innerHeight});
    highp vec2 scaled_position = uLocation + position_normalized * uSize;

    vec3 color1 = vec3(0.0/255.0, 5.0/255.0, 5.0/255.0);
    vec3 color2 = vec3(59.0/255.0, 51.0/255.0, 85.0/255.0);
    vec3 color3 = vec3(93.0/255.0, 93.0/255.0, 129.0/255.0);
    vec3 color4 = vec3(191.0/255.0, 205.0/255.0, 224.0/255.0);
    vec3 color5 = vec3(254.0/255.0, 252.0/255.0, 253.0/255.0);

    vec3 colors[5] = vec3[5](color1, color2, color3, color4, color5);

    int i = 0;
    highp vec2 pos = scaled_position;
    highp vec2 c = scaled_position;
    for (i = 0; i < 500; i++) {
        pos = pow2(pos) + c;
        if (dist2(pos) > 4.0) {
            break;
        }
    }

    int ind = i % 5;
    color = vec4(colors[ind], 1.0);
}
    `

    const vertexShaderObject = gl.createShader(gl.VERTEX_SHADER);
    if (!vertexShaderObject) throw new Error('Vertex shader object not created');
    gl.shaderSource(vertexShaderObject, vertexShader);
    gl.compileShader(vertexShaderObject);
    if (gl.getShaderParameter(vertexShaderObject, gl.COMPILE_STATUS) === false) {
        console.error(gl.getShaderInfoLog(vertexShaderObject));
        throw new Error('Vertex shader compilation failed');
    }

    const fragmentShaderObject = gl.createShader(gl.FRAGMENT_SHADER);
    if (!fragmentShaderObject) throw new Error('Fragment shader object not created');
    gl.shaderSource(fragmentShaderObject, fragmentShader);
    gl.compileShader(fragmentShaderObject);
    if (gl.getShaderParameter(fragmentShaderObject, gl.COMPILE_STATUS) === false) {
        console.error(gl.getShaderInfoLog(fragmentShaderObject));
        throw new Error('Fragment shader compilation failed');
    }

    const program = gl.createProgram();
    if (!program) throw new Error('Program not created');
    gl.attachShader(program, vertexShaderObject);
    gl.attachShader(program, fragmentShaderObject);
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS) === false) {
        console.error(gl.getProgramInfoLog(program));
        throw new Error('Program linking failed');
    }

    gl.useProgram(program);


    const locationUniformLocation = gl.getUniformLocation(program, 'uLocation');
    const sizeUniformLocation = gl.getUniformLocation(program, 'uSize');

    let pos = [0, 0];
    let size = [4, 4 * window.innerHeight / window.innerWidth];
    let mousePos = [0, 0];

    //camera controls
    document.addEventListener('mousemove', e => {
        if((e.buttons & 1) === 1){
            pos[0] -= e.movementX / window.innerWidth * size[0];
            pos[1] += e.movementY / window.innerHeight * size[1];
        }
        mousePos[0] = (e.clientX / window.innerWidth) * size[0] + pos[0];
        mousePos[1] = ((window.innerHeight - e.clientY) / window.innerHeight) * size[1] + pos[1];
    })
    document.addEventListener('wheel', e => {
        let scale = 1.0 + e.deltaY / 1000.0;
        let BL = [pos[0], pos[1]];
        let TR = [pos[0] + size[0], pos[1] + size[1]];
        // let center = [(BL[0] + TR[0]) / 2.0, (BL[1] + TR[1]) / 2.0];
        let center = mousePos;
        let newBL = [center[0] - (center[0] - BL[0]) * scale, center[1] - (center[1] - BL[1]) * scale];
        let newTR = [center[0] + (TR[0] - center[0]) * scale, center[1] + (TR[1] - center[1]) * scale];
        pos = newBL;
        size = [newTR[0] - newBL[0], newTR[1] - newBL[1]];
        console.log(size, pos);
    })

    const positionAttributeLocation = gl.getAttribLocation(program, 'position');
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = [
        1.0, 1.0,
        -1.0, 1.0,
        1.0, -1.0,
        -1.0, -1.0,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);


    let maxIterations = 100;
    let maxIterationsUniformLocation = gl.getUniformLocation(program, 'uMaxIterations');

    let last = 0;
    let done = false;
    function draw(timePassed){
        let dt = timePassed - last;
        if(isNaN(dt)) dt = 1;
        last = timePassed;
        if(gl === null) return;
        //draw
        gl.clear(gl.COLOR_BUFFER_BIT);

        //sending the positionBuffer to the GPU
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(positionAttributeLocation);

        //sending the uniform to the GPU
        gl.uniform2fv(locationUniformLocation, pos);
        gl.uniform2fv(sizeUniformLocation, size);

        //draw
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        let time = dt
        console.log({time, maxIterations});
        if(time == 0) time = 0.01;
        if(time < 17){
            maxIterations += 5;
        }
        gl.uniform1i(maxIterationsUniformLocation, maxIterations);

        requestAnimationFrame(draw);
    }
    draw();

})();