// The texts of the "find surf buddies" page (scripts/landings.mjs builds it):
//   /find-surf-buddies/   and   /fr/trouver-des-potes-de-surf/
//
// To change a sentence: edit it here, then run `node scripts/landings.mjs`.
// Only promise what the app does today. Friendship and sessions, never dating.
//
// The numbers come from the PROD database (anonymous counts, system accounts
// left out), rounded down. Last checked on 2026-12-20:
//   surfers   select count(*) from profiles where coalesce(is_system,false)=false               -> 942
//   buddies   friendships where both users are real surfers                                     -> 608
//   sessions  sessions logged by real surfers                                                   -> 1073
//   together  those sessions with at least one buddy tagged (tagged_ids not empty)              -> 163
//   spots     spots where visibility='public' and status='approved', and their distinct country -> 8942, 134
// Update them by hand when they have grown, and change `numbersDate` too.

export const BUDDIES = {
  img: "findbuddies",
  bg: "#D4F4FB",
  en: {
    slug: "/find-surf-buddies/",
    title: "Find Surf Buddies Near You | Foamies Club App",
    description: "Tired of surfing alone? Foamies Club is the free surf app to find surf buddies near you, plan sessions together and follow your crew. iOS and Android.",
    crumb: "Find surf buddies",
    eyebrow: "Surf buddies",
    h1: "Find surf buddies near you",
    lead: "Foamies Club is the free surf app to meet surfers around you, plan a session together and keep track of your waves. Wherever you paddle out, someone is up for a surf.",
    tags: ["Free", "iOS and Android", "All levels"],
    storesAlt: { apple: "Download on the App Store", google: "Get it on Google Play" },
    stores: {
      apple: "https://apps.apple.com/app/id6788300215",
      appleImg: "appstore-en-us.svg",
      google: "https://play.google.com/store/apps/details?id=com.foamiesclub.dev",
      googleImg: "googleplay-en-us.png",
      googleStyle: "height:80px;margin:-13px",
    },
    imgAlt: "Surfers near you in the Foamies Club app",
    seeHow: "How it works",

    problemEyebrow: "Sound familiar?",
    problemTitle: "Surfing alone happens to everyone",
    problems: [
      { t: "Nobody you know in the line-up", d: "Your friends don't surf, or never when you do. So you go alone, or you don't go at all." },
      { t: "On a surf trip", d: "New country, new spot. You don't know where to paddle out, or who to ask." },
      { t: "New in town", d: "You just moved. The waves are there, but the surf crew still has to be found." },
    ],

    featuresTitle: "What Foamies Club does for you",
    features: [
      { t: "Surfers around you", d: "See the surfers near you. Filter by distance, level, languages and shared interests." },
      { t: "Your Club", d: "Check out a profile, send a buddy request with a short note. Your buddies make up your Club." },
      { t: "Plan a sesh", d: "Post a session or a trip and open a few spots. Or ask to join the ones planned near you." },
      { t: "Log your sessions", d: "Spot, wave size, board, how it felt. And see the sessions of your Club." },
      { t: "The spot map", d: "The Explore tab: thousands of spots around the world, plus the local surf pros." },
      { t: "Surf events", d: "Contests, meet-ups, workshops, screenings: see what is coming up near you." },
      { t: "Private messages", d: "Once your request is accepted, you chat in private to agree on the spot and the time." },
    ],

    stepsEyebrow: "How it works",
    stepsTitle: "From the app to the line-up in 3 steps",
    steps: [
      { t: "Create your profile", d: "Your level, your board, your spots, what you're into. It takes two minutes." },
      { t: "Find surfers near you", d: "Browse the surfers around you and send a buddy request to the ones you click with." },
      { t: "Paddle out together", d: "Plan a sesh or join one, agree on the details in the chat, and meet in the water." },
    ],

    numbersEyebrow: "Foamies Club today",
    numbersTitle: "A surf crew that keeps growing",
    numbers: [
      { n: "900+", t: "surfers on the app" },
      { n: "600+", t: "buddy connections" },
      { n: "1,000+", t: "sessions logged, 150+ of them with buddies" },
      { n: "8,900+", t: "surf spots in 130+ countries" },
    ],
    numbersDate: "Figures from December 2026.",

    datingEyebrow: "Surfer dating app?",
    datingTitle: "Not a dating app. A surf buddy app.",
    datingText: "Searching for a surfer dating app? Foamies Club is not one. No swiping, no matching. Here you find people to share waves with: a buddy for the dawn patrol, a crew for your next trip, wave friends wherever you go.",
    datingPoints: ["Friendship and sessions, nothing else", "A buddy request comes with a short note, you choose who to accept", "You can block or report anyone, anytime"],

    readEyebrow: "On the blog",
    readTitle: "Keep reading",
    reads: [
      { href: "/blog/surfing-alone-tips-find-surf-buddy/", t: "Surfing alone: when to go and how to enjoy it safely", d: "When a solo session makes sense, and how to stay safe in the water." },
      { href: "/blog/solo-surf-trip-plan-travel-alone/", t: "Solo surf trip: how to plan your first one", d: "Where to go and how to get ready when you travel alone." },
      { href: "/blog/improve-surfing-without-lessons/", t: "How to improve at surfing without lessons", d: "How to keep progressing, session after session." },
    ],
    readMore: "Read the article",

    faqTitle: "Questions",
    faq: [
      { q: "How do I find surf buddies near me?", a: "Download Foamies Club, create your profile and open the Commu tab. You see the surfers around you, filtered by distance, level and interests. Send a buddy request to the ones you like and plan a session together." },
      { q: "Is Foamies Club a dating app?", a: "No. Foamies Club is a surf app for finding surf buddies and sharing sessions, not for dating. There is no swiping and no matching." },
      { q: "Is Foamies Club free?", a: "Yes. Foamies Club is free to download and to use, on iOS and Android." },
      { q: "Do I need to be a good surfer?", a: "No. Beginners, intermediates and chargers all use Foamies Club. Your level shows on your profile, so you can find buddies who surf like you." },
      { q: "Can I find surfers while travelling?", a: "Yes. The app shows the surfers and the planned sessions around where you are, so it works on a surf trip too. The Explore map helps you find the spots." },
    ],

    ctaTitle: "Your next surf buddy is already on Foamies Club",
    ctaText: "Free on iOS and Android. Create your profile and see who surfs near you.",
  },
  fr: {
    slug: "/fr/trouver-des-potes-de-surf/",
    title: "Trouver des potes de surf : l'app Foamies Club",
    description: "Tu surfes seul ? Foamies Club, l'app de surf gratuite pour trouver des surf buddies près de toi, planifier des seshs et suivre les sessions de ton Club.",
    crumb: "Trouver des potes de surf",
    eyebrow: "Surf buddies",
    h1: "Trouve des potes de surf près de chez toi",
    lead: "Foamies Club, c'est l'appli surf gratuite pour rencontrer des surfeurs autour de toi, planifier une session ensemble et garder une trace de tes vagues. Où que tu ailles, il y a quelqu'un pour une sesh.",
    tags: ["Gratuite", "iOS et Android", "Tous niveaux"],
    storesAlt: { apple: "Télécharger dans l'App Store", google: "Disponible sur Google Play" },
    stores: {
      apple: "https://apps.apple.com/fr/app/foamiesapp/id6788300215",
      appleImg: "appstore-fr-fr.svg",
      google: "https://play.google.com/store/apps/details?id=com.foamiesclub.dev&hl=fr",
      googleImg: "googleplay-fr-fr.png",
      googleStyle: "height:70px;margin:-8px 0",
    },
    imgAlt: "Les surfeurs près de toi dans l'app Foamies Club",
    seeHow: "Comment ça marche",

    problemEyebrow: "Ça te parle ?",
    problemTitle: "Surfer seul, ça arrive à tout le monde",
    problems: [
      { t: "Personne au line-up", d: "Tes amis ne surfent pas, ou jamais en même temps que toi. Alors tu y vas seul, ou tu n'y vas pas." },
      { t: "En surf trip", d: "Nouveau pays, nouveau spot. Tu ne sais pas où aller à l'eau, ni à qui demander." },
      { t: "Nouveau dans une ville", d: "Tu viens d'arriver. Les vagues sont là, mais la bande de surfeurs reste à trouver." },
    ],

    featuresTitle: "Ce que Foamies Club fait pour toi",
    features: [
      { t: "Les surfeurs autour de toi", d: "Vois les surfeurs près de toi. Filtre par distance, niveau, langues et centres d'intérêt." },
      { t: "Ton Club", d: "Regarde un profil, envoie une demande de buddy avec un petit mot. Tes buddies forment ton Club." },
      { t: "Planifie une sesh", d: "Annonce une session ou un trip et ouvre quelques places. Ou demande à rejoindre celles prévues près de toi." },
      { t: "Logue tes sessions", d: "Spot, taille des vagues, planche, ressenti. Et vois les sessions de ton Club." },
      { t: "La carte des spots", d: "L'onglet Explorer : des milliers de spots dans le monde, et les pros du surf du coin." },
      { t: "Les événements surf", d: "Compètes, meet-ups, ateliers, projections : vois ce qui arrive près de chez toi." },
      { t: "Les messages privés", d: "Une fois ta demande acceptée, vous vous écrivez en privé pour caler le spot et l'heure." },
    ],

    stepsEyebrow: "Comment ça marche",
    stepsTitle: "De l'appli au line-up en 3 étapes",
    steps: [
      { t: "Crée ton profil", d: "Ton niveau, ta planche, tes spots, ce qui te plaît. Deux minutes, pas plus." },
      { t: "Trouve des surfeurs près de toi", d: "Parcours les surfeurs autour de toi et envoie une demande de buddy à ceux qui te ressemblent." },
      { t: "Allez à l'eau ensemble", d: "Planifie une sesh ou rejoins-en une, calez les détails dans le chat, et rendez-vous à l'eau." },
    ],

    numbersEyebrow: "Foamies Club aujourd'hui",
    numbersTitle: "Une communauté qui grandit",
    numbers: [
      { n: "+ de 900", t: "surfeurs sur l'app" },
      { n: "+ de 600", t: "liens de buddies" },
      { n: "+ de 1 000", t: "sessions loguées, dont plus de 150 entre buddies" },
      { n: "+ de 8 900", t: "spots de surf dans plus de 130 pays" },
    ],
    numbersDate: "Chiffres de décembre 2026.",

    datingEyebrow: "Une app de rencontre ?",
    datingTitle: "Pas une app de rencontre. Une app de potes de surf.",
    datingText: "Tu cherches une app pour rencontrer des surfeurs ? Foamies Club n'est pas une app de rencontre amoureuse. Pas de swipe, pas de match. Ici, tu trouves avec qui partager des vagues : un buddy pour la session de l'aube, une bande pour ton prochain trip, des potes de surf partout où tu vas.",
    datingPoints: ["De l'amitié et des sessions, rien d'autre", "Une demande de buddy arrive avec un petit mot, tu choisis qui accepter", "Tu peux bloquer ou signaler quelqu'un à tout moment"],

    readEyebrow: "Sur le blog",
    readTitle: "Pour aller plus loin",
    reads: [
      { href: "/fr/blog/surfer-seul-conseils-trouver-partenaires/", t: "Surfer seul : quand y aller et comment en profiter", d: "Quand une session en solo a du sens, et comment rester en sécurité à l'eau." },
      { href: "/fr/blog/partir-surf-trip-seul-guide/", t: "Partir en surf trip seul : le guide pour préparer ton voyage", d: "Où partir et comment te préparer quand tu voyages seul." },
      { href: "/fr/blog/progresser-surf-sans-prof/", t: "Comment progresser en surf sans prof", d: "Comment continuer à progresser, session après session." },
    ],
    readMore: "Lire l'article",

    faqTitle: "Questions fréquentes",
    faq: [
      { q: "Comment trouver des partenaires de surf près de chez moi ?", a: "Télécharge Foamies Club, crée ton profil et ouvre l'onglet Commu. Tu vois les surfeurs autour de toi, avec des filtres par distance, niveau et centres d'intérêt. Envoie une demande de buddy à ceux qui te plaisent et planifiez une session ensemble." },
      { q: "Foamies Club, c'est une app de rencontre ?", a: "Non. Foamies Club est une appli surf pour trouver des potes de surf et partager des sessions, pas pour faire des rencontres amoureuses. Pas de swipe, pas de match." },
      { q: "L'appli est-elle gratuite ?", a: "Oui. Foamies Club est gratuite au téléchargement et à l'utilisation, sur iOS et Android." },
      { q: "Faut-il bien surfer pour s'inscrire ?", a: "Non. Débutants, intermédiaires et confirmés utilisent Foamies Club. Ton niveau apparaît sur ton profil, pour trouver des buddies qui surfent comme toi." },
      { q: "Je peux trouver des surfeurs en voyage ?", a: "Oui. L'app montre les surfeurs et les sessions prévues autour de l'endroit où tu es, donc ça marche aussi en surf trip. La carte de l'onglet Explorer t'aide à trouver les spots." },
    ],

    ctaTitle: "Ton prochain pote de surf est déjà sur Foamies Club",
    ctaText: "Gratuite sur iOS et Android. Crée ton profil et regarde qui surfe près de chez toi.",
  },
};
