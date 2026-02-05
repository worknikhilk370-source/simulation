// Updated scene.js logic to make arrows move
const arrows = []; // Store our arrow instances here

// ... (Inside your createScene function after creating instances)
for (let i = 0; i < 500; i++) {
    const instance = masterArrow.createInstance("arrow_" + i);
    // Give them a random starting position
    instance.position = new BABYLON.Vector3(Math.random()*4-2, Math.random()*4-2, Math.random()*4-2);
    arrows.push(instance);
}

// THE PHYSICS LOOP (Full Efficiency)
scene.registerBeforeRender(() => {
    const currentI = parseFloat(document.getElementById("currentSlider").value);
    
    arrows.forEach(arrow => {
        // 1. Ask worker for the magnetic field at this arrow's position
        myWorker.postMessage({
            type: 'wire', 
            position: { x: arrow.position.x, y: arrow.position.y, z: arrow.position.z },
            params: { current: currentI }
        });

        myWorker.onmessage = (e) => {
            const { bField, magnitude } = e.data;
            
            // 2. Move the arrow based on field strength (B)
            arrow.position.x += bField.x * 0.1;
            arrow.position.z += bField.z * 0.1;

            // 3. Rotate arrow to point in the direction of the field
            arrow.lookAt(arrow.position.add(new BABYLON.Vector3(bField.x, bField.y, bField.z)));

            // 4. Reset arrow if it goes too far (The "Loop")
            if (arrow.position.length() > 5) {
                arrow.position = new BABYLON.Vector3(Math.random()*2-1, Math.random()*2-1, Math.random()*2-1);
            }
        };
    });
});
