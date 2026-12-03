export const LANDING_CONTENT = {
  en: {
    lang: 'en',
    dir: 'ltr',
    locale: 'en_US',
    seo: {
      title: 'AgriDeep — Olive Orchard Satellite Monitoring (NDVI/NDMI)',
      description:
        'Draw olive parcel boundaries, analyze cloud-masked Sentinel-2 NDVI and NDMI imagery, compare dates in 2D, and download PDF reports with AgriDeep.',
    },
    nav: {
      home: 'Home',
      capabilities: 'Capabilities',
      science: 'Agronomy',
      faq: 'FAQ',
      parcels: 'Saved Parcels',
      cta: 'Open Workspace',
    },
    hero: {
      eyebrow: 'Sentinel-2 Olive Intelligence · Tunisia & Spain',
      titleLine1: 'Satellite Intelligence',
      titleLine2: 'for Olive Orchards.',
      subtitle:
        'Draw orchard boundaries on high-resolution imagery, screen canopy vigor (NDVI) and water stress (NDMI) across cloud-masked Sentinel-2 passes, and export PDF monitoring reports.',
      primaryCta: 'Draw Your Parcel',
      cardStat: '10–20 m',
      cardMetaReady: 'parcels ready',
      cardMetaSingle: 'parcel ready',
      cardTextBefore: 'Inspect live NDVI vigor and NDMI moisture trends on',
      cardLink: 'Open 2D Map Viewer →',
    },
    capabilities: {
      kicker: 'PLATFORM CAPABILITIES',
      title: 'Built for parcel-scale olive grove monitoring',
      lead: 'Every workflow from boundary sketching to downloadable PDF reports runs inside one focused geospatial workspace.',
      items: [
        {
          step: '01. Geospatial Parcel Mapping',
          title: 'Sketch exact orchard boundaries over satellite & 3D terrain',
          body: 'Plot GeoJSON polygon corners on Esri World Imagery, toggle AWS elevation terrain relief, and compute geodesic hectare area and perimeter automatically.',
          linkLabel: 'Launch parcel drawer →',
          to: '/parcels/new',
        },
        {
          step: '02. Sentinel-2 Vigor & Moisture',
          title: 'Cloud-masked NDVI (10 m) and NDMI (20 m) time series',
          body: 'Track vegetative greenness and SWIR canopy moisture across clear passes. Cloudy scenes are flagged and excluded rather than approximated.',
          meta: ['10 m NDVI', '20 m NDMI', 'Cloud Masking'],
          linkLabel: 'View analysis dashboard →',
          toPrefix: '/analysis/',
        },
        {
          step: '03. Comparison Maps & Reports',
          title: 'Synchronized 2D date comparisons and exportable files',
          body: 'Compare any two satellite acquisitions side by side with opacity controls, then download observation CSV tables and printable PDF monitoring reports.',
          meta: ['PNG Raster Overlays', 'CSV Time Series', 'PDF Reports'],
          linkLabel: 'Browse monitoring reports →',
          to: '/report',
        },
      ],
    },
    science: {
      kicker: 'AGRONOMIC RIGOR',
      title: 'Designed around how olive groves actually behave from space',
      lead: 'Satellite indices are screening tools, not magic prescriptions. AgriDeep surfaces clear, honest metrics tailored to Mediterranean olive systems.',
      pillars: [
        {
          label: '01 · Mixed-Pixel Transparency',
          title: 'Canopy vs. soil and cover crops',
          body: 'In wide-spaced rainfed groves, 10–20 m Sentinel-2 pixels reflect both olive crowns and inter-row ground cover. Tracking dry summer baselines alongside spring peaks helps separate weeds or cover crops from true tree vigor.',
        },
        {
          label: '02 · Early Moisture Screening',
          title: 'Why NDMI complements NDVI',
          body: 'Drought-adapted olive foliage shifts chlorophyll slowly. Using Sentinel-2 Band 11 SWIR alongside NIR, NDMI detects canopy water content changes earlier—supporting drip inspection and regulated deficit irrigation checks.',
        },
        {
          label: '03 · Tunisia, Spain & Mediterranean',
          title: 'Built for growers and cooperatives',
          body: 'Whether managing rainfed blocks in Sfax and Kairouan or intensive and traditional parcelas across Andalucía and Castilla-La Mancha, teams can audit multiple parcels without field hardware lock-in.',
        },
      ],
    },
    contact: {
      kicker: 'PILOTS & COOPERATIVE CONSULTATIONS',
      title: 'Monitor your olive parcels or schedule a cooperative walkthrough',
      lead: 'Start directly in the interactive parcel workspace, or leave your details to discuss multi-parcel workflows for your cooperative or agronomy team.',
      directTitle: 'Self-serve satellite workspace',
      directBody:
        'Draw a parcel between 0.1 and 500 ha, run a Sentinel-2 time series, and inspect live NDVI/NDMI overlays right away.',
      directCta: 'Draw a Parcel Now →',
      formTitle: 'Request a consultation',
      fields: {
        name: 'Full name',
        namePlaceholder: 'Yassine Ben Ali / María García',
        email: 'Work email',
        emailPlaceholder: 'name@cooperative.com',
        role: 'Role',
        roles: ['Olive Grower / Estate Owner', 'Agricultural Cooperative', 'Agronomist / Consultant'],
        region: 'Primary region',
        regions: ['Tunisia', 'Spain', 'Other Mediterranean'],
        areaHa: 'Estimated orchard area (ha)',
        areaPlaceholder: 'e.g. 45',
      },
      submit: 'Request Walkthrough',
      submitting: 'Sending request…',
      successTitle: 'Request received',
      successBody:
        'Thank you. Our precision-olive team has logged your inquiry and will follow up with workspace onboarding details.',
    },
    faq: {
      kicker: 'FREQUENTLY ASKED QUESTIONS',
      title: 'Technical & agronomic answers for olive growers',
      items: [
        {
          question: 'What is the difference between NDVI and NDMI for olive trees?',
          answer:
            'NDVI uses Red and Near-Infrared Sentinel-2 bands (10 m) to estimate canopy greenness and biomass density. NDMI uses Near-Infrared and Short-Wave Infrared bands (20 m) to screen leaf water content, often revealing canopy moisture stress earlier than structural NDVI.',
        },
        {
          question: 'How often does Sentinel-2 observe olive orchards in Tunisia and Spain?',
          answer:
            'Copernicus Sentinel-2 satellites revisit Mediterranean olive regions roughly every 5 days under clear skies, and every 2 to 3 days where orbital swaths overlap. Automated cloud and shadow masking excludes cloudy passes so orchard metrics reflect clear acquisitions only.',
        },
        {
          question: 'How do weeds or winter cover crops affect NDVI in wide-spaced olive groves?',
          answer:
            'Because each Sentinel-2 pixel spans 10 by 10 meters, inter-row grass or cover crops raise parcel-wide NDVI during wet months. Comparing spring cover-crop peaks with dry summer baselines helps distinguish ground cover cycles from tree canopy health.',
        },
        {
          question: 'Can NDMI alone tell me exact irrigation liters for my olive trees?',
          answer:
            'No satellite index alone prescribes exact irrigation volumes. NDMI highlights spatial moisture differences and early water stress across parcel blocks, helping growers inspect drip systems and refine irrigation schedules alongside field checks and weather data.',
        },
        {
          question: 'What happens to observations on cloudy days?',
          answer:
            'Optical satellites cannot penetrate clouds. AgriDeep calculates valid-pixel coverage for each acquisition and marks overly cloudy scenes as masked rather than substituting estimated data, keeping charts and summary reports strictly verifiable.',
        },
        {
          question: 'What files can I export for cooperative or client reporting?',
          answer:
            'Every completed analysis provides georeferenced NDVI and NDMI raster overlays for 2D comparison, a structured CSV file listing all valid and masked observations, and a downloadable PDF monitoring report summarizing parcel metrics.',
        },
      ],
    },
    footer: {
      links: {
        newParcel: 'New Parcel',
        savedParcels: 'Saved Parcels',
        mapViewer: '2D Map',
        reports: 'Reports',
      },
      note: 'Esri World Imagery · AWS Terrain · Copernicus Sentinel-2',
    },
  },

  fr: {
    lang: 'fr',
    dir: 'ltr',
    locale: 'fr_TN',
    seo: {
      title: 'AgriDeep — Suivi Olivier par Satellite en Tunisie (NDVI/NDMI)',
      description:
        'Surveillez la vigueur (NDVI) et le stress hydrique (NDMI) de vos oliveraies en Tunisie avec Sentinel-2. Cartographie parcellaire et rapports PDF.',
    },
    nav: {
      home: 'Accueil',
      capabilities: 'Fonctionnalités',
      science: 'Agronomie',
      faq: 'FAQ',
      parcels: 'Parcelles',
      cta: 'Ouvrir la plateforme',
    },
    hero: {
      eyebrow: 'Intelligence Satellite Olivier · Tunisie & Méditerranée',
      titleLine1: 'Suivi satellite précis',
      titleLine2: 'pour vos oliveraies.',
      subtitle:
        'Délimitez vos parcelles d’oliviers sur imagerie satellite, suivez la vigueur végétative (NDVI) et le stress hydrique (NDMI) via Sentinel-2, et exportez vos rapports PDF.',
      primaryCta: 'Tracer une parcelle',
      cardStat: '10–20 m',
      cardMetaReady: 'parcelles prêtes',
      cardMetaSingle: 'parcelle prête',
      cardTextBefore: 'Explorez les cartes NDVI et NDMI en direct sur',
      cardLink: 'Ouvrir la carte 2D →',
    },
    capabilities: {
      kicker: 'FONCTIONNALITÉS CLÉS',
      title: 'Conçu pour le suivi parcellaire de l’olivier',
      lead: 'De la cartographie de la parcelle jusqu’au rapport agronomique PDF, chaque étape est centralisée dans un espace simple.',
      items: [
        {
          step: '01. Cartographie Parcellaire & Relief 3D',
          title: 'Délimitez vos parcelles sur imagerie satellite haute résolution',
          body: 'Tracez le contour GeoJSON de votre oliveraie sur Esri World Imagery, activez le relief terrain 3D et calculez automatiquement la surface en hectares et le périmètre.',
          linkLabel: 'Tracer une parcelle →',
          to: '/parcels/new',
        },
        {
          step: '02. Vigueur NDVI (10 m) & Stress Hydrique NDMI (20 m)',
          title: 'Séries temporelles Sentinel-2 filtrées des nuages',
          body: 'Suivez l’évolution saisonnière du couvert végétal et de l’humidité foliaire SWIR. Les passages nuageux sont automatiquement masqués pour garantir des mesures fiables.',
          meta: ['NDVI 10 m', 'NDMI 20 m', 'Masquage Nuages'],
          linkLabel: 'Voir le tableau d’analyse →',
          toPrefix: '/analysis/',
        },
        {
          step: '03. Comparaison 2D & Rapports Exportables',
          title: 'Comparez deux dates côte à côte et exportez en CSV ou PDF',
          body: 'Faites défiler l’historique clair, superposez les indices NDVI/NDMI sur la parcelle et téléchargez vos tableaux CSV ou rapports PDF prêts à partager.',
          meta: ['Cartes PNG', 'Export CSV', 'Rapport PDF'],
          linkLabel: 'Consulter les rapports →',
          to: '/report',
        },
      ],
    },
    science: {
      kicker: 'RIGUEUR AGRONOMIQUE',
      title: 'Adapté aux réalités de l’oléiculture tunisienne et méditerranéenne',
      lead: 'Les indices satellites sont des outils d’aide à la décision : AgriDeep explique clairement ce que mesurent les capteurs sans surpromesse.',
      pillars: [
        {
          label: '01 · Effet de Pixel Mixte',
          title: 'Oliveraies pluviales à large écartement',
          body: 'Dans les parcelles traditionnelles de Sfax, Kairouan ou du Sahel, un pixel Sentinel-2 de 10–20 m capte à la fois la couronne de l’olivier, le sol nu et l’enherbement hivernal. L’analyse plurimensuelle permet de distinguer la végétation adventice de la vigueur réelle des arbres.',
        },
        {
          label: '02 · Détection Précoce par NDMI',
          title: 'Complémentarité entre NDVI et NDMI',
          body: 'L’olivier résiste longtemps avant de perdre sa couleur verte. Grâce à la bande SWIR (B11) de Sentinel-2, le NDMI est plus sensible aux variations de teneur en eau foliaire et aide à repérer les secteurs en déficit hydrique ou un défaut d’irrigation goutte-à-goutte.',
        },
        {
          label: '03 · Producteurs, Huileries & Ingénieurs',
          title: 'Déploiement sans capteur matériel obligatoire',
          body: 'Suivez plusieurs exploitations dispersées sur une seule interface, sans installation coûteuse sur le terrain, tout en préparant vos visites agronomiques.',
        },
      ],
    },
    contact: {
      kicker: 'PILOTES & ACCOMPAGNEMENT COOPÉRATIVES',
      title: 'Testez vos parcelles ou planifiez une démonstration technique',
      lead: 'Démarrez immédiatement dans l’espace de cartographie, ou laissez vos coordonnées pour un projet pilote avec votre coopérative ou bureau d’études.',
      directTitle: 'Accès direct à l’espace parcelle',
      directBody:
        'Tracez une parcelle de 0,1 à 500 ha, lancez l’analyse Sentinel-2 et consultez les cartes NDVI/NDMI en ligne.',
      directCta: 'Tracer une parcelle →',
      formTitle: 'Demander une démonstration',
      fields: {
        name: 'Nom complet',
        namePlaceholder: 'Mohamed Ben Salah',
        email: 'Email professionnel',
        emailPlaceholder: 'nom@domaine.tn',
        role: 'Profil',
        roles: ['Oléiculteur / Propriétaire', 'Coopérative / Huilerie', 'Ingénieur Agronome / Conseiller'],
        region: 'Région principale',
        regions: ['Tunisie', 'Espagne', 'Autre région méditerranéenne'],
        areaHa: 'Surface estimée (ha)',
        areaPlaceholder: 'ex. 60',
      },
      submit: 'Envoyer la demande',
      submitting: 'Envoi en cours…',
      successTitle: 'Demande enregistrée',
      successBody:
        'Merci. Notre équipe a bien reçu votre demande et vous contactera pour configurer votre suivi parcellaire.',
    },
    faq: {
      kicker: 'QUESTIONS FRÉQUENTES',
      title: 'Réponses pratiques pour les oléiculteurs et agronomes',
      items: [
        {
          question: 'Quelle est la différence entre NDVI et NDMI sur l’olivier ?',
          answer:
            'Le NDVI (10 m) mesure la vigueur végétative et la densité chlorophyllienne grâce aux bandes Rouge et Proche-Infrarouge. Le NDMI (20 m) utilise le Moyen-Infrarouge (SWIR) pour évaluer la teneur en eau du feuillage, détectant plus tôt le stress hydrique.',
        },
        {
          question: 'Quelle est la fréquence des images Sentinel-2 en Tunisie ?',
          answer:
            'Les satellites Copernicus Sentinel-2 passent tous les 5 jours en conditions dégagées (parfois 2 à 3 jours en zone de recouvrement). Les dates trop nuageuses sont automatiquement écartées pour éviter de fausser les courbes.',
        },
        {
          question: 'Le NDMI donne-t-il directement le volume d’eau d’irrigation à apporter ?',
          answer:
            'Non : le NDMI est un indicateur spatial d’état hydrique. Il permet de repérer les zones souffrant de sécheresse ou d’un bouchage de goutteurs, afin d’orienter les vérifications terrain et le pilotage de l’irrigation avec votre agronome.',
        },
        {
          question: 'Comment les herbes d’hiver influencent-elles le NDVI ?',
          answer:
            'À 10 m de résolution, un couvert herbacé entre les rangs augmente le NDVI global de la parcelle au printemps. Comparer les courbes estivales sèches avec les saisons précédentes aide à isoler la dynamique des oliviers.',
        },
        {
          question: 'Que se passe-t-il en cas de couverture nuageuse ?',
          answer:
            'Les capteurs optiques ne traversent pas les nuages. AgriDeep calcule le taux de pixels valides pour chaque passage et signale les scènes nuageuses comme masquées sans jamais inventer de valeurs.',
        },
        {
          question: 'Quels formats d’export sont disponibles ?',
          answer:
            'Chaque analyse génère des cartes PNG géoréférencées NDVI/NDMI pour la comparaison 2D, un fichier CSV complet des observations datées et un rapport PDF prêt pour vos réunions techniques.',
        },
      ],
    },
    footer: {
      links: {
        newParcel: 'Nouvelle parcelle',
        savedParcels: 'Parcelles',
        mapViewer: 'Carte 2D',
        reports: 'Rapports',
      },
      note: 'Esri World Imagery · AWS Terrain · Copernicus Sentinel-2',
    },
  },

  es: {
    lang: 'es',
    dir: 'ltr',
    locale: 'es_ES',
    seo: {
      title: 'AgriDeep — Monitorización de Olivar por Satélite (NDVI/NDMI)',
      description:
        'Controla el vigor (NDVI) y el estrés hídrico (NDMI) de tu olivar con Sentinel-2. Dibuja tu parcela, compara fechas en 2D y descarga informes PDF.',
    },
    nav: {
      home: 'Inicio',
      capabilities: 'Capacidades',
      science: 'Agronomía',
      faq: 'FAQ',
      parcels: 'Parcelas',
      cta: 'Abrir plataforma',
    },
    hero: {
      eyebrow: 'Inteligencia Satelital para Olivar · España y Mediterráneo',
      titleLine1: 'Monitorización por satélite',
      titleLine2: 'para cada olivar.',
      subtitle:
        'Dibuja tus parcelas sobre imagen satelital, evalúa el vigor vegetativo (NDVI) y el estrés hídrico (NDMI) con Sentinel-2 libre de nubes, y exporta informes en PDF.',
      primaryCta: 'Dibujar parcela',
      cardStat: '10–20 m',
      cardMetaReady: 'parcelas listas',
      cardMetaSingle: 'parcela lista',
      cardTextBefore: 'Explora series temporales NDVI y NDMI en vivo sobre',
      cardLink: 'Abrir visor 2D →',
    },
    capabilities: {
      kicker: 'CAPACIDADES DE LA PLATAFORMA',
      title: 'Diseñado para el seguimiento parcelario del olivar',
      lead: 'Desde el trazado de lindes hasta los informes técnicos en PDF, todo el flujo geoespacial convive en un único entorno.',
      items: [
        {
          step: '01. Cartografía Parcelaria y Relieve 3D',
          title: 'Delimita tus fincas sobre ortofoto satelital y terreno 3D',
          body: 'Marca los vértices GeoJSON sobre Esri World Imagery, activa el relieve topográfico AWS y calcula automáticamente hectáreas y perímetro geodésico.',
          linkLabel: 'Dibujar nueva parcela →',
          to: '/parcels/new',
        },
        {
          step: '02. Vigor NDVI (10 m) y Estrés Hídrico NDMI (20 m)',
          title: 'Series temporales Sentinel-2 con enmascarado de nubes',
          body: 'Analiza la evolución del vigor y la humedad del dosel mediante bandas NIR y SWIR. Las pasadas con exceso de nubes se marcan como enmascaradas sin falsear medias.',
          meta: ['NDVI 10 m', 'NDMI 20 m', 'Filtro de Nubes'],
          linkLabel: 'Ver panel de análisis →',
          toPrefix: '/analysis/',
        },
        {
          step: '03. Comparativa 2D e Informes Descargables',
          title: 'Compara dos fechas en mapa 2D y exporta CSV y PDF',
          body: 'Desliza la línea temporal de fechas despejadas, ajusta la opacidad de la capa y descarga tus observaciones en CSV o informes PDF para cooperativas.',
          meta: ['Capas PNG', 'Exportación CSV', 'Informe PDF'],
          linkLabel: 'Explorar informes →',
          to: '/report',
        },
      ],
    },
    science: {
      kicker: 'CRITERIO AGRONÓMICO',
      title: 'Adaptado al comportamiento real del olivar de secano y regadío',
      lead: 'Los índices satelitales son herramientas de cribado espacial: explicamos sus alcances y límites reales en campo.',
      pillars: [
        {
          label: '01 · Píxeles Mixtos y Cubiertas',
          title: 'Suelo desnudo vs. cubierta vegetal',
          body: 'En olivar tradicional de marco amplio, cada píxel de 10–20 m integra copa, suelo desnudo o cubierta vegetal de invierno. Comparar la serie estival frente al pico primaveral evita confundir hierba entre calles con vigor del olivo.',
        },
        {
          label: '02 · NDMI para Estrés Hídrico Temprano',
          title: 'Por qué el SWIR complementa al NDVI',
          body: 'Como especie perenne adaptada a la sequía, el olivo tarda en mostrar caídas de NDVI. El NDMI (bandas B8 y B11) es sensible al contenido hídrico foliar, ayudando a revisar sectores de goteo y estrategias de Riego Deficitario Controlado.',
        },
        {
          label: '03 · Andalucía, Castilla-La Mancha y Cooperativas',
          title: 'Control multiparcela sin hardware previo',
          body: 'Supervisa decenas de fincas dispersas en Jaén, Córdoba o Extremadura desde el navegador y genera informes homogéneos para tus socios o clientes.',
        },
      ],
    },
    contact: {
      kicker: 'PILOTOS PARA FINCAS Y COOPERATIVAS',
      title: 'Prueba el visor con tu parcela o solicita una sesión técnica',
      lead: 'Empieza directamente dibujando una finca en el espacio de trabajo o déjanos tus datos para valorar un piloto en tu cooperativa o almazara.',
      directTitle: 'Acceso directo al espacio de trabajo',
      directBody:
        'Dibuja parcelas entre 0,1 y 500 ha, lanza análisis Sentinel-2 y compara mapas NDVI/NDMI al instante.',
      directCta: 'Dibujar parcela ahora →',
      formTitle: 'Solicitar sesión técnica',
      fields: {
        name: 'Nombre completo',
        namePlaceholder: 'Carlos Morales',
        email: 'Correo profesional',
        emailPlaceholder: 'tecnico@cooperativa.es',
        role: 'Perfil',
        roles: ['Olivarero / Propietario', 'Cooperativa / Almazara', 'Ingeniero Agrónomo / Asesor'],
        region: 'Región principal',
        regions: ['España', 'Túnez', 'Otro Mediterráneo'],
        areaHa: 'Superficie aproximada (ha)',
        areaPlaceholder: 'ej. 80',
      },
      submit: 'Enviar solicitud',
      submitting: 'Enviando…',
      successTitle: 'Solicitud recibida',
      successBody:
        'Gracias. Hemos registrado tu consulta y nos pondremos en contacto para preparar una demostración sobre tus fincas.',
    },
    faq: {
      kicker: 'PREGUNTAS FRECUENTES',
      title: 'Dudas técnicas frecuentes en teledetección de olivar',
      items: [
        {
          question: '¿Qué diferencia hay entre el NDVI y el NDMI en el olivar?',
          answer:
            'El NDVI (10 m) mide vigor y densidad vegetal con bandas Roja e Infrarrojo Cercano. El NDMI (20 m) utiliza Infrarrojo de Onda Corta (SWIR) para estimar el contenido de agua en la copa, anticipando síntomas de estrés hídrico frente al NDVI.',
        },
        {
          question: '¿Cada cuántos días pasa Sentinel-2 sobre los olivares de España?',
          answer:
            'La constelación Sentinel-2 de Copernicus revisita la península ibérica aproximadamente cada 5 días (2 a 3 días en zonas de solape). Las fechas nubosas se filtran mediante máscara de nubes para no distorsionar el histórico.',
        },
        {
          question: '¿El NDMI indica los litros exactos de riego por olivo?',
          answer:
            'No de forma aislada. El NDMI detecta anomalías espaciales de humedad dentro de la parcela —como falta de presión en goteros o zonas más secas— que deben validarse en campo junto con datos climáticos y criterio técnico.',
        },
        {
          question: '¿Cómo afecta la cubierta vegetal al índice NDVI del olivar?',
          answer:
            'Con píxeles de 10 m, el desarrollo de la cubierta vegetal entre calles eleva el NDVI en otoño e invierno. Analizar la evolución entre fechas secas de verano y primavera permite aislar mejor el comportamiento del arbolado.',
        },
        {
          question: '¿Qué ocurre cuando hay nubes sobre la finca?',
          answer:
            'Los satélites ópticos no atraviesan las nubes. AgriDeep evalúa el porcentaje de píxeles válidos en cada fecha y marca las escenas cubiertas como enmascaradas sin inventar observaciones sintéticas.',
        },
        {
          question: '¿Qué archivos puedo descargar para mi cooperativa o cliente?',
          answer:
            'Cada análisis completado permite visualizar capas ráster NDVI/NDMI en el mapa 2D, descargar un archivo CSV con todas las observaciones válidas y enmascaradas, y exportar un informe técnico en PDF.',
        },
      ],
    },
    footer: {
      links: {
        newParcel: 'Nueva parcela',
        savedParcels: 'Parcelas',
        mapViewer: 'Mapa 2D',
        reports: 'Informes',
      },
      note: 'Esri World Imagery · AWS Terrain · Copernicus Sentinel-2',
    },
  },

  ar: {
    lang: 'ar',
    dir: 'rtl',
    locale: 'ar_TN',
    seo: {
      title: 'AgriDeep — مراقبة غابات الزيتون بالأقمار الصناعية (NDVI/NDMI)',
      description:
        'تتبّع صحة أشجار الزيتون والإجهاد المائي عبر صور Sentinel-2 في تونس والمتوسط. ارسم ضيعتك وقارن الخرائط وصدّر تقارير PDF.',
    },
    nav: {
      home: 'الرئيسية',
      capabilities: 'القدرات',
      science: 'الخبرة الفلاحية',
      faq: 'الأسئلة الشائعة',
      parcels: 'الضيعات المحفوظة',
      cta: 'فتح المنصة',
    },
    hero: {
      eyebrow: 'ذكاء الأقمار الصناعية للزيتون · تونس والمتوسط',
      titleLine1: 'رؤية فضائية دقيقة',
      titleLine2: 'لغابات الزيتون.',
      subtitle:
        'ارسم حدود ضيعتك على صور الأقمار الصناعية، وراقب حيوية الغطاء النباتي (NDVI) ومؤشر الرطوبة والإجهاد المائي (NDMI) عبر Sentinel-2 مع تقارير PDF جاهزة.',
      primaryCta: 'ارسم ضيعتك الآن',
      cardStat: '10–20 م',
      cardMetaReady: 'ضيعات جاهزة',
      cardMetaSingle: 'ضيعة جاهزة',
      cardTextBefore: 'عاين مؤشرات NDVI و NDMI الحية على',
      cardLink: 'افتح الخريطة ثنائية الأبعاد ←',
    },
    capabilities: {
      kicker: 'قدرات المنصة',
      title: 'مصممة لمتابعة ضيعات الزيتون على مستوى القطعة الفلاحية',
      lead: 'من رسم الحدود الجغرافية إلى مقارنة التواريخ وتصدير التقارير، كل الأدوات في مساحة عمل واحدة.',
      items: [
        {
          step: '01. رسم الخرائط والتضاريس ثلاثية الأبعاد',
          title: 'حدد حدود ضيعتك بدقة على صور الأقمار الصناعية',
          body: 'ارسم المضلع الجغرافي للضيعة، فعّل عرض التضاريس، واحسب المساحة بالهكتار والمحيط بالمتر بشكل آلي.',
          linkLabel: 'ابدأ رسم الضيعة ←',
          to: '/parcels/new',
        },
        {
          step: '02. مراقبة الحيوية NDVI والرطوبة NDMI',
          title: 'سلاسل زمنية من Sentinel-2 مع استبعاد السحب',
          body: 'تابع نمو الأوراق ومحتوى الرطوبة (SWIR) عبر الصور الصافية فقط، حيث تُستبعد المشاهد الغائمة تلقائياً لضمان دقة النتائج.',
          meta: ['NDVI بدقة 10م', 'NDMI بدقة 20م', 'عزل السحب'],
          linkLabel: 'عرض لوحة التحليل ←',
          toPrefix: '/analysis/',
        },
        {
          step: '03. مقارنة تاريخين وتصدير التقارير',
          title: 'قارن خريطتين جنباً إلى جنب وحمّل ملفات CSV و PDF',
          body: 'تنقّل بين التواريخ الصافية، تحكم في شفافية الطبقة، وحمّل جدول القياسات أو تقرير المتابعة بصيغة PDF.',
          meta: ['طبقات PNG', 'ملف CSV', 'تقرير PDF'],
          linkLabel: 'تصفح التقارير ←',
          to: '/report',
        },
      ],
    },
    science: {
      kicker: 'الدقة الفلاحية',
      title: 'منهجية واقعية تلائم غابات الزيتون البعلية والمروية',
      lead: 'تقدّم المؤشرات الفضائية قراءة علمية مساعدة للقرار الفلاحي دون مبالغة أو تعقيد.',
      pillars: [
        {
          label: '01 · وضوح البكسل المختلط',
          title: 'التمييز بين الأشجار والأعشاب والتربة',
          body: 'في الغراسات البعلية المتباعدة بصفاقس والقيروان والساحل، يلتقط بكسل Sentinel-2 (10–20 م) ظلة الشجرة والتربة العارية والأعشاب الشتوية. مقارنة فترات الصيف الجافة مع الربيع تساعد على تقييم حالة الأشجار بدقة أكبر.',
        },
        {
          label: '02 · الكشف المبكر عن الإجهاد المائي',
          title: 'دور مؤشر NDMI بجانب NDVI',
          body: 'يتأخر تغيّر لون أوراق الزيتون عند بداية العطش، بينما يتأثر مؤشر NDMI المعتمد على الأشعة تحت الحمراء القصيرة (SWIR) بتغيّر رطوبة الأوراق مبكراً لمساعدتك على فحص شبكات الري بالتنقيط.',
        },
        {
          label: '03 · للفلاحين والتعاونيات والمهندسين',
          title: 'متابعة الضيعات دون الحاجة لمجسات ميدانية معقدة',
          body: 'راقب ضيعات متعددة في مناطق مختلفة عبر المتصفح وشارك التقارير الرقمية مع المهندسين الفلاحيين والتعاونيات.',
        },
      ],
    },
    contact: {
      kicker: 'تعاونيات ومشاريع تجريبية',
      title: 'جرّب المنصة على ضيعتك أو اطلب جلسة استشارية',
      lead: 'يمكنك البدء فوراً برسم ضيعتك على الخريطة، أو إرسال بياناتك للتنسيق حول متابعة مجموعات الضيعات.',
      directTitle: 'دخول مباشر لمساحة العمل',
      directBody:
        'ارسم ضيعة بين 0.1 و 500 هكتار، أطلق تحليل Sentinel-2، وعاين خرائط NDVI و NDMI مباشرة.',
      directCta: 'ارسم ضيعتك الآن ←',
      formTitle: 'طلب جلسة تعريفية',
      fields: {
        name: 'الاسم الكامل',
        namePlaceholder: 'أحمد بن علي',
        email: 'البريد الإلكتروني المهني',
        emailPlaceholder: 'name@domain.tn',
        role: 'الصفة',
        roles: ['فلاح / صاحب ضيعة زيتون', 'تعاونية فلاحية / معصرة', 'مهندس فلاحي / مستشار'],
        region: 'المنطقة',
        regions: ['تونس', 'إسبانيا', 'حوض المتوسط'],
        areaHa: 'المساحة التقديرية (هكتار)',
        areaPlaceholder: 'مثال: 50',
      },
      submit: 'إرسال الطلب',
      submitting: 'جارٍ الإرسال…',
      successTitle: 'تم استلام طلبك',
      successBody: 'شكراً لك. تم تسجيل طلبك وسيتواصل معك فريقنا قريباً لترتيب المتابعة.',
    },
    faq: {
      kicker: 'أسئلة شائعة',
      title: 'إجابات تقنية وفلاحية حول مراقبة الزيتون بالأقمار الصناعية',
      items: [
        {
          question: 'ما الفرق بين مؤشر NDVI ومؤشر NDMI في غراسات الزيتون؟',
          answer:
            'يقيس مؤشر NDVI (بدقة 10 أمتار) كثافة الغطاء الأخضر ونشاط التمثيل الضوئي، بينما يعتمد مؤشر NDMI (بدقة 20 متراً) على نطاق الأشعة تحت الحمراء القصيرة لتقدير المحتوى المائي للأوراق، مما يساعد على رصد الإجهاد المائي مبكراً.',
        },
        {
          question: 'كم مرة تمر أقمار Sentinel-2 فوق ضيعات الزيتون في تونس؟',
          answer:
            'يمر قمر Sentinel-2 فوق مناطق المتوسط كل 5 أيام تقريباً في الأجواء الصافية (وكل يومين إلى ثلاثة أيام في مناطق التداخل). وتُستبعد الصور المغطاة بالغيوم آلياً للحفاظ على مصداقية المنحنيات.',
        },
        {
          question: 'هل يحدد مؤشر NDMI كمية مياه السقي باللتر مباشرة؟',
          answer:
            'لا يعطي القمر الصناعي كمية اللترات بمفرده، لكنه يكشف تفاوت الرطوبة وخلل شبكات الري بالتنقيط داخل الضيعة، لدعم قرار الفلاح والمهندس الفلاحي مع معطيات التربة والمناخ.',
        },
        {
          question: 'كيف تؤثر الأعشاب الشتوية على قراءة NDVI؟',
          answer:
            'لأن دقة البكسل 10 أمتار، ترفع الأعشاب بين صفوف الزيتون قيمة NDVI في الشتاء والربيع. وتساعد مقارنة قراءات الصيف الجاف مع المواسم السابقة على متابعة الأشجار بدقة أكبر.',
        },
        {
          question: 'ماذا يحدث عند وجود سحب يوم التصوير؟',
          answer:
            'لا تخترق الأقمار البصرية السحب. يقوم النظام بحساب نسبة البكسلات الصالحة لكل صورة ويوسم الصور الغائمة كمشاهد محجوبة دون استخدام أرقام تقديرية مصطنعة.',
        },
        {
          question: 'ما هي صيغ الملفات المتاحة للتصدير؟',
          answer:
            'يوفر كل تحليل مكتمل طبقات خرائطية بصيغة PNG للمقارنة ثنائية الأبعاد، وجدول بيانات CSV لجميع القراءات، وتقرير متابعة شامل بصيغة PDF.',
        },
      ],
    },
    footer: {
      links: {
        newParcel: 'ضيعة جديدة',
        savedParcels: 'الضيعات',
        mapViewer: 'الخريطة',
        reports: 'التقارير',
      },
      note: 'Esri World Imagery · AWS Terrain · Copernicus Sentinel-2',
    },
  },
}
