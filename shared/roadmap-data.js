export const roadmapCategories = [
  {
    id: "auxiliary-power",
    title: "Marine Auxiliary Engines & Power Systems",
    topics: [
      "Auxiliary Generator Pre-Checks",
      "Lube Oil Priming & Pressure Verification",
      "Compressed Air Starting System",
      "Engine Cranking & Firing Sequence",
      "Governor Speed Control & 60Hz Frequency",
      "Generator Synchronization & Synchroscope",
      "Main Switchboard & Bus Breaker Closure",
      "Load Sharing & Parallel Operation",
      "Blackout Prevention & Emergency Generator",
      "Automatic Shutdown & Safety Interlocks"
    ]
  },
  {
    id: "marine-propulsion",
    title: "Propulsion Dynamics & Marine Machinery",
    topics: [
      "2-Stroke & 4-Stroke Marine Diesel Cycles",
      "Scavenge Air Pressure & Turbocharging",
      "Jacket Water Closed-Loop Cooling Circuit",
      "Heavy Fuel Oil (HFO) Purifiers & Heating",
      "Propeller Shafting & Stern Tube Sealing",
      "Controllable Pitch Propeller (CPP) Control",
      "Oily Water Separator (OWS 15ppm Monitor)",
      "Marine Auxiliary Boiler & Steam Systems"
    ]
  },
  {
    id: "marine-navigation",
    title: "Navigation & Electronic Chart Systems",
    topics: [
      "ECDIS Setup & Electronic Chart Overlays",
      "Marine Radar Clutter & Gain Optimization",
      "ARPA Target Acquisition & CPA/TCPA Calculations",
      "Gyrocompass Repeater Alignment & Errors",
      "Terrestrial Position Fixing & Transit Lines",
      "Passage Planning & Safe Water Margins",
      "Echo Sounder & Doppler Speed Log Calibration",
      "AIS Transponder & Voyage Data Recorder (VDR)"
    ]
  },
  {
    id: "marine-colregs",
    title: "COLREGs & Collision Avoidance Regulations",
    topics: [
      "Rule 5: Continuous Proper Look-out Duties",
      "Rule 6: Safe Speed & Traffic Density",
      "Rule 7: Risk of Collision Assessment",
      "Rule 8: Substantial Action to Avoid Collision",
      "Head-on Encounter Procedures",
      "Crossing Encounters & Stand-on Vessel Duties",
      "Overtaking Maneuvers in Restricted Channels",
      "Navigation Lights, Day Shapes & Fog Signals"
    ]
  },
  {
    id: "marine-safety",
    title: "Emergency Response, Mayday & STCW Safety",
    topics: [
      "GMDSS Marine Radio Operations",
      "VHF Channel 16 & DSC Distress Alerting",
      "Mayday Distress Protocol & Voice Message",
      "Pan-Pan Urgency & Securite Broadcasts",
      "Machinery Space Fixed CO2 Flooding",
      "Enclosed Space Entry & Multi-Gas Testing",
      "Lifeboat Launching & Abandon Ship Drills",
      "STCW Personal Survival & Damage Control"
    ]
  },
  {
    id: "marine-regulations",
    title: "Maritime Law, MARPOL & Watchkeeping",
    topics: [
      "MARPOL Annex I: Oil Discharge Criteria",
      "MARPOL Annex VI: Air Emissions & Scrubber Tech",
      "Ballast Water Management System (BWMS) Rules",
      "International Safety Management (ISM) Code",
      "Official Bridge & Engine Room Logbook Entries",
      "Port State Control (PSC) Inspection Protocols",
      "Ship Stability, Trim & Freeboard Verification",
      "Maritime Cyber Security & Bridge Network Defense"
    ]
  }
];

const categoryDescriptions = {
  "auxiliary-power": "Step-by-step operational mastery of marine diesel auxiliary generators, 440V bus distribution, load sharing, and blackout safety protocols.",
  "marine-propulsion": "Deep dive into main propulsion diesel engines, turbochargers, fuel purification, shafting systems, and auxiliary machinery.",
  "marine-navigation": "Advanced bridge systems including ECDIS, ARPA radar target tracking, compass correction, and passage planning.",
  "marine-colregs": "International Regulations for Preventing Collisions at Sea (COLREG 1972) to master watchkeeping and traffic encounters.",
  "marine-safety": "Emergency bridge/engine room distress handling, GMDSS, Mayday transmission, firefighting systems, and STCW life-safety standards.",
  "marine-regulations": "International conventions including SOLAS, MARPOL, ISM Code, Port State Control readiness, and vessel logbook governance."
};

