// physics-worker.js
self.onmessage = function(e) {
    const { type, position, params } = e.data;
    let bField = { x: 0, y: 0, z: 0 };

    if (type === 'wire') {
        // B = (mu0 * I) / (2 * pi * r)
        const rho = Math.sqrt(position.x ** 2 + position.z ** 2);
        const factor = (0.02 * params.current) / (rho ** 2);
        bField.x = -position.z * factor;
        bField.z = position.x * factor;
    } 
    else if (type === 'solenoid') {
        // Simplified Solenoid Summation
        for (let i = 0; i < params.turns; i++) {
            const zOffset = (i / params.turns - 0.5) * params.length;
            const r = Math.sqrt(position.x ** 2 + position.z ** 2 + (position.y - zOffset) ** 2);
            const factor = (0.01 * params.current) / (r ** 3);
            bField.x += -position.z * factor;
            bField.z += position.x * factor;
        }
    }
    
    // Calculate Strength (Magnitude) for speed and alpha
    const magnitude = Math.sqrt(bField.x**2 + bField.y**2 + bField.z**2);
    
    self.postMessage({ bField, magnitude });
};
