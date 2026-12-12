
class BuildOrchestrator {
    constructor() {
        this.mode = "free";
        this.progress = 0;
        this.currentSection = "home";
    }

    setMode(mode) {
        this.mode = mode;
    }

    setProgress(progress) {
        this.progress = Math.max(0, Math.min(1, progress));
    }

    setSection(section) {
        this.currentSection = section;
    }

    getState() {
        return {
            mode: this.mode,
            progress: this.progress,
            section: this.currentSection
        };
    }
}