const categoryResources = {
  "auxiliary-power": [
    { title: "Marine Insight: Generator Synchronization & Paralleling Guide", url: "https://www.marineinsight.com/marine-electrical/understanding-generator-synchronization-process-on-a-ship/", source: "Marine Insight" },
    { title: "DieselShip: Marine Auxiliary Engine Startup & Maintenance Procedures", url: "https://dieselship.com/marine-technical-articles/marine-engineering-knowledge-general/generator-synchronization-procedure/", source: "DieselShip" },
    { title: "Wärtsilä: Power Generation & Medium-Speed Marine Engines", url: "https://www.wartsila.com/encyclopedia", source: "Wärtsilä Encyclopedia" }
  ],
  "marine-propulsion": [
    { title: "Wärtsilä Marine Encyclopedia: Turbocharging & 2-Stroke Diesels", url: "https://www.wartsila.com/encyclopedia/term/turbocharger", source: "Wärtsilä Encyclopedia" },
    { title: "Marine Insight: Working & Operation of Oily Water Separator (OWS)", url: "https://www.marineinsight.com/guidelines/oily-water-separator-construction-and-working/", source: "Marine Insight" },
    { title: "DieselShip: Fuel Oil Purifier Clarifier Operation & Gravity Disc Calculation", url: "https://dieselship.com", source: "DieselShip" }
  ],
  "marine-navigation": [
    { title: "NOAA: Official Electronic Navigational Charts (ENC) Online Viewer", url: "https://nauticalcharts.noaa.gov/enconline/", source: "NOAA Office of Coast Survey" },
    { title: "US Coast Guard: Navigation Center & Modern Bridge Telemetry", url: "https://www.navcen.uscg.gov/", source: "USCG NAVCEN" },
    { title: "Marine Insight: ECDIS Passage Planning & Safety Contours", url: "https://www.marineinsight.com/marine-navigation/ecdis-passage-planning/", source: "Marine Insight" }
  ],
  "marine-colregs": [
    { title: "USCG: Navigation Rules Amalgamated (Official COLREGs Reference)", url: "https://www.navcen.uscg.gov/navigation-rules-amalgamated", source: "US Coast Guard" },
    { title: "NauticEd: International COLREGs Rules of the Road Interactive Test & Drills", url: "https://www.nauticed.org/rules-of-the-road-colregs-test", source: "NauticEd Maritime" },
    { title: "Marine Insight: 38 COLREGs Rules Explained with Diagrams", url: "https://www.marineinsight.com/marine-navigation/colregs-explained/", source: "Marine Insight" }
  ],
  "marine-safety": [
    { title: "e-GMDSS: Interactive Maritime Radio Distress Simulator (VHF Ch 16 & DSC)", url: "https://www.egmdss.com", source: "e-GMDSS Project" },
    { title: "IMO: Global Maritime Distress and Safety System (GMDSS) Standards", url: "https://www.imo.org/en/OurWork/Safety/Pages/GMDSS-default.aspx", source: "International Maritime Organization" },
    { title: "Marine Insight: Procedure for Sending a Mayday & Pan-Pan Distress Message", url: "https://www.marineinsight.com/marine-safety/mayday-call-procedure/", source: "Marine Insight" }
  ],
  "marine-regulations": [
    { title: "IMO: International Convention for the Prevention of Pollution from Ships (MARPOL)", url: "https://www.imo.org/en/About/Conventions/Pages/International-Convention-for-the-Prevention-of-Pollution-from-Ships-(MARPOL).aspx", source: "IMO Conventions" },
    { title: "Marine Insight: MARPOL Annex 1 to 6 Simplified Guide", url: "https://www.marineinsight.com/maritime-law/marpol-annexes-explained/", source: "Marine Insight" },
    { title: "IMO: International Safety Management (ISM) Code & Company SMS", url: "https://www.imo.org/en/OurWork/HumanElement/Pages/ISMCode.aspx", source: "IMO Guidelines" }
  ]
};

