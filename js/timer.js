

export function createCountdown({ seconds, onTick, onFinish }) {
    let frameId = null;
    let startedAt = null;
    let remaining = seconds;
    let finished = false;

    function frame(now) {
        if (startedAt === null) startedAt = now;

        const elapsedSeconds = (now - startedAt) / 1000;
        const nextRemaining = Math.max(0, Math.ceil(seconds - elapsedSeconds));

        if (nextRemaining !== remaining) {
            remaining = nextRemaining;
            onTick(remaining);
        }

        if (remaining <= 0) {
            if (!finished) {
                finished = true;
                onFinish();
            }
            return;
        }

        frameId = requestAnimationFrame(frame);
    }

    return {
        start() {
            frameId = requestAnimationFrame(frame);
        },
        stop() {
            if (frameId !== null) {
                cancelAnimationFrame(frameId);
                frameId = null;
            }
        },
    };
}
