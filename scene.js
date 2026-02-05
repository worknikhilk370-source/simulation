// scene.js
const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true);

const createScene = function () {
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 1); // Dark Space

    // Camera & Lights
    const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, Math.PI / 2.5, 10, BABYLON.Vector3.Zero(), scene);
    camera.attachControl(canvas, true);
    const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

    // --- WATERMARK IMPLEMENTATION ---
    const adt = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
    const watermark = new BABYLON.GUI.TextBlock();
    watermark.text = "Physics and Maths by Nikhil Sir";
    watermark.color = "white";
    watermark.fontSize = 24;
    watermark.alpha = 0.3; // Semi-transparent
    watermark.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    watermark.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    watermark.paddingRight = "20px";
    watermark.paddingBottom = "20px";
    adt.addControl(watermark);

    // --- INSTANCED ARROWS ---
    // Create one "Master" arrow
    const masterArrow = BABYLON.MeshBuilder.CreatePolyhedron("mArrow", {type: 1, size: 0.1}, scene);
    masterArrow.isVisible = false; 

    // Create instances for efficiency
    for (let i = 0; i < 500; i++) {
        const instance = masterArrow.createInstance("arrow_" + i);
        instance.position = new BABYLON.Vector3(Math.random()*5-2.5, Math.random()*5-2.5, Math.random()*5-2.5);
    }

    return scene;
};

const scene = createScene();
engine.runRenderLoop(() => scene.render());