export const marineExternalPortals = [
  {
    category: "Auxiliary Engines & Systems",
    name: "Marine Insight — Marine Engineering",
    description: "Detailed articles, step-by-step troubleshooting guides, and diagrams on auxiliary generators, compressed air starting, and purifiers.",
    url: "https://www.marineinsight.com/category/marine-navigation/marine-engineering/",
    badge: "ENGINEERING"
  },
  {
    category: "Auxiliary Engines & Systems",
    name: "DieselShip Technical Knowledge",
    description: "Real-world marine engineering operating procedures for synchronizing generators, indicator cocks, and engine room troubleshooting.",
    url: "https://dieselship.com",
    badge: "PRACTICE"
  },
  {
    category: "Navigation & Bridge",
    name: "USCG Navigation Center (NAVCEN)",
    description: "Official United States Coast Guard Navigation Rules (COLREGs), lights, day shapes, and sound signal guides.",
    url: "https://www.navcen.uscg.gov/navigation-rules-amalgamated",
    badge: "OFFICIAL RULES"
  },
  {
    category: "Navigation & Bridge",
    name: "NOAA Electronic Navigational Charts (ENC)",
    description: "Free online Electronic Navigational Charts (ENC) viewer, depth contour symbology, and coastal passage planning practice.",
    url: "https://nauticalcharts.noaa.gov/enconline/",
    badge: "CHARTS & ECDIS"
  },
  {
    category: "Watchkeeping & Collision Regulations",
    name: "NauticEd International Maritime Simulator & Drills",
    description: "Interactive online collision avoidance scenarios, rules of the road drills, stand-on/give-way vessel interactive quizzes.",
    url: "https://www.nauticed.org/rules-of-the-road-colregs-test",
    badge: "INTERACTIVE DRILLS"
  },
  {
    category: "Emergency & Safety Protocols",
    name: "e-GMDSS Maritime Radio Simulator",
    description: "Free interactive simulator for GMDSS VHF Channel 16 & DSC Channel 70 distress calling, Mayday, Pan-Pan, and Securite transmissions.",
    url: "https://www.egmdss.com",
    badge: "RADIO SIMULATOR"
  },
  {
    category: "Statutory Standards & Law",
    name: "IMO — International Maritime Organization",
    description: "Official conventions, treaties, and circulars for SOLAS, MARPOL 73/78, STCW, and the International Safety Management (ISM) Code.",
    url: "https://www.imo.org",
    badge: "STANDARDS"
  },
  {
    category: "Propulsion & Machinery",
    name: "Wärtsilä Marine Technology Encyclopedia",
    description: "World-renowned engineering encyclopedia covering marine 2-stroke/4-stroke diesels, turbochargers, CPP propellers, and exhaust scrubbers.",
    url: "https://www.wartsila.com/encyclopedia",
    badge: "ENCYCLOPEDIA"
  }
];

