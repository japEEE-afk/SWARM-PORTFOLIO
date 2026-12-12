/* Starts the swarm and rebuilds it into a new word for each section you scroll to. */
document.addEventListener("DOMContentLoaded", () => {
  const swarm = SwarmRebuild(document.getElementById("swarm-canvas"), {
    words: ["JAPHY"],
    font: '"Inter", sans-serif',
    bg: "#090909",          // matches --bg-primary in style.css
    hue: 26
  });
  if (!swarm) return;

  // section id  ->  word the swarm builds
  const wordFor = {
    home: ["JAPHY"],
    about: ["ABOUT"],
    education: ["EDUCATION"],
    projects: ["WORKS"],
    contact: ["HELLO"]
  };

  const watcher = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && wordFor[e.target.id]) swarm.setWords(wordFor[e.target.id]);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll("section[id]").forEach(s => watcher.observe(s));
});
