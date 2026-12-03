// ============================================================
//  YOUR GEAR — edit this file only. Everything else reads it.
// ============================================================
//  id     : short name, also the link anchor (setup.html#mouse).
//  images : official product photos: [{ src: "img/x.webp", thumb: "img/x-sm.webp", credit: "Maker" }].
//           thumb (optional) is a smaller copy for small spots like the homepage card.
//           Empty = an ASCII drawing if there is one for this id.
//  link   : product page, optional.
//  specs  : any label/value pairs you like, shown in the card.
//  verdict: would I buy it again? { rebuy: "yes" | "upgrade" | "no", why: "..." }, optional.
// ============================================================

export const owner = {
  name: "Cmax",
  handle: "Cmax-cmd",          // GitHub username
  tagline: "My desk, piece by piece.",
};

export const gear = [
  {
    id: "monitor",
    category: "Monitor",
    name: "ASUS ROG Strix OLED XG27ACDNG",
    specs: { Size: '26.5"', Panel: "QD-OLED", Resolution: "2560 × 1440", Refresh: "360 Hz", Response: "0.03 ms GtG", "HDR peak": "1000 nits" },
    note: "One of the best things I've ever bought.",
    verdict: { rebuy: "yes", why: "So worth it. I can't go back to non-OLED panels or anything under 360 Hz." },
    images: [
      { src: "img/monitor.webp", thumb: "img/monitor-sm.webp", credit: "ASUS ROG" },
    ],
    link: "https://rog.asus.com/monitors/27-to-31-5-inches/rog-strix-oled-xg27acdng/",
  },
  {
    id: "keyboard",
    category: "Keyboard",
    name: "SU75 Pro",
    specs: { Layout: "75% with RGB knob", Switches: "Hall effect (magnetic)", Lighting: "Per-key RGB" },
    note: "My first Hall effect keyboard. I've had it for quite a while now and I still love it.",
    verdict: { rebuy: "upgrade", why: "I'm thinking about getting the SU75 Pro V2." },
    images: [
      { src: "img/keyboard.webp", thumb: "img/keyboard-sm.webp", credit: "Ktechs" },
    ],
    link: "",
  },
  {
    id: "mouse",
    category: "Mouse",
    name: "WLmouse Beast X Pro",
    specs: { Weight: "39 g", Sensor: "PixArt PAW3950 HS", DPI: "up to 30,000", Polling: "up to 8000 Hz (wireless)", Shell: "Open-frame" },
    note: "An impulse buy, but one I'm glad I made.",
    images: [
      { src: "img/mouse-official.webp", thumb: "img/mouse-official-sm.webp", credit: "WLMOUSE" },
      { src: "img/mouse-official-2.webp", thumb: "img/mouse-official-2-sm.webp", credit: "WLMOUSE" },
    ],
    link: "https://www.wlmouse.com/products/x-pro",
  },
  {
    id: "mousepad",
    category: "Mousepad",
    name: "Artisan FX Type-99 (L)",
    specs: { Size: "420 × 330 mm", Thickness: "~4 mm", "Made in": "Japan" },
    note: "I'm a big Artisan fan, and this pad is why.",
    images: [
      { src: "img/mousepad.webp", thumb: "img/mousepad-sm.webp", credit: "ARTISAN" },
    ],
    link: "https://artisan-jp.com/jp/products/ninja-fx/fx-type99",
  },
  {
    id: "iem",
    category: "IEMs",
    name: "TRUTHEAR x Crinacle ZERO:RED",
    specs: { Drivers: "Dual dynamic (10 mm + 7.8 mm)", Impedance: "17.5 Ω", Connector: "0.78 mm 2-pin", Plug: "3.5 mm" },
    note: "My second pair of these. I've been using this exact model for about four years.",
    verdict: { rebuy: "yes", why: "They fit me perfectly for what I need." },
    images: [
      { src: "img/iem.webp", thumb: "img/iem-sm.webp", credit: "TRUTHEAR" },
    ],
    link: "https://truthear.com/products/zero-red",
  },
  {
    id: "mic",
    category: "Microphone",
    name: "FIFINE AmpliGame AM8 + boom arm",
    specs: { Type: "Dynamic", Pattern: "Cardioid", Outputs: "USB-C + XLR", Response: "50 Hz – 16 kHz", Lighting: "RGB" },
    note: "I've had it a long time, and it still gets the job done.",
    images: [
      { src: "img/mic-official.webp", thumb: "img/mic-official-sm.webp", credit: "FIFINE" },
    ],
    link: "https://fifinemicrophone.com/collections/all-fifine-products-1/products/fifine-am8-microphone-official",
  },
  {
    id: "pc",
    category: "PC",
    name: "All-white Ryzen 7800X3D build",
    specs: {
      CPU: "AMD Ryzen 7 7800X3D",
      GPU: "PowerColor Red Devil Spectral White RX 9070 XT",
      Motherboard: "Gigabyte X870E AORUS PRO X3D ICE",
      RAM: "64 GB DDR5 Corsair Dominator Platinum RGB",
      Cooler: "Lian Li HydroShift II LCD-S (white)",
      Case: "be quiet! Light Base 600 LX (white)",
      Cables: "Lian Li Strimer",
    },
    note: "The PC I always wanted to build when I was young. Now it's real.",
    images: [
      { src: "img/case.webp", credit: "be quiet!" },
      { src: "img/gpu.webp", thumb: "img/gpu-sm.webp", credit: "PowerColor" },
      { src: "img/aio.webp", credit: "Lian Li" },
      { src: "img/motherboard.webp", thumb: "img/motherboard-sm.webp", credit: "GIGABYTE" },
      { src: "img/cpu.webp", credit: "AMD" },
      { src: "img/ram.webp", thumb: "img/ram-sm.webp", credit: "CORSAIR" },
      { src: "img/strimer.webp", credit: "Lian Li" },
    ],
    link: "https://www.bequiet.com/en/case/5295",
  },
  {
    id: "controller",
    category: "Controller",
    name: "Sony DualSense",
    specs: { Color: "Black", Features: "Haptics, adaptive triggers", Connection: "USB-C / Bluetooth" },
    note: "I barely use it. It's mostly my brother's.",
    images: [
      { src: "img/controller.webp", credit: "Sony Interactive Entertainment" },
    ],
    link: "https://www.playstation.com/en-us/accessories/dualsense-wireless-controller/",
  },
  {
    id: "wheel",
    category: "Sim racing",
    name: "MOZA R5 + ES wheel",
    specs: { Base: "MOZA R5 direct drive", Torque: "5.5 Nm", Wheel: "MOZA ES", Use: "Forza" },
    note: "It sits beside the desk, and I clamp it on whenever I want to play Forza.",
    images: [
      { src: "img/moza.webp", thumb: "img/moza-sm.webp", credit: "MOZA Racing" },
    ],
    link: "https://mozaracing.com/",
  },
  {
    id: "pedals",
    category: "Sim racing",
    name: "MOZA SR-P Lite pedals",
    specs: { Pedals: "Throttle + brake", Place: "Under the desk" },
    note: "They live under the desk, ready for the next race.",
    images: [
      { src: "img/moza.webp", thumb: "img/moza-sm.webp", credit: "MOZA Racing" },
    ],
    link: "https://mozaracing.com/",
  },
  {
    id: "chair",
    category: "Chair",
    name: "derStuhl Offnet GH",
    specs: { Colour: "Black", Back: "Mesh", "Seat height": "44–54 cm", "Max load": "130 kg" },
    note: "",
    images: [
      { src: "img/chair.png", credit: "derStuhl" },
      { src: "img/chair-side.png", credit: "derStuhl" },
    ],
    link: "https://derstuhl.at/products/burostuhl-stoff-ledersitz-mesh-ruckenlehne-plastikgestell-offnet",
  },
];