const topicExamples = {
  "Auxiliary Generator Pre-Checks": {
    code: `// TORQUE Generator Pre-Check Checklist:\n1. Verify sump oil level between MIN and MAX marks.\n2. Check expansion tank level and cooling water valve alignment.\n3. Open indicator cocks and verify no fluid accumulation.\n4. Turn flywheel with turning gear through 1 full rotation.\n5. Disengage turning gear and lock interlock pin.`,
    output: "Pre-check status: ALL CLEAR. Turning gear disengaged. Ready for priming."
  },
  "Lube Oil Priming & Pressure Verification": {
    code: `// Lube Oil Priming Procedure:\nconst primingPump = startPump("LO_PRIMING_PUMP");\nconst pressure = readGauge("LO_INLET_PRESSURE_BAR");\nif (pressure >= 2.5 && pressure <= 4.5) {\n  console.log("Nominal priming pressure achieved: " + pressure + " bar");\n}`,
    output: "Nominal priming pressure achieved: 3.8 bar. Bearings lubricated."
  },
  "Compressed Air Starting System": {
    code: `// Starting Air Bottle Check:\nconst airPressure = readSensor("AIR_RECEIVER_PRESSURE_BAR");\nif (airPressure < 25) {\n  startCompressor("MAIN_AIR_COMPRESSOR_1");\n} else {\n  openValve("STARTING_AIR_ISOLATION_VALVE");\n}`,
    output: "Air receiver pressure: 28.5 bar. Starting air manifold charged."
  },
  "Generator Synchronization & Synchroscope": {
    code: `// Paralleling Procedure:\n1. Bring Incoming Generator to rated RPM (60 Hz).\n2. Engage Synchroscope selector switch to INCOMING GEN.\n3. Observe needle rotating SLOWLY CLOCKWISE (too fast).\n4. Close circuit breaker at 11 o'clock position (just before 12 o'clock).`,
    output: "Breaker CLOSED at 11:55 position. Zero phase displacement. Synchronized."
  },
  "Mayday Distress Protocol & Voice Message": {
    code: `// Standard IMO GMDSS Mayday Transmission:\n"MAYDAY, MAYDAY, MAYDAY"\n"THIS IS M/V TORQUE EXPLORER, M/V TORQUE EXPLORER, CALL SIGN WDE4562"\n"MAYDAY TORQUE EXPLORER, POSITION 24 DEGREES 15 MIN NORTH, 058 DEGREES 40 MIN EAST"\n"MACHINERY SPACE FIRE OUT OF CONTROL, SINKING CONDITION, REQUIRE IMMEDIATE ASSISTANCE"\n"22 SOULS ON BOARD, ABANDONING INTO LIFEBOATS. OVER"`,
    output: "Distress acknowledgment received on DSC VHF Channel 16. SAR alerted."
  },
  "Rule 7: Risk of Collision Assessment": {
    code: `// ARPA Collision Risk Criteria:\nconst bearingChange = calculateBearingChange(targetShip);\nconst cpa = targetShip.CPA; // Closest Point of Approach in NM\nconst tcpa = targetShip.TCPA; // Time to CPA in Minutes\nif (bearingChange < 0.5 && cpa < 1.0) {\n  triggerAlarm("COLLISION RISK DETECTED: Constant bearing with decreasing range");\n}`,
    output: "COLLISION RISK DETECTED: Constant bearing with decreasing range. CPA: 0.3 NM."
  }
};

function describeTopic(title, category) {
  return `Master competency in ${title} within ${category.title}. Learn operating procedures, safety boundaries, real-world failure modes, and international maritime standards.`;
}

export const roadmapTopics = roadmapCategories.flatMap((category, categoryIndex) =>
  category.topics.map((title, order) => {
    const example = topicExamples[title] || {
      code: `// ${title} - Standard Maritime Operating Procedure\n// 1. Verify system readiness and auxiliary support.\n// 2. Perform step-by-step checklist according to ship SMS.\n// 3. Log operating parameters in official watch log.`,
      output: `System operational. Parameters nominal within safety tolerances for ${title}.`
    };
    return {
      id: `${category.id}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`,
      title,
      category: category.id,
      categoryTitle: category.title,
      description: describeTopic(title, category),
      why: `Mastering ${title} is critical for officer of the watch (OOW) certification, ensuring vessel safety, engine reliability, and environmental compliance.`,
      example: example.code,
      expectedOutput: example.output,
      commonMistakes: [
        `Skipping safety interlocks or pre-starting physical inspections for ${title}.`,
        "Failing to monitor return temperatures, differential pressures, or alarm thresholds."
      ],
      prerequisites: order > 0 ? [category.topics[order - 1]] : [],
      related: category.topics.slice(Math.max(0, order - 1), order + 2).filter((item) => item !== title),
      exercises: [
        `Complete the interactive simulator scenario for ${title} with zero safety violations.`,
        `Identify 3 simulated fault conditions during ${title} and execute emergency recovery protocols.`
      ],
      resources: categoryResources[category.id] || [],
      order: categoryIndex * 100 + order
    };
  })
);

export const roadmapCategoryDetails = roadmapCategories.map((category) => ({
  ...category,
  description: categoryDescriptions[category.id],
  resources: categoryResources[category.id] || []
}));
