
class CursorAgent {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;

        this.ax = 0;
        this.ay = 0;

        this.size = 7 + Math.random() * 3;
        this.maxSpeed = 3;
        this.maxForce = 0.08;

        this.angle = 0;
        this.alpha = 0.6 + Math.random() * 0.4;
    }

    applyForce(fx, fy) {
        this.ax += fx;
        this.ay += fy;
    }

    limit(x, y, max) {
        const magnitude = Math.sqrt(x * x + y * y);

        if (magnitude > max && magnitude > 0) {
            return {
                x: (x / magnitude) * max,
                y: (y / magnitude) * max
            };
        }

        return { x, y };
    }

    update(width, height) {
        this.vx += this.ax;
        this.vy += this.ay;

        const velocity = this.limit(
            this.vx,
            this.vy,
            this.maxSpeed
        );

        this.vx = velocity.x;
        this.vy = velocity.y;

        this.x += this.vx;
        this.y += this.vy;

        this.angle = Math.atan2(this.vy, this.vx);

        this.ax = 0;
        this.ay = 0;

        // Screen boundaries
        const margin = 30;

        if (this.x < margin) this.applyForce(0.08, 0);
        if (this.x > width - margin) this.applyForce(-0.08, 0);

        if (this.y < margin) this.applyForce(0, 0.08);
        if (this.y > height - margin) this.applyForce(0, -0.08);
    }

    draw(ctx) {
        ctx.save();

        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle + Math.PI / 4);

        ctx.globalAlpha = this.alpha;

        // Draw an arrow-shaped cursor
        ctx.beginPath();

        ctx.moveTo(0, 0);
        ctx.lineTo(0, this.size * 2);
        ctx.lineTo(this.size * 0.6, this.size * 1.5);
        ctx.lineTo(this.size, this.size * 2.4);
        ctx.lineTo(this.size * 1.5, this.size * 2.1);
        ctx.lineTo(this.size * 1.05, this.size * 1.2);
        ctx.lineTo(this.size * 1.8, this.size * 1.1);
        ctx.closePath();

        ctx.fillStyle = "#FF7A1A";
        ctx.shadowColor = "#FF7A1A";
        ctx.shadowBlur = 8;

        ctx.fill();

        ctx.restore();
    }
}
