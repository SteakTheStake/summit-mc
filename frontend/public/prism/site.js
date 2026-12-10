const scenes = [
  ["autumn", "Autumn woodland", "Sunlight falls through amber and red leaves onto a forest path."],
  ["winter", "Winter watchtower", "A stone watchtower rises above a snowy forest beneath a rainbow."],
  ["foothills", "Mountain foothills", "Autumn trees frame a snow-capped mountain beyond a field."]
];
let scene = 0;
function showScene(offset) {
  scene = (scene + offset + scenes.length) % scenes.length;
  const [file, name, description] = scenes[scene];
  const image = document.querySelector("#hero-image");
  image.src = "/prism/media/" + file + ".webp";
  image.alt = description;
  const counter = document.createElement("span");
  counter.className = "counter";
  counter.textContent = String(scene + 1).padStart(2, "0") + " / 03";
  document.querySelector("#scene-caption").replaceChildren(counter, " " + name);
}
document.querySelector("#previous").addEventListener("click", () => showScene(-1));
document.querySelector("#next").addEventListener("click", () => showScene(1));
document.querySelector(".arrows").hidden = false;

const blocks = { oak_planks: "Oak planks", cobblestone: "Cobblestone", cut_copper: "Cut copper" };
const maps = {
  "": ["Base color", "shows the color and pattern painted into the block."],
  "_n": ["Normal", "stores the surface directions and ambient occlusion that shape the lighting."],
  "_s": ["Specular", "stores material properties such as smoothness and reflectivity."]
};
let material = "oak_planks";
let channel = "";
function updateMaterial() {
  const swatch = document.querySelector("#swatch");
  const [mapName, note] = maps[channel];
  swatch.style.backgroundImage = "url('/prism/media/" + material + channel + ".png')";
  swatch.setAttribute("aria-label", "Repeated " + blocks[material] + " " + mapName + " texture");
  document.querySelector("#map-note").textContent = blocks[material] + " · " + mapName + " " + note;
}
for (const group of document.querySelectorAll(".material-controls")) {
  group.hidden = false;
  group.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    for (const option of group.querySelectorAll("button")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    if (button.hasAttribute("data-material")) material = button.dataset.material;
    else channel = button.dataset.map;
    updateMaterial();
  });
}
