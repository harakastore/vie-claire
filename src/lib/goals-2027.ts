export type Goal2027Node = {
  id: string;
  text: string;
  completed: boolean;
  note: string;
  completedAt: string;
  children?: Goal2027Node[];
};

export type Goal2027Section = {
  id: string;
  title: string;
  items: Goal2027Node[];
};

const item = (id: string, text: string, children: Goal2027Node[] = []): Goal2027Node => ({
  id,
  text,
  completed: false,
  note: "",
  completedAt: "",
  ...(children.length ? { children } : {}),
});

const INITIAL_SECTIONS: Goal2027Section[] = [
  {
    id: "top-priorities",
    title: "TOP PRIORITÉS DE L’ANNÉE",
    items: [
      item("top-cash", "Atteindre 100 000 $ de cash avec le business e-commerce en Afrique"),
      item("top-debts", "Rembourser les dettes", [
        item("top-debts-personal", "80 % des dettes personnelles et du cabinet"),
        item("top-debts-cnss", "100 % de la CNSS"),
      ]),
      item("top-cabinet", "Cabinet dentaire", [
        item("top-cabinet-revenue", "Stabiliser le chiffre d’affaires à 4 000 $ par mois"),
        item("top-cabinet-sale", "Préparer la vente du cabinet"),
      ]),
      item("top-focus-business", "Trouver le business sur lequel je serai focus les 20 prochaines années, et le lancer"),
      item("top-weight", "Passer de 97 kg à 85 kg"),
    ],
  },
  {
    id: "islam",
    title: "ISLAM",
    items: [
      item("islam-course", "Suivre une formation de 6 mois sur les bases de l’islam", [
        item("islam-course-month-1", "Mois 1 : Les 5 piliers, les 6 piliers de la foi, la prière"),
        item("islam-course-month-2", "Mois 2 : Tawhid et bases de la Aqida"),
        item("islam-course-month-3", "Mois 3 : Lecture du Coran et Tafsir"),
        item("islam-course-month-4", "Mois 4 : Les 40 hadiths et la Sunna"),
        item("islam-course-month-5", "Mois 5 : La vie du Prophète ﷺ"),
        item("islam-course-month-6", "Mois 6 : Fiqh, halal/haram et comportement musulman"),
      ]),
      item("islam-evening-adhkar", "Nouvelle habitude : adhkar du soir"),
      item("islam-habits", "Tenir les habitudes déjà acquises", [
        item("islam-morning-adhkar", "Adhkar du matin"),
        item("islam-quran", "3 pages de Coran par jour"),
        item("islam-witr", "Chaf’ et Witr"),
        item("islam-qiyam", "2 rak’at de Qiyam al-Layl"),
        item("islam-doha", "Salat Doha"),
        item("islam-fasting", "Jeûne des lundis et jeudis"),
        item("islam-sadaqa", "Sadaqa chaque semaine"),
        item("islam-videos", "2 vidéos islam par jour"),
      ]),
      item("islam-mosque", "100 % des prières à la mosquée"),
      item("islam-fajr", "100 % de Salat al-Fajr"),
      item("islam-awra", "Respecter la ’awra à 100 %"),
      item("islam-family", "Silat ar-rahim : passer du temps avec mes parents et prendre soin d’eux"),
    ],
  },
  {
    id: "learning",
    title: "APPRENTISSAGE",
    items: [
      item("learning-ai", "Chaque jour : être à l’affût des nouveautés IA"),
      item("learning-marketing", "Apprendre le marketing psychologique, l’art de la persuasion et du closing"),
      item("learning-udemy", "Finir la formation Udemy"),
    ],
  },
  {
    id: "travel",
    title: "EXPÉRIENCES ET VOYAGES",
    items: [
      item("travel-abroad", "Voyager 2 fois à l’étranger : Europe et Malaisie"),
      item("travel-schengen", "Obtenir le visa Schengen pour moi et ma femme, et voyager en Europe (Espagne ou Turquie)"),
      item("travel-25-days", "Voyage de 25 jours : Omra ou Malaisie (noter les villes parcourues)"),
      item("travel-paragliding", "Faire du parapente"),
      item("travel-marathon", "Bien préparer et courir le marathon de Casablanca le 14 novembre 2027"),
    ],
  },
  {
    id: "gifts",
    title: "CADEAUX À FAIRE ET À SE FAIRE",
    items: [
      item("gifts-for-me", "Pour moi", [
        item("gift-tissot", "Montre Tissot"),
        item("gift-macbook", "Nouveau MacBook"),
        item("gift-iphone", "iPhone 17 Pro Max"),
        item("gift-running-shoes", "Chaussures de running à 300 $ pour le marathon"),
      ]),
      item("gifts-for-others", "Pour les autres", [
        item("gift-jimmy-choo", "Jimmy Choo pour ma femme"),
        item("gift-sisters", "Cadeaux pour mes sœurs"),
        item("gift-parents", "Cadeaux pour mes parents"),
      ]),
    ],
  },
  {
    id: "investment",
    title: "INVESTISSEMENT",
    items: [
      item("investment-long-term", "Commencer à investir : 3 000 $ dans des actifs à très long terme"),
      item("investment-crypto", "Sécuriser mes fonds crypto"),
      item("investment-dca", "Faire du DCA régulièrement"),
    ],
  },
  {
    id: "wellbeing",
    title: "ORGANISATION ET BIEN-ÊTRE",
    items: [
      item("wellbeing-organized", "Être mieux organisé"),
      item("wellbeing-clothes", "Bien m’habiller (tenue classe : chemise, pantalon de qualité ; bonne tenue de sport)"),
      item("wellbeing-mma", "Rester constant en MMA et en souplesse"),
      item("wellbeing-sugar", "Régime sans sucre"),
      item("wellbeing-protein", "Minimum 160 g de protéines par jour"),
      item("wellbeing-self-care", "Prendre soin de moi", [
        item("self-care-glasses", "Lunettes anti-lumière bleue"),
        item("self-care-perfume", "Parfum You"),
        item("self-care-supplements", "Compléments : whey, vitamine D3-K2, zinc, multivitamines, créatine, oméga 3, collagène"),
        item("self-care-physio", "Kiné / massages"),
        item("self-care-face", "Cicaplast et sérum vitamine C pour le visage"),
        item("self-care-insoles", "Semelles pour corriger le décalage de hauteur des jambes"),
      ]),
      item("wellbeing-apartment", "Aménager l’appartement", [
        item("apartment-curtains", "Rideaux aux fenêtres de la cuisine et de la chambre"),
        item("apartment-wardrobes", "Armoire TV et armoire de bureau"),
        item("apartment-tables", "Chaises, table à manger et table de salon"),
        item("apartment-lights", "Lumières d’ambiance"),
        item("apartment-security", "Caméra et serrure devant la porte"),
      ]),
    ],
  },
];

export function createInitialGoals2027(): Goal2027Section[] {
  return JSON.parse(JSON.stringify(INITIAL_SECTIONS)) as Goal2027Section[];
}

export function getGoals2027Progress(sections: Goal2027Section[]) {
  let total = 0;
  let completed = 0;
  const count = (nodes: Goal2027Node[]) => {
    nodes.forEach((node) => {
      total += 1;
      if (node.completed) completed += 1;
      if (node.children) count(node.children);
    });
  };
  sections.forEach((section) => count(section.items));
  return { completed, total };
}

export function updateGoal2027Node(
  sections: Goal2027Section[],
  id: string,
  patch: Partial<Pick<Goal2027Node, "completed" | "note" | "completedAt">>,
): Goal2027Section[] {
  const updateNodes = (nodes: Goal2027Node[]): Goal2027Node[] => nodes.map((node) => {
    if (node.id === id) return { ...node, ...patch };
    if (node.children) return { ...node, children: updateNodes(node.children) };
    return node;
  });
  return sections.map((section) => ({ ...section, items: updateNodes(section.items) }));
}