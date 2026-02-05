self.onmessage = function(e) {
    const { type, position, params } = e.data;
    let bX = 0, bY = 0, bZ = 0;

    if (type === 'wire') {
        // Correct Biot-Savart direction: B is perpendicular to radius and current
        const radiusSq = position.x * position.x + position.z * position.z;
        const dist = Math.sqrt(radiusSq) + 0.01; // Avoid division by zero
        const magnitude = (0.02 * params.current) / dist;
        
        // Direction is (-z, x) for a wire along Y-axis
        bX = (-position.z / dist) * magnitude;
        bZ = (position.x / dist) * magnitude;
    }

    const totalB = Math.sqrt(bX*bX + bY*bY + bZ*bZ);
    self.postMessage({ bX, bY, bZ, totalB });
};
