
class Flocking {
    static calculate(agent, agents, mouse) {
        let separationX = 0;
        let separationY = 0;

        let alignmentX = 0;
        let alignmentY = 0;

        let cohesionX = 0;
        let cohesionY = 0;

        let neighbors = 0;

        const separationDistance = 35;
        const neighborDistance = 85;

        for (const other of agents) {
            if (other === agent) continue;

            const dx = agent.x - other.x;
            const dy = agent.y - other.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < separationDistance && distance > 0) {
                separationX += dx / distance;
                separationY += dy / distance;
            }

            if (distance < neighborDistance && distance > 0) {
                alignmentX += other.vx;
                alignmentY += other.vy;

                cohesionX += other.x;
                cohesionY += other.y;

                neighbors++;
            }
        }

        // Separation
        agent.applyForce(
            separationX * 0.035,
            separationY * 0.035
        );

        if (neighbors > 0) {
            // Alignment
            alignmentX /= neighbors;
            alignmentY /= neighbors;

            agent.applyForce(
                (alignmentX - agent.vx) * 0.025,
                (alignmentY - agent.vy) * 0.025
            );

            // Cohesion
            cohesionX /= neighbors;
            cohesionY /= neighbors;

            const cx = cohesionX - agent.x;
            const cy = cohesionY - agent.y;

            const distance = Math.sqrt(cx * cx + cy * cy);

            if (distance > 0) {
                agent.applyForce(
                    (cx / distance) * 0.025,
                    (cy / distance) * 0.025
                );
            }
        }

        // Mouse interaction
        if (mouse.active) {
            const dx = mouse.x - agent.x;
            const dy = mouse.y - agent.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0 && distance < 180) {
                const force = (180 - distance) / 180;

                const direction = mouse.repel ? -1 : 1;

                agent.applyForce(
                    (dx / distance) * force * 0.12 * direction,
                    (dy / distance) * force * 0.12 * direction
                );
            }
        }
    }
}
