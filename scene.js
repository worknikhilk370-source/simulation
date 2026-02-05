// scene.js
const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true);
const myWorker = new Worker("physics-worker.js");

const createScene = function() {
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 1);

    const camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 10, BABYLON.Vector3.Zero(), scene);
    camera.attachControl(canvas, true);
    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

    // 1. ADD THE VISUAL WIRE
    const wire = BABYLON.MeshBuilder.CreateCylinder("wire", {height: 10, diameter: 0.05}, scene);
    const wireMat = new BABYLON.StandardMaterial("wireMat", scene);
    wireMat.emissiveColor = new BABYLON.Color3(0.8, 0.4, 0); // Glowing copper color
    wire.material = wireMat;

    // 2. CREATE ARROWS (Using Polyhedron for a "Pointer" look)
    const arrowBase = BABYLON.MeshBuilder.CreatePolyhedron("arrowBase", {type: 1, size: 0.05}, scene);
    arrowBase.isVisible = false;
    const arrows = [];

    for (let i = 0; i < 400; i++) {
        const instance = arrowBase.createInstance("arr" + i);
        // Random start positions around the wire
        instance.position = new BABYLON.Vector3(Math.random()*6-3, Math.random()*6-3, Math.random()*6-3);
        arrows.push(instance);
    }

    // 3. THE MOVEMENT ENGINE
    scene.onBeforeRenderObservable.add(() => {
        const I = parseFloat(document.getElementById("currentSlider").value);
        
        arrows.forEach(arrow => {
            myWorker.postMessage({
                type: 'wire',
                position: {x: arrow.position.x, y: arrow.position.y, z: arrow.position.z},
                params: { current: I }
            });

            myWorker.onmessage = (e) => {
                const { bX, bY, bZ, totalB } = e.data;
                
                // Move arrows: Speed depends on B-field strength
                const speed = 0.05;
                arrow.position.x += bX * speed;
                arrow.position.z += bZ * speed;

                // Rotate arrow to point towards the direction of the field
                const direction = new BABYLON.Vector3(bX, bY, bZ);
                arrow.lookAt(arrow.position.add(direction));

                // Recolor based on Strength (Red = Strong, Blue = Weak)
                arrow.instancedBuffers = arrow.instancedBuffers || {};
                // Note: For basic instances, use instance.color if registered
                
                // Loop: If arrow goes too far, reset it
                if (arrow.position.x**2 + arrow.position.z**2 > 16) {
                    arrow.position.x = (Math.random() - 0.5) * 2;
                    arrow.position.z = (Math.random() - 0.5) * 2;
                }
            };
        });
    });

    // 4. WATERMARK
    const adt = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
    const text = new BABYLON.GUI.TextBlock();
    text.text = "Physics and Maths by Nikhil Sir";
    text.color = "white";
    text.alpha = 0.4;
    text.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    text.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    text.paddingRight = "20px";
    text.paddingBottom = "20px";
    adt.addControl(text);

    return scene;
};

const scene = createScene();
engine.runRenderLoop(() => scene.render());
