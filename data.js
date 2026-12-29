// data.js - Default Edexcel GCSE Biology & Chemistry resources + localStorage helpers
const STORAGE_KEY = "edexcel_gcse_science_data_v1";
const PROGRESS_KEY = "edexcel_gcse_science_progress_v1";

const DEFAULT_DATA = {
  biology: {
    topics: [
      {
        id: "b1",
        code: "B1.1",
        title: "Cell Structure & Microscopes",
        summary: "Animal cells contain a nucleus, cytoplasm, cell membrane, mitochondria, and ribosomes. Plant cells also have a cell wall, permanent vacuole, and chloroplasts.",
        examTip: "Always convert units carefully: 1 mm = 1000 um; magnification = image size / actual size."
      },
      {
        id: "b2",
        code: "B1.2",
        title: "Transport Across Membranes",
        summary: "Diffusion moves particles down a concentration gradient passively. Osmosis is the net movement of water across a partially permeable membrane. Active transport requires ATP.",
        examTip: "In osmosis questions, always state 'water molecules move from a higher water potential to a lower water potential'."
      },
      {
        id: "b3",
        code: "B2.1",
        title: "Mitosis & The Cell Cycle",
        summary: "Mitosis produces two genetically identical diploid daughter cells for growth, repair, and asexual reproduction.",
        examTip: "Remember PMAT: Prophase, Metaphase, Anaphase, Telophase."
      }
    ],
    flashcards: [
      { id: "bf1", topic: "Cell Biology", front: "What is the role of mitochondria?", back: "Site of aerobic respiration, releasing energy (ATP) for the cell." },
      { id: "bf2", topic: "Cell Biology", front: "Which organelle is responsible for protein synthesis?", back: "Ribosomes." },
      { id: "bf3", topic: "Transport", front: "Define osmosis.", back: "Net movement of water molecules from a dilute solution to a more concentrated solution through a partially permeable membrane." }
    ],
    questions: [
      {
        id: "bq1",
        topic: "Cell Biology",
        question: "Which structure is found in plant cells but NOT in animal cells?",
        options: ["Ribosome", "Mitochondrion", "Cell wall", "Cell membrane"],
        correctIndex: 2,
        explanation: "Plant cells have a cellulose cell wall for structural support; animal cells do not."
      },
      {
        id: "bq2",
        topic: "Transport",
        question: "Which transport process requires energy from respiration (ATP)?",
        options: ["Diffusion", "Osmosis", "Active transport", "Evaporation"],
        correctIndex: 2,
        explanation: "Active transport moves substances against a concentration gradient using energy from ATP."
      }
    ]
  },
  chemistry: {
    topics: [
      {
        id: "c1",
        code: "C1.1",
        title: "Atomic Structure & Isotopes",
        summary: "Atoms consist of protons (+1), neutrons (0), and electrons (-1). Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons.",
        examTip: "Mass number = protons + neutrons. Atomic number = protons."
      },
      {
        id: "c2",
        code: "C1.2",
        title: "Ionic & Covalent Bonding",
        summary: "Ionic bonding occurs between metals and non-metals via electron transfer. Covalent bonding occurs between non-metals via shared pairs of electrons.",
        examTip: "Explain high melting points of ionic compounds using strong electrostatic forces between oppositely charged ions."
      },
      {
        id: "c3",
        code: "C2.1",
        title: "States of Matter & Separating Techniques",
        summary: "Filtration separates insoluble solids from liquids. Distillation separates liquids with different boiling points. Chromatography separates dissolved dyes.",
        examTip: "In chromatography, Rf = distance moved by spot / distance moved by solvent."
      }
    ],
    flashcards: [
      { id: "cf1", topic: "Atomic Structure", front: "What is the relative charge and mass of a neutron?", back: "Relative charge: 0, Relative mass: 1." },
      { id: "cf2", topic: "Bonding", front: "How are ionic bonds formed?", back: "By the transfer of electrons from a metal atom to a non-metal atom, forming oppositely charged ions." },
      { id: "cf3", topic: "Separation", front: "What formula calculates the Rf value in chromatography?", back: "Rf = distance travelled by substance / distance travelled by solvent." }
    ],
    questions: [
      {
        id: "cq1",
        topic: "Atomic Structure",
        question: "Isotopes of the same element always have the same number of:",
        options: ["Neutrons", "Protons", "Nucleons", "Mass number"],
        correctIndex: 1,
        explanation: "Isotopes have the same atomic number (protons) but different numbers of neutrons."
      },
      {
        id: "cq2",
        topic: "Bonding",
        question: "Which type of bonding involves sharing pairs of electrons?",
        options: ["Ionic", "Metallic", "Covalent", "Electrostatic only"],
        correctIndex: 2,
        explanation: "Covalent bonds form when non-metal atoms share pairs of electrons."
      }
    ]
  }
};

function loadScienceData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Failed to parse saved data, using defaults.", e);
  }
  return structuredClone(DEFAULT_DATA);
}

function saveScienceData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Failed to parse progress.", e);
  }
  return { completedTopics: [], quizHistory: [] };
}

function saveProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}
